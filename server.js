const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

const PREFERRED_PORT = 3000;
const PORT_SCAN_MAX = 3019;
const PORT_EXPLICIT = process.env.PORT !== undefined && process.env.PORT !== '';
const PORT = Number(PORT_EXPLICIT ? process.env.PORT : PREFERRED_PORT);

function decodeXmlEntities(value) {
  return String(value || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function extractTagValue(xmlChunk, tagName) {
  const re = new RegExp(`<${tagName}>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const match = xmlChunk.match(re);
  return match ? decodeXmlEntities(match[1].trim()) : '';
}

function parsePlaylistFeed(xml, maxItems) {
  const entries = xml.match(/<entry>[\s\S]*?<\/entry>/gi) || [];
  const items = [];
  for (const entry of entries) {
    if (items.length >= maxItems) break;
    const id = extractTagValue(entry, 'yt:videoId');
    if (!id) continue;
    const title = extractTagValue(entry, 'title') || 'Untitled';
    items.push({ id, title });
  }
  return items;
}

function fetchText(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, (response) => {
        if (response.statusCode !== 200) {
          response.resume();
          reject(new Error(`Upstream status ${response.statusCode}`));
          return;
        }

        let raw = '';
        response.setEncoding('utf8');
        response.on('data', (chunk) => {
          raw += chunk;
        });
        response.on('end', () => resolve(raw));
      })
      .on('error', reject);
  });
}

// MIME types for common file extensions
const mimeTypes = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain'
};

// Read SSL certificates
let options = {};
try {
  options = {
    key: fs.readFileSync(path.join(__dirname, 'key.pem')),
    cert: fs.readFileSync(path.join(__dirname, 'cert.pem'))
  };
} catch (err) {
  console.warn('SSL certificates not found. Falling back to HTTP.');
}

const requestHandler = async (req, res) => {
  const requestUrl = new URL(req.url, 'http://localhost');

  if (requestUrl.pathname === '/api/youtube-playlist') {
    const playlistId = String(requestUrl.searchParams.get('playlistId') || '').trim();
    const requestedMax = Number(requestUrl.searchParams.get('maxItems') || 50);
    const maxItems = Math.min(100, Math.max(1, Number.isFinite(requestedMax) ? requestedMax : 50));

    if (!playlistId) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Missing playlistId query parameter.' }));
      return;
    }

    try {
      const feedUrl = `https://www.youtube.com/feeds/videos.xml?playlist_id=${encodeURIComponent(playlistId)}`;
      const xml = await fetchText(feedUrl);
      const items = parsePlaylistFeed(xml, maxItems);
      res.writeHead(200, {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=120'
      });
      res.end(JSON.stringify({ source: 'youtube-feed', items }));
    } catch (error) {
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Unable to fetch YouTube playlist feed.', details: error.message }));
    }
    return;
  }

  // Remove query parameters and decode URI
  let filePath = decodeURIComponent(requestUrl.pathname);

  // Default to index.html for root path
  if (filePath === '/') {
    filePath = '/index.html';
  }

  // Prevent directory traversal attacks
  filePath = path.join(__dirname, filePath);
  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  // Get file extension and MIME type
  const ext = path.extname(filePath);
  const contentType = mimeTypes[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/html' });
        res.end('<h1>404 - File Not Found</h1><p>The requested file could not be found.</p>');
      } else {
        res.writeHead(500, { 'Content-Type': 'text/html' });
        res.end('<h1>500 - Internal Server Error</h1><p>An error occurred while processing your request.</p>');
      }
      return;
    }

    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
};

function createServer() {
  if (options.key && options.cert) {
    return https.createServer(options, requestHandler);
  }
  return http.createServer(requestHandler);
}

function listenOn(port) {
  return new Promise((resolve, reject) => {
    const server = createServer();
    const onError = (err) => {
      server.close(() => reject(err));
    };
    server.once('error', onError);
    server.listen(port, () => {
      server.removeListener('error', onError);
      resolve(server);
    });
  });
}

function logRunning(server) {
  const httpsOn = typeof https.Server === 'function' && server instanceof https.Server;
  const addr = server.address();
  const port = addr && addr.port;
  const scheme = httpsOn ? 'https' : 'http';
  console.log(`${httpsOn ? 'HTTPS' : 'HTTP'} Server running at ${scheme}://localhost:${port}`);
  console.log('Press Ctrl+C to stop the server');
}

function failBusy(port) {
  console.error(`Port ${port} is already in use by another process.`);
  console.error(`Stop that process, or start on a different port: PORT=${port + 1} npm start`);
  process.exit(1);
}

async function startServer() {
  if (PORT_EXPLICIT) {
    try {
      const server = await listenOn(PORT);
      logRunning(server);
    } catch (err) {
      if (err && err.code === 'EADDRINUSE') failBusy(PORT);
      throw err;
    }
    return;
  }

  for (let port = PREFERRED_PORT; port <= PORT_SCAN_MAX; port++) {
    try {
      const server = await listenOn(port);
      if (port !== PREFERRED_PORT) {
        console.log(`Port ${PREFERRED_PORT} is in use; using ${port}.`);
      }
      logRunning(server);
      return;
    } catch (err) {
      if (!err || err.code !== 'EADDRINUSE') throw err;
    }
  }

  const server = await listenOn(0);
  const actual = server.address().port;
  console.log(`Port ${PREFERRED_PORT} is in use; using ${actual}.`);
  logRunning(server);
}

startServer().catch((err) => {
  console.error(err && err.message ? err.message : err);
  process.exit(1);
});