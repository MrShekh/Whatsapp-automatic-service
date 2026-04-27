const express = require("express");
const { Client, MessageMedia, LocalAuth } = require("whatsapp-web.js");
const qrcode = require("qrcode");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json({ limit: '50mb' })); // Increase limit for PDF files
app.use(cors());

let qrCodeData = null;
let clientStatus = "disconnected"; // disconnected, qr, authenticated, connected, error
let connectedPhone = null;

// Initialize WhatsApp client
const client = new Client({
  authStrategy: new LocalAuth({ dataPath: './.wwebjs_auth' }),
  puppeteer: {
    headless: false,
    args: [
      '--no-sandbox', 
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu'
    ]
  },
  webVersionCache: {
    type: 'none'
  }
});

client.on("qr", (qr) => {
  qrCodeData = qr;
  clientStatus = "qr"; 
  console.log("📱 New QR code generated - scan to connect admin WhatsApp");
});

client.on("authenticated", () => {
  clientStatus = "authenticated";
  console.log("🔐 WhatsApp Authenticated! Waiting for chats to sync...");
});

client.on("ready", () => {
  clientStatus = "connected";
  console.log("✅ WhatsApp client is ready!");
  
  // Get connected phone number info
  client.info.then(info => {
    connectedPhone = info.wid.user;
    console.log(`📞 Connected as: ${connectedPhone}`);
  });
});

client.on("disconnected", (reason) => {
  clientStatus = "disconnected";
  connectedPhone = null;
  console.log("❌ WhatsApp disconnected:", reason);
});

client.on("auth_failure", () => {
  clientStatus = "error";
  console.log("❌ Authentication failed");
});

// Start client
console.log("🚀 Starting WhatsApp client...");
client.initialize();

// ROUTES

// Show QR page for admin to scan
app.get("/qr", async (req, res) => {
  if (clientStatus === "qr" && qrCodeData) {
    const qrImage = await qrcode.toDataURL(qrCodeData);
    res.send(`
      <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>WhatsApp Connection - AM Jwellers</title>
          <style>
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              margin: 0;
              min-height: 100vh;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              color: white;
            }
            .container {
              background: rgba(255, 255, 255, 0.95);
              border-radius: 20px;
              padding: 40px;
              text-align: center;
              box-shadow: 0 20px 40px rgba(0,0,0,0.1);
              color: #333;
              max-width: 400px;
            }
            .logo {
              font-size: 28px;
              font-weight: bold;
              color: #2563eb;
              margin-bottom: 10px;
            }
            .subtitle {
              color: #666;
              margin-bottom: 30px;
              font-size: 16px;
            }
            .qr-container {
              background: white;
              padding: 20px;
              border-radius: 15px;
              margin: 20px 0;
              border: 3px solid #e5e7eb;
            }
            .status {
              background: #fef3c7;
              color: #92400e;
              padding: 15px;
              border-radius: 10px;
              font-weight: 600;
              margin-top: 20px;
            }
            .instructions {
              background: #eff6ff;
              padding: 20px;
              border-radius: 10px;
              margin-top: 20px;
              text-align: left;
              color: #1e40af;
              font-size: 14px;
              line-height: 1.6;
            }
            .refresh-btn {
              background: #2563eb;
              color: white;
              border: none;
              padding: 12px 24px;
              border-radius: 8px;
              cursor: pointer;
              font-size: 16px;
              margin-top: 20px;
              transition: background 0.3s;
            }
            .refresh-btn:hover {
              background: #1d4ed8;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="logo">AM Jwellers</div>
            <div class="subtitle">WhatsApp Admin Connection</div>
            
            <div class="qr-container">
              <img src="${qrImage}" style="max-width: 100%; height: auto;" />
            </div>
            
            <div class="status">
              📱 Status: Ready to Scan
            </div>
            
            <div class="instructions">
              <strong>📋 How to Connect:</strong><br>
              1. Open WhatsApp on your phone<br>
              2. Go to Settings → Linked Devices<br>
              3. Tap "Link a Device"<br>
              4. Scan this QR code<br>
              5. Wait for connection confirmation
            </div>
            
            <button class="refresh-btn" onclick="location.reload()">
              🔄 Refresh QR Code
            </button>
          </div>
          
          <script>
            // Auto-refresh every 30 seconds to check status
            setTimeout(() => {
              location.reload();
            }, 30000);
          </script>
        </body>
      </html>
    `);
  } else if (clientStatus === "connected") {
    res.send(`
      <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>WhatsApp Connected - AM Jwellers</title>
          <style>
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              background: linear-gradient(135deg, #10b981 0%, #059669 100%);
              margin: 0;
              min-height: 100vh;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              color: white;
            }
            .container {
              background: rgba(255, 255, 255, 0.95);
              border-radius: 20px;
              padding: 40px;
              text-align: center;
              box-shadow: 0 20px 40px rgba(0,0,0,0.1);
              color: #333;
              max-width: 400px;
            }
            .success-icon {
              font-size: 64px;
              margin-bottom: 20px;
            }
            .logo {
              font-size: 28px;
              font-weight: bold;
              color: #059669;
              margin-bottom: 10px;
            }
            .status {
              background: #d1fae5;
              color: #065f46;
              padding: 20px;
              border-radius: 10px;
              font-weight: 600;
              margin: 20px 0;
            }
            .phone-info {
              background: #f0f9ff;
              color: #0c4a6e;
              padding: 15px;
              border-radius: 8px;
              margin: 15px 0;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="success-icon">✅</div>
            <div class="logo">AM Jwellers</div>
            
            <div class="status">
              🎉 WhatsApp Successfully Connected!
            </div>
            
            <div class="phone-info">
              📱 Connected Phone: ${connectedPhone || 'Admin Device'}
            </div>
            
            <p style="color: #059669; font-weight: 600; font-size: 18px;">
              Ready to send bills to customers!
            </p>
            
            <p style="color: #666; font-size: 14px; margin-top: 20px;">
              You can now close this page and return to your billing application.
              Bills will be automatically sent via WhatsApp.
            </p>
          </div>
        </body>
      </html>
    `);
  } else {
    res.send(`
      <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>WhatsApp Loading - AM Jwellers</title>
          <style>
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              background: linear-gradient(135deg, #6b7280 0%, #4b5563 100%);
              margin: 0;
              min-height: 100vh;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              color: white;
            }
            .container {
              background: rgba(255, 255, 255, 0.95);
              border-radius: 20px;
              padding: 40px;
              text-align: center;
              box-shadow: 0 20px 40px rgba(0,0,0,0.1);
              color: #333;
              max-width: 400px;
            }
            .spinner {
              border: 4px solid #f3f4f6;
              border-top: 4px solid #2563eb;
              border-radius: 50%;
              width: 50px;
              height: 50px;
              animation: spin 1s linear infinite;
              margin: 20px auto;
            }
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
            .status {
              background: #fef3c7;
              color: #92400e;
              padding: 15px;
              border-radius: 10px;
              font-weight: 600;
              margin-top: 20px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <h2>AM Jwellers WhatsApp Service</h2>
            <div class="spinner"></div>
            <div class="status">
              Status: ${clientStatus === 'error' ? 'Connection Error - Please Refresh' : 'Initializing...'}
            </div>
            <p style="color: #666; margin-top: 20px;">
              ${clientStatus === 'error' 
                ? 'Something went wrong. Please refresh the page to try again.' 
                : 'Please wait while we prepare the QR code for scanning...'
              }
            </p>
            <button onclick="location.reload()" style="background: #2563eb; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer; margin-top: 20px;">
              🔄 Refresh Page
            </button>
          </div>
          <script>
            setTimeout(() => location.reload(), 5000);
          </script>
        </body>
      </html>
    `);
  }
});

// API: Get current status
app.get("/status", (req, res) => {
  res.json({ 
    status: clientStatus,
    phone: connectedPhone,
    isReady: clientStatus === "connected"
  });
});

// API: Send bill PDF to customer
app.post("/send-bill", async (req, res) => {
  try {
    if (clientStatus !== "connected" && clientStatus !== "authenticated") {
      return res.status(400).json({ 
        success: false, 
        error: `WhatsApp status is currently '${clientStatus}'. Please wait until it says 'connected' or 'authenticated'.` 
      });
    }

    const { phone, customerName, billNumber, pdfBuffer, billDetails } = req.body;

    if (!phone || !customerName || !billNumber) {
      return res.status(400).json({ 
        success: false, 
        error: "Missing required fields: phone, customerName, billNumber" 
      });
    }

    // Format phone number (ensure it starts with country code)
    let formattedPhone = phone.replace(/\D/g, ''); // Remove non-digits
    
    console.log(`\n📱 PHONE NUMBER DEBUG:`);
    console.log(`   Original phone: ${phone}`);
    console.log(`   Cleaned phone: ${formattedPhone}`);
    
    if (formattedPhone.startsWith('0')) {
      formattedPhone = '91' + formattedPhone.substring(1); // Replace leading 0 with 91 for India
      console.log(`   After removing leading 0: ${formattedPhone}`);
    }
    if (!formattedPhone.startsWith('91')) {
      formattedPhone = '91' + formattedPhone; // Add India country code
      console.log(`   After adding country code: ${formattedPhone}`);
    }
    
    const chatId = formattedPhone + '@c.us';
    console.log(`   Final chatId: ${chatId}`);
    console.log(`   Sending to CUSTOMER: ${customerName} (${formattedPhone})`);
    console.log(`   NOT sending to admin phone: ${connectedPhone}\n`);

    // We no longer send the separate text message.
    // If PDF buffer is provided, send it as attachment with a caption.
    if (pdfBuffer) {
      console.log(`💬 Attempting to send PDF to: ${chatId}`);
      const pdfData = Buffer.from(pdfBuffer, 'base64');
      const media = new MessageMedia('application/pdf', pdfData.toString('base64'), `Bill_${billNumber}_${customerName.replace(/\s+/g, '_')}.pdf`);
      
      // Send the PDF
      const messageResult = await client.sendMessage(chatId, media, { 
        // We can add a simple caption or leave it empty. Let's leave it empty as requested ("no need of any text")
        caption: "" 
      });
      console.log(`✅ PDF Bill sent successfully to ${chatId}`);
      console.log(`   Message ID: ${messageResult.id._serialized}`);
    } else {
      return res.status(400).json({ 
        success: false, 
        error: "PDF buffer is missing" 
      });
    }

    console.log(`✅ Bill ${billNumber} sent successfully to ${formattedPhone}`);

    res.json({ 
      success: true, 
      message: `Bill sent successfully to ${customerName}`,
      phone: formattedPhone 
    });

  } catch (error) {
    console.error('❌ Error sending bill:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to send bill via WhatsApp: ' + error.message 
    });
  }
});

// API: Test message sending
app.post("/test-message", async (req, res) => {
  try {
    if (clientStatus !== "connected") {
      return res.status(400).json({ 
        success: false, 
        error: "WhatsApp not connected" 
      });
    }

    const { phone, message } = req.body;
    
    if (!phone || !message) {
      return res.status(400).json({ 
        success: false, 
        error: "Phone and message are required" 
      });
    }

    let formattedPhone = phone.replace(/\D/g, '');
    if (formattedPhone.startsWith('0')) {
      formattedPhone = '91' + formattedPhone.substring(1);
    }
    if (!formattedPhone.startsWith('91')) {
      formattedPhone = '91' + formattedPhone;
    }
    
    const chatId = formattedPhone + '@c.us';
    await client.sendMessage(chatId, message);

    res.json({ 
      success: true, 
      message: "Test message sent successfully",
      phone: formattedPhone 
    });

  } catch (error) {
    console.error('Error sending test message:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to send message: ' + error.message 
    });
  }
});

// API: Disconnect WhatsApp
app.post("/disconnect", async (req, res) => {
  try {
    await client.logout();
    clientStatus = "disconnected";
    connectedPhone = null;
    res.json({ success: true, message: "WhatsApp disconnected successfully" });
  } catch (error) {
    console.error('Error disconnecting:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`🚀 WhatsApp service running on http://localhost:${PORT}`);
  console.log(`📱 Open http://localhost:${PORT}/qr to connect WhatsApp`);
});
