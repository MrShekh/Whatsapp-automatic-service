# AM Jwellers WhatsApp Service

WhatsApp automation service for sending bill PDFs to customers.

## Features

- 📱 WhatsApp Web integration using puppeteer
- 🔗 QR code scanning for authentication
- 📄 PDF bill sending with attachments
- ✅ Customer phone number validation
- 🔄 Automatic session management

## API Endpoints

- `GET /` - Home page with connection status
- `GET /qr` - QR code page for WhatsApp authentication  
- `GET /status` - Get WhatsApp connection status
- `POST /send-bill` - Send bill PDF to customer
- `POST /test-message` - Send test message
- `POST /disconnect` - Disconnect WhatsApp session

## Environment Variables

- `PORT` - Service port (default: 5001)

## Deployment Options

Because this service runs a real WhatsApp Web instance using Puppeteer (Chromium) and needs to save session data, you cannot deploy it on standard serverless platforms (like Vercel or standard Heroku).

You need a platform that supports:
1. **Node.js**
2. **Chrome/Chromium installation**
3. **Persistent file storage** (To save the `.wwebjs_auth` folder so you don't have to scan the QR code every time the server restarts)

### 1. VPS (Virtual Private Server) - **Highly Recommended**
A dedicated Linux server (like Ubuntu) is the most reliable and cost-effective way to host this.
- **Providers:** DigitalOcean Droplets, AWS EC2, Hetzner, Linode, Hostinger VPS.
- **Benefits:** Full control over the file system ensures your WhatsApp session never gets deleted.
- **How to run:** 
  Use a process manager like `pm2` to keep it running in the background:
  ```bash
  npm install -g pm2
  pm2 start npm --name "whatsapp-service" -- start
  ```

### 2. Platform as a Service (Railway, Render)
You can use services like Railway or Render, but you **MUST** configure persistent storage.
- **Railway:** Connect your GitHub repo. You must add a **Volume** in Railway and map it to the root directory or `.wwebjs_auth` folder. Without this, your session is lost on every deploy.
- **Render:** Deploy as a Web Service and attach a **Render Disk** to persist the authentication files.

*Note: For PaaS deployments, you might need to use a Dockerfile to ensure all Chromium dependencies are properly installed.*

## Local Development

```bash
npm install
npm start
```

Visit `http://localhost:5001/qr` to set up WhatsApp connection.

## How to Connect Other Systems

Any system can connect to this WhatsApp service using simple HTTP requests. Ensure the service is running and connected to WhatsApp (via QR code) before sending requests.

### 1. Check Connection Status

**Endpoint:** `GET /status`

**Response:**
```json
{
  "status": "connected",
  "phone": "919876543210",
  "isReady": true
}
```

### 2. Send a Bill with PDF Attachment

**Endpoint:** `POST /send-bill`
**Headers:** `Content-Type: application/json`

**Body:**
```json
{
  "phone": "9876543210",
  "customerName": "John Doe",
  "billNumber": "INV-1001",
  "pdfBuffer": "JVBERi0xLjQKJcOkw7zDtsOfCjIgMCB..." 
}
```
*Note: `pdfBuffer` must be a base64 encoded string of the PDF file. The phone number is automatically formatted (Indian country code `91` is added if missing).*

### 3. Send a Test Message

**Endpoint:** `POST /test-message`
**Headers:** `Content-Type: application/json`

**Body:**
```json
{
  "phone": "9876543210",
  "message": "Hello from your custom system!"
}
```

## Note

- Each deployment requires re-scanning QR code
- Service must stay running to maintain WhatsApp session
- Customer numbers must be valid WhatsApp numbers
