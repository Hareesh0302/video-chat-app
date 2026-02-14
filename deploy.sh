#!/bin/bash

# ConnectLive - Interactive Deployment Assistant
# This script will guide you through the deployment process

clear
echo "╔════════════════════════════════════════════════════════════╗"
echo "║                                                            ║"
echo "║     🚀 ConnectLive Deployment Assistant 🚀                 ║"
echo "║                                                            ║"
echo "║     Let's get your video chat app live in 5 minutes!      ║"
echo "║                                                            ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""
sleep 1

# Check prerequisites
echo "📋 Checking prerequisites..."
echo ""

# Check Git
if command -v git &> /dev/null; then
    echo "✅ Git is installed"
    GIT_VERSION=$(git --version)
    echo "   $GIT_VERSION"
else
    echo "❌ Git is NOT installed"
    echo "   Please install Git first: https://git-scm.com/downloads"
    exit 1
fi

echo ""

# Check Node.js
if command -v node &> /dev/null; then
    echo "✅ Node.js is installed"
    NODE_VERSION=$(node --version)
    echo "   Node $NODE_VERSION"
else
    echo "❌ Node.js is NOT installed"
    echo "   Please install Node.js first: https://nodejs.org/"
    exit 1
fi

echo ""

# Check npm
if command -v npm &> /dev/null; then
    echo "✅ npm is installed"
    NPM_VERSION=$(npm --version)
    echo "   npm $NPM_VERSION"
else
    echo "❌ npm is NOT installed"
    echo "   Please install npm (comes with Node.js)"
    exit 1
fi

echo ""
echo "════════════════════════════════════════════════════════════"
echo ""
sleep 1

# Ask about GitHub
echo "📦 GitHub Repository Setup"
echo ""
echo "Do you already have a GitHub repository for this project?"
echo "1) Yes, I have a repository"
echo "2) No, I need to create one"
echo "3) Skip GitHub (deploy later)"
echo ""
read -p "Enter your choice (1-3): " github_choice

case $github_choice in
    1)
        echo ""
        read -p "Enter your GitHub repository URL (e.g., https://github.com/username/repo.git): " repo_url
        echo ""
        echo "🔧 Setting up Git remote..."
        
        if [ -d .git ]; then
            echo "Git repository already initialized"
        else
            git init
            echo "✅ Git initialized"
        fi
        
        git remote remove origin 2>/dev/null
        git remote add origin "$repo_url"
        echo "✅ Remote added: $repo_url"
        
        echo ""
        echo "📝 Creating commit..."
        git add .
        git commit -m "Initial commit - ConnectLive Video Chat App" 2>/dev/null || echo "Already committed"
        
        echo ""
        echo "📤 Pushing to GitHub..."
        git branch -M main
        git push -u origin main
        
        if [ $? -eq 0 ]; then
            echo "✅ Successfully pushed to GitHub!"
        else
            echo "⚠️  Push failed. You may need to authenticate or check your repository access."
        fi
        ;;
    2)
        echo ""
        echo "📝 Creating GitHub Repository:"
        echo ""
        echo "1. Go to: https://github.com/new"
        echo "2. Repository name: video-chat-app"
        echo "3. Make it Public or Private (your choice)"
        echo "4. DON'T initialize with README, .gitignore, or license"
        echo "5. Click 'Create repository'"
        echo ""
        read -p "Press Enter after you've created the repository..."
        
        echo ""
        read -p "Enter your GitHub repository URL: " repo_url
        
        echo ""
        echo "🔧 Setting up Git..."
        
        if [ -d .git ]; then
            echo "Git repository already initialized"
        else
            git init
            echo "✅ Git initialized"
        fi
        
        git add .
        git commit -m "Initial commit - ConnectLive Video Chat App" 2>/dev/null || echo "Already committed"
        git branch -M main
        git remote add origin "$repo_url"
        git push -u origin main
        
        if [ $? -eq 0 ]; then
            echo "✅ Successfully pushed to GitHub!"
        else
            echo "⚠️  Push failed. Please check your credentials and try again."
        fi
        ;;
    3)
        echo ""
        echo "⏭️  Skipping GitHub setup for now."
        echo "   You can set it up later manually."
        ;;
esac

echo ""
echo "════════════════════════════════════════════════════════════"
echo ""
sleep 1

# Deployment platform selection
echo "🌐 Choose Your Deployment Platform"
echo ""
echo "1) Render.com         - FREE, easiest, recommended ⭐"
echo "2) Railway.app        - FREE $5 credit/month, fastest"
echo "3) Heroku             - $5/month, traditional"
echo "4) Manual (VPS/Cloud) - Advanced users"
echo "5) Skip deployment    - Just prepare files"
echo ""
read -p "Enter your choice (1-5): " platform_choice

case $platform_choice in
    1)
        echo ""
        echo "🎨 Deploying to Render.com"
        echo ""
        echo "Follow these steps:"
        echo ""
        echo "1. Go to: https://render.com"
        echo "2. Sign up with GitHub (or email)"
        echo "3. Click 'New +' → 'Web Service'"
        echo "4. Connect your GitHub account if needed"
        echo "5. Select your 'video-chat-app' repository"
        echo "6. Configure:"
        echo "   ├─ Name: connectlive-video-chat"
        echo "   ├─ Environment: Node"
        echo "   ├─ Build Command: npm install"
        echo "   ├─ Start Command: npm start"
        echo "   └─ Plan: Free"
        echo "7. Click 'Create Web Service'"
        echo "8. Wait 3-5 minutes for deployment"
        echo ""
        echo "✅ Your app will be live at:"
        echo "   https://connectlive-video-chat.onrender.com"
        echo ""
        read -p "Press Enter to open Render.com in your browser..."
        
        # Try to open browser
        if command -v xdg-open &> /dev/null; then
            xdg-open "https://render.com" 2>/dev/null
        elif command -v open &> /dev/null; then
            open "https://render.com" 2>/dev/null
        elif command -v start &> /dev/null; then
            start "https://render.com" 2>/dev/null
        else
            echo "Please open https://render.com manually"
        fi
        ;;
    2)
        echo ""
        echo "🚄 Deploying to Railway.app"
        echo ""
        echo "Follow these steps:"
        echo ""
        echo "1. Go to: https://railway.app"
        echo "2. Sign up with GitHub"
        echo "3. Click 'New Project'"
        echo "4. Select 'Deploy from GitHub repo'"
        echo "5. Choose your 'video-chat-app' repository"
        echo "6. Click 'Deploy'"
        echo "7. Go to Settings → Networking → Generate Domain"
        echo ""
        echo "✅ Your app will be live at:"
        echo "   https://your-app.up.railway.app"
        echo ""
        read -p "Press Enter to open Railway.app in your browser..."
        
        if command -v xdg-open &> /dev/null; then
            xdg-open "https://railway.app" 2>/dev/null
        elif command -v open &> /dev/null; then
            open "https://railway.app" 2>/dev/null
        elif command -v start &> /dev/null; then
            start "https://railway.app" 2>/dev/null
        else
            echo "Please open https://railway.app manually"
        fi
        ;;
    3)
        echo ""
        echo "🟣 Deploying to Heroku"
        echo ""
        
        if command -v heroku &> /dev/null; then
            echo "✅ Heroku CLI is installed"
            echo ""
            read -p "Enter your app name (e.g., connectlive-video-chat): " app_name
            echo ""
            echo "🚀 Deploying to Heroku..."
            
            heroku login
            heroku create "$app_name"
            git push heroku main
            heroku open
            
            echo ""
            echo "✅ Deployment complete!"
        else
            echo "❌ Heroku CLI is not installed"
            echo ""
            echo "Install Heroku CLI:"
            echo "  macOS: brew tap heroku/brew && brew install heroku"
            echo "  Ubuntu: curl https://cli-assets.heroku.com/install.sh | sh"
            echo "  Windows: Download from https://devcenter.heroku.com/articles/heroku-cli"
            echo ""
            echo "After installing, run this script again."
        fi
        ;;
    4)
        echo ""
        echo "🖥️  Manual Deployment Selected"
        echo ""
        echo "For VPS/Cloud deployment, see:"
        echo "  - DEPLOYMENT.md (detailed guides)"
        echo "  - Section 5 (AWS EC2) or Section 6 (VPS)"
        echo ""
        echo "Quick steps:"
        echo "1. SSH into your server"
        echo "2. Install Node.js and npm"
        echo "3. Clone your repository"
        echo "4. Run: npm install"
        echo "5. Run: npm start"
        echo "6. Configure Nginx reverse proxy"
        echo "7. Setup SSL with Let's Encrypt"
        ;;
    5)
        echo ""
        echo "⏭️  Skipping deployment"
        echo ""
        echo "✅ All deployment files are ready!"
        echo ""
        echo "Deploy later using:"
        echo "  - DEPLOY-GUIDE.html (visual guide)"
        echo "  - DEPLOYMENT.md (detailed instructions)"
        ;;
esac

echo ""
echo "════════════════════════════════════════════════════════════"
echo ""

# Test locally option
echo "🧪 Would you like to test the app locally first?"
echo ""
read -p "Test locally? (y/n): " test_local

if [[ $test_local =~ ^[Yy]$ ]]; then
    echo ""
    echo "📦 Installing dependencies..."
    npm install
    
    if [ $? -eq 0 ]; then
        echo "✅ Dependencies installed successfully!"
        echo ""
        echo "🚀 Starting local server..."
        echo ""
        echo "Press Ctrl+C to stop the server"
        echo ""
        sleep 2
        npm start
    else
        echo "❌ Failed to install dependencies"
        echo "Please check package.json and try again"
    fi
else
    echo ""
    echo "✅ Setup complete!"
fi

echo ""
echo "════════════════════════════════════════════════════════════"
echo ""
echo "📚 Helpful Resources:"
echo ""
echo "  📄 DEPLOY-GUIDE.html      - Visual deployment guide"
echo "  📄 DEPLOYMENT.md          - Detailed instructions"
echo "  📄 ONE-CLICK-DEPLOY.md    - Quick deployment options"
echo "  📄 DEPLOYMENT-CHECKLIST.md - Step-by-step checklist"
echo ""
echo "🎉 Thank you for using ConnectLive!"
echo ""
echo "════════════════════════════════════════════════════════════"
