#!/bin/bash
# Quick Deploy Script for Smart Heritage Tourism App

echo "🏛️ Smart Heritage Tourism - Quick Deploy"
echo "=========================================="
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Build production
echo ""
echo "🔨 Building production bundle..."
npm run build

# Check if build succeeded
if [ -d "dist" ]; then
    echo ""
    echo "✅ Build successful!"
    echo ""
    echo "📊 Build size:"
    du -sh dist/
    echo ""
    echo "🚀 Next steps:"
    echo ""
    echo "Option 1: Deploy to Vercel"
    echo "  1. Push to GitHub: git add . && git commit -m 'Ready to deploy' && git push"
    echo "  2. Visit: https://vercel.com"
    echo "  3. Import your repository"
    echo "  4. Add VITE_DEEPSEEK_API_KEY environment variable"
    echo "  5. Click Deploy"
    echo ""
    echo "Option 2: Deploy to Netlify"
    echo "  1. Push to GitHub (same as above)"
    echo "  2. Visit: https://app.netlify.com"
    echo "  3. Click 'New site from Git'"
    echo "  4. Select your repository"
    echo "  5. Deploy"
    echo ""
    echo "Option 3: Test locally before deploying"
    echo "  npm run preview"
    echo "  Open: http://localhost:4173"
    echo ""
else
    echo "❌ Build failed! Check errors above."
    exit 1
fi
