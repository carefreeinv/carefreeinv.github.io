# Carefree Investments LLC
Since 2022

## Development

### Prerequisites
- Node.js (version 14 or higher)

### Running the Server
1. Install dependencies (if any):
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm start
   ```

3. Open the URL printed in the terminal (default `https://localhost:3000`). If 3000 is already in use, the server moves to the next free port and says so. `PORT=3001 npm start` binds exactly that port, or exits with a short message if it is taken.

   **Note**: Your browser will show a security warning because the SSL certificate is self-signed. Click "Advanced" and proceed to continue. This is normal for local development.

If SSL certificate files are not present, the server falls back to HTTP on the same port.

