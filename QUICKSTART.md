# Quick Start Guide

## Installation & Running

1. **Navigate to project directory:**
   ```bash
   cd video-chat-app
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the server:**
   ```bash
   npm start
   ```

4. **Open in browser:**
   ```
   http://localhost:3000
   ```

## Testing Locally

To test video chat on the same machine:

1. Open the app in one browser (e.g., Chrome)
2. Open the same URL in another browser (e.g., Firefox) or incognito window
3. Click "Random Chat" in both windows
4. They should connect to each other!

## First Time Setup

If you see permission prompts:
- ✅ Allow camera access
- ✅ Allow microphone access

These are required for video chat to work.

## Troubleshooting

**Server won't start?**
- Make sure port 3000 is not in use
- Try: `PORT=8080 npm start` to use different port

**Can't connect to partner?**
- Both users need to be on the app
- Check browser console for errors
- Ensure you're using a modern browser (Chrome, Firefox, Safari, Edge)

**No video showing?**
- Check camera permissions
- Try refreshing the page
- Check if camera is working in other apps

## Features to Try

1. **Random Chat** - Click and get matched with random user
2. **Chat Rooms** - Join topic-based rooms
3. **Private Room** - Create a room and share the link
4. **Text Chat** - Click "Chat" button while in a call
5. **Controls** - Toggle mic/camera, end call, next person
6. **Stats** - Click 📊 to see server statistics

Enjoy! 🎉
