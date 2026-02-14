# ConnectLive - Full-Stack Video Chat Application

A complete real-time video chat application with random matching, chat rooms, and private rooms built with WebRTC, Socket.io, and Node.js.

## 🚀 Features

- **Random Video Chat** - Connect with random people worldwide
- **Chat Rooms** - Join topic-based rooms (Gaming, Music, Tech, etc.)
- **Private Rooms** - Create private rooms with shareable links
- **Real-time Communication** - WebRTC peer-to-peer video/audio
- **Text Chat** - Real-time messaging alongside video
- **Responsive Design** - Works on desktop and mobile
- **Server Statistics** - View active connections and usage stats

## 🛠️ Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **Socket.io** - Real-time bidirectional communication
- **Helmet** - Security middleware
- **Compression** - Response compression

### Frontend
- **WebRTC** - Peer-to-peer video/audio streaming
- **Socket.io Client** - Real-time communication
- **Vanilla JavaScript** - No framework dependencies
- **Modern CSS** - Glassmorphism, animations, responsive design

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Modern web browser with WebRTC support

## 🔧 Installation

1. **Clone or download the project**
   ```bash
   cd video-chat-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables** (optional)
   ```bash
   cp .env.example .env
   ```
   Edit `.env` to customize port or add TURN server credentials

4. **Start the server**
   ```bash
   npm start
   ```
   
   For development with auto-restart:
   ```bash
   npm run dev
   ```

5. **Open your browser**
   ```
   http://localhost:3000
   ```

## 🌐 Production Deployment

### Option 1: Deploy to Heroku

1. Create a Heroku app:
   ```bash
   heroku create your-app-name
   ```

2. Deploy:
   ```bash
   git push heroku main
   ```

3. Open your app:
   ```bash
   heroku open
   ```

### Option 2: Deploy to VPS (Ubuntu)

1. Install Node.js and npm
2. Install PM2 for process management:
   ```bash
   npm install -g pm2
   ```

3. Clone your project and install dependencies
4. Start with PM2:
   ```bash
   pm2 start server/index.js --name video-chat
   pm2 save
   pm2 startup
   ```

5. Configure Nginx as reverse proxy:
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

6. Enable HTTPS with Let's Encrypt:
   ```bash
   sudo certbot --nginx -d your-domain.com
   ```

### Option 3: Deploy to DigitalOcean/AWS/Google Cloud

Similar to VPS deployment. Use their app platform services for easier deployment.

## 🔐 Security Considerations

### For Production:

1. **Use HTTPS** - Required for WebRTC to work properly
   - Get a free SSL certificate from Let's Encrypt
   - Configure your server to use HTTPS

2. **TURN Server** - For users behind strict NATs/firewalls
   - Set up your own TURN server (coturn)
   - Or use a service like Twilio, Xirsys, or Metered.ca
   - Add credentials to `.env` file

3. **Rate Limiting** - Prevent abuse
   ```bash
   npm install express-rate-limit
   ```

4. **Authentication** - Add user accounts
   - Implement JWT authentication
   - Use OAuth providers (Google, Facebook)

5. **Database** - Store user data and chat history
   - MongoDB for user data and chat logs
   - Redis for session management

## 📁 Project Structure

```
video-chat-app/
├── server/
│   └── index.js          # Express server & Socket.io logic
├── public/
│   ├── index.html        # Main HTML file
│   ├── styles.css        # Styling
│   └── app.js            # Client-side JavaScript & WebRTC
├── config/
├── package.json          # Dependencies
├── .env.example          # Environment variables template
└── README.md            # This file
```

## 🎯 How It Works

### WebRTC Connection Flow

1. **User A** requests random match or joins room
2. **Server** pairs User A with User B via Socket.io
3. **User A** creates WebRTC offer and sends via signaling server
4. **User B** receives offer, creates answer, sends back
5. **Both users** exchange ICE candidates for NAT traversal
6. **Direct P2P connection** established between browsers
7. **Video/audio** streams directly between users (not through server)

### Signaling Server (Socket.io)

- Manages user connections and matching
- Facilitates WebRTC offer/answer exchange
- Relays ICE candidates
- Handles room management
- Broadcasts chat messages

### WebRTC (Browser)

- Captures local media (camera/microphone)
- Establishes peer-to-peer connections
- Streams video/audio directly to peers
- No media data goes through server (efficient)

## 🔧 Configuration

### Changing Port

Edit `.env` file:
```
PORT=8080
```

### Adding TURN Server

Edit `.env` file:
```
TURN_USERNAME=your-username
TURN_CREDENTIAL=your-password
TURN_URL=turn:your-server.com:3478
```

Then update `public/app.js`:
```javascript
iceServers: {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        {
            urls: process.env.TURN_URL,
            username: process.env.TURN_USERNAME,
            credential: process.env.TURN_CREDENTIAL
        }
    ]
}
```

## 🐛 Troubleshooting

### Camera/Microphone Access Denied
- Check browser permissions
- Ensure using HTTPS (required for WebRTC)
- Check browser console for errors

### Connection Failed
- Ensure STUN/TURN servers are configured
- Check firewall settings
- Verify both users have working internet

### No Video/Audio
- Check if devices are properly connected
- Try different browser
- Clear browser cache
- Check if media tracks are enabled

### Server Won't Start
- Check if port is already in use
- Ensure all dependencies are installed
- Check Node.js version

## 📝 API Endpoints

- `GET /` - Main application
- `GET /api/health` - Health check
- `GET /api/stats` - Server statistics

## 🔮 Future Enhancements

- [ ] User authentication system
- [ ] Chat history storage
- [ ] Screen sharing
- [ ] Virtual backgrounds
- [ ] Recording functionality
- [ ] File sharing
- [ ] Group video calls (3+ users)
- [ ] Language translation
- [ ] Moderation tools
- [ ] User profiles
- [ ] Mobile apps (React Native)

## 📄 License

MIT License - feel free to use this project for learning or commercial purposes.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For issues and questions, please open an issue on the repository.

## ⚠️ Important Notes

1. **HTTPS Required**: WebRTC requires HTTPS in production
2. **TURN Server**: Recommended for production to handle all network scenarios
3. **Scaling**: For high traffic, implement load balancing and multiple server instances
4. **Privacy**: Implement proper user consent and privacy policies
5. **Moderation**: Add content moderation for chat messages and video streams

## 🎓 Learning Resources

- [WebRTC Documentation](https://webrtc.org/)
- [Socket.io Documentation](https://socket.io/docs/)
- [MDN WebRTC Guide](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)

---

**Built with ❤️ using WebRTC, Socket.io, and Node.js**
