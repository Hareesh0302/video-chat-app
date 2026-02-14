# 🚀 Complete Deployment Guide for ConnectLive

This guide covers deployment to multiple platforms with step-by-step instructions.

---

## 📋 Table of Contents

1. [Render.com (Recommended - FREE)](#1-rendercom-easiest--free)
2. [Heroku](#2-heroku)
3. [Railway.app (FREE)](#3-railwayapp-free)
4. [DigitalOcean App Platform](#4-digitalocean-app-platform)
5. [AWS EC2](#5-aws-ec2)
6. [Your Own VPS (Ubuntu)](#6-your-own-vps-ubuntu)
7. [Vercel + Backend Separately](#7-vercel-frontend--separate-backend)

---

## 1. Render.com (Easiest + FREE)

**Best for:** Quick deployment, free tier available, automatic HTTPS

### Steps:

1. **Create a Render account**
   - Go to https://render.com
   - Sign up with GitHub/GitLab/Email

2. **Push your code to GitHub**
   ```bash
   cd video-chat-app
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin YOUR_GITHUB_REPO_URL
   git push -u origin main
   ```

3. **Create Web Service on Render**
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Configure:
     - **Name:** connectlive-video-chat
     - **Environment:** Node
     - **Build Command:** `npm install`
     - **Start Command:** `npm start`
     - **Plan:** Free (or upgrade for better performance)

4. **Add Environment Variables** (optional)
   - Click "Environment" tab
   - Add: `NODE_ENV = production`

5. **Deploy!**
   - Click "Create Web Service"
   - Wait 3-5 minutes for deployment
   - Your app will be live at: `https://connectlive-video-chat.onrender.com`

### ✅ Pros:
- FREE tier available
- Automatic HTTPS (SSL)
- Auto-deploy on git push
- Easy setup
- WebSocket support included

### ⚠️ Notes:
- Free tier spins down after 15 minutes of inactivity
- First request after spin-down takes ~30 seconds

---

## 2. Heroku

**Best for:** Traditional PaaS, easy deployment, good documentation

### Steps:

1. **Install Heroku CLI**
   ```bash
   # On macOS
   brew tap heroku/brew && brew install heroku

   # On Ubuntu/Debian
   curl https://cli-assets.heroku.com/install.sh | sh

   # On Windows
   # Download from: https://devcenter.heroku.com/articles/heroku-cli
   ```

2. **Login to Heroku**
   ```bash
   heroku login
   ```

3. **Prepare your app**
   ```bash
   cd video-chat-app
   git init
   git add .
   git commit -m "Initial commit"
   ```

4. **Create Heroku app**
   ```bash
   heroku create connectlive-video-chat
   ```

5. **Deploy**
   ```bash
   git push heroku main
   ```

6. **Open your app**
   ```bash
   heroku open
   ```

### Environment Variables:
```bash
heroku config:set NODE_ENV=production
```

### View Logs:
```bash
heroku logs --tail
```

### ✅ Pros:
- Very reliable
- Good documentation
- Easy scaling
- Automatic HTTPS

### ⚠️ Notes:
- No free tier anymore (starts at $5/month for Eco Dynos)
- Requires credit card

---

## 3. Railway.app (FREE)

**Best for:** Modern, fast deployment, generous free tier

### Steps:

1. **Go to Railway.app**
   - Visit https://railway.app
   - Sign up with GitHub

2. **Create New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your video-chat-app repository

3. **Configure**
   - Railway auto-detects Node.js
   - Click "Add variables" to add environment variables if needed
   - Click "Deploy"

4. **Get your URL**
   - Go to "Settings" → "Domains"
   - Click "Generate Domain"
   - Your app will be live at: `https://your-app.up.railway.app`

### ✅ Pros:
- $5 free credit per month (enough for small apps)
- Very fast deployment
- Modern UI
- Automatic HTTPS

---

## 4. DigitalOcean App Platform

**Best for:** Professional deployment, good performance

### Steps:

1. **Create DigitalOcean account**
   - Go to https://www.digitalocean.com
   - Sign up (may get $200 credit for 60 days)

2. **Create App**
   - Go to "Apps" → "Create App"
   - Connect your GitHub repository
   - Select your repo and branch

3. **Configure**
   - **Name:** connectlive-video-chat
   - **Build Command:** `npm install`
   - **Run Command:** `npm start`
   - **HTTP Port:** 3000
   - **Environment Variables:** Add if needed

4. **Choose Plan**
   - Basic ($5/month) or Professional ($12/month)
   - Click "Launch App"

5. **Your app is live!**
   - URL: `https://connectlive-video-chat-xxxxx.ondigitalocean.app`

### ✅ Pros:
- Professional infrastructure
- Good performance
- Easy scaling
- Automatic HTTPS

---

## 5. AWS EC2

**Best for:** Full control, scalability, professional production

### Steps:

1. **Launch EC2 Instance**
   - Go to AWS Console → EC2
   - Click "Launch Instance"
   - Choose Ubuntu 22.04 LTS
   - Instance type: t2.micro (free tier) or t2.small
   - Configure security group:
     - Port 22 (SSH)
     - Port 80 (HTTP)
     - Port 443 (HTTPS)
     - Port 3000 (Node.js) - temporary

2. **Connect to Instance**
   ```bash
   ssh -i your-key.pem ubuntu@your-ec2-ip
   ```

3. **Install Node.js**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   sudo apt-get install -y git
   ```

4. **Clone and Setup App**
   ```bash
   git clone YOUR_REPO_URL
   cd video-chat-app
   npm install
   ```

5. **Install PM2**
   ```bash
   sudo npm install -g pm2
   pm2 start server/index.js --name video-chat
   pm2 save
   pm2 startup
   ```

6. **Install Nginx**
   ```bash
   sudo apt-get install -y nginx
   ```

7. **Configure Nginx**
   ```bash
   sudo nano /etc/nginx/sites-available/video-chat
   ```

   Add this configuration:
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
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

8. **Enable Site**
   ```bash
   sudo ln -s /etc/nginx/sites-available/video-chat /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

9. **Setup SSL with Let's Encrypt**
   ```bash
   sudo apt-get install -y certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

### ✅ Pros:
- Full control
- Highly scalable
- Professional grade

### ⚠️ Cons:
- More complex setup
- Requires server management
- Free tier limited to 750 hours/month

---

## 6. Your Own VPS (Ubuntu)

**Best for:** Full control on any VPS provider (Linode, Vultr, etc.)

Follow the same steps as AWS EC2 above, but:

1. **Create VPS** on your provider (Linode, Vultr, Hetzner, etc.)
2. **Point domain** to VPS IP address (A record)
3. **Follow EC2 steps 2-9** above

### Popular VPS Providers:
- **Linode:** $5/month (https://www.linode.com)
- **Vultr:** $2.50/month (https://www.vultr.com)
- **Hetzner:** €4/month (https://www.hetzner.com)
- **Contabo:** €5/month (https://contabo.com)

---

## 7. Vercel (Frontend) + Separate Backend

**Best for:** Splitting frontend and backend

### Backend Deployment:
Deploy backend to Render/Railway/Heroku using guides above.

### Frontend Deployment on Vercel:

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Modify frontend to connect to backend**
   
   In `public/app.js`, change:
   ```javascript
   // From:
   this.socket = io();
   
   // To:
   this.socket = io('https://your-backend-url.com');
   ```

3. **Create vercel.json**
   ```json
   {
     "version": 2,
     "builds": [
       {
         "src": "public/**",
         "use": "@vercel/static"
       }
     ],
     "routes": [
       {
         "src": "/(.*)",
         "dest": "/public/$1"
       }
     ]
   }
   ```

4. **Deploy**
   ```bash
   vercel
   ```

---

## 🔐 Production Checklist

Before going live, ensure:

- [ ] **HTTPS enabled** (required for WebRTC)
- [ ] **Environment variables** set properly
- [ ] **TURN server** configured (optional but recommended)
- [ ] **Domain name** pointed correctly
- [ ] **Monitoring** setup (PM2, logging)
- [ ] **Backups** configured
- [ ] **Error logging** implemented
- [ ] **Rate limiting** added
- [ ] **Security headers** configured
- [ ] **CORS** properly configured

---

## 🛡️ Adding TURN Server (Recommended)

For production, add a TURN server for better connectivity:

### Option 1: Use Free Service

**Metered.ca** (Free tier available)
1. Sign up at https://www.metered.ca
2. Get your TURN credentials
3. Add to `.env`:
   ```
   TURN_URL=turn:a.relay.metered.ca:443
   TURN_USERNAME=your-username
   TURN_CREDENTIAL=your-credential
   ```

### Option 2: Self-hosted TURN (Coturn)

```bash
sudo apt-get install coturn
sudo nano /etc/turnserver.conf
```

Add:
```
listening-port=3478
fingerprint
lt-cred-mech
realm=yourdomain.com
server-name=yourdomain.com
user=username:password
```

Start:
```bash
sudo systemctl start coturn
sudo systemctl enable coturn
```

---

## 📊 Monitoring

### Using PM2 (VPS/EC2)

```bash
pm2 monit                    # Real-time monitoring
pm2 logs                     # View logs
pm2 restart video-chat       # Restart app
pm2 list                     # List all apps
```

### Using Platform Features
- Render: Built-in logs and metrics
- Heroku: `heroku logs --tail`
- Railway: Real-time logs in dashboard

---

## 🆘 Troubleshooting

### App won't start:
```bash
# Check logs
pm2 logs
# or
heroku logs --tail
```

### Port already in use:
```bash
# Find process on port 3000
sudo lsof -i :3000
# Kill it
sudo kill -9 PID
```

### WebSocket connection fails:
- Ensure HTTPS is enabled
- Check CORS settings
- Verify firewall allows WebSocket connections

### Video not working:
- Must use HTTPS in production
- Check browser permissions
- Verify STUN/TURN servers are accessible

---

## 🎯 Recommended: Start with Render.com

**Why?**
- FREE tier
- Easiest setup (5 minutes)
- Automatic HTTPS
- No credit card required for free tier
- Perfect for testing and small-scale production

**Then upgrade to:**
- VPS (for more control)
- Or professional PaaS (for scaling)

---

## 📞 Need Help?

1. Check application logs
2. Review security group/firewall settings
3. Ensure all environment variables are set
4. Test locally first: `npm start`
5. Verify Node.js version compatibility

**Common Issues:**
- Port conflicts → Change port in .env
- Permission denied → Use sudo or check file permissions
- Module not found → Run `npm install`
- WebSocket fails → Check CORS and HTTPS

---

Good luck with your deployment! 🚀
