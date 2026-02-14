#!/bin/bash

# ConnectLive - Automated Render.com Deployment Script
# This script helps you deploy to Render.com quickly

echo "=========================================="
echo "  ConnectLive Deployment Helper"
echo "  Platform: Render.com"
echo "=========================================="
echo ""

# Check if git is installed
if ! command -v git &> /dev/null; then
    echo "❌ Git is not installed. Please install git first."
    exit 1
fi

echo "✅ Git found"
echo ""

# Check if we're in a git repository
if [ -d .git ]; then
    echo "📁 Git repository already initialized"
else
    echo "🔧 Initializing git repository..."
    git init
    echo "✅ Git initialized"
fi

echo ""
echo "📝 Setting up .gitignore..."

# Create comprehensive .gitignore if it doesn't exist
if [ ! -f .gitignore ]; then
    cat > .gitignore << 'EOF'
# Dependencies
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Environment variables
.env

# OS files
.DS_Store
Thumbs.db

# Editor directories
.vscode/
.idea/
*.swp
*.swo
*~

# Build files
dist/
build/

# Logs
logs/
*.log

# Runtime data
pids/
*.pid
*.seed
*.pid.lock
EOF
    echo "✅ .gitignore created"
else
    echo "✅ .gitignore already exists"
fi

echo ""
echo "📦 Adding files to git..."
git add .

echo ""
echo "💾 Creating commit..."
git commit -m "Initial commit - ConnectLive Video Chat App" || echo "✅ Already committed"

echo ""
echo "=========================================="
echo "  Next Steps:"
echo "=========================================="
echo ""
echo "1. Create a GitHub repository:"
echo "   - Go to https://github.com/new"
echo "   - Name: video-chat-app"
echo "   - Make it public or private"
echo "   - DON'T initialize with README"
echo ""
echo "2. Push your code to GitHub:"
echo "   git remote add origin https://github.com/YOUR_USERNAME/video-chat-app.git"
echo "   git branch -M main"
echo "   git push -u origin main"
echo ""
echo "3. Deploy on Render.com:"
echo "   - Go to https://render.com"
echo "   - Sign up/Login with GitHub"
echo "   - Click 'New +' → 'Web Service'"
echo "   - Connect your repository"
echo "   - Settings:"
echo "     * Name: connectlive-video-chat"
echo "     * Environment: Node"
echo "     * Build Command: npm install"
echo "     * Start Command: npm start"
echo "     * Plan: Free"
echo "   - Click 'Create Web Service'"
echo ""
echo "4. Wait 3-5 minutes and your app will be live!"
echo ""
echo "=========================================="
echo "  Your app will be accessible at:"
echo "  https://connectlive-video-chat.onrender.com"
echo "=========================================="
echo ""
echo "🎉 Deployment prepared successfully!"
echo ""
