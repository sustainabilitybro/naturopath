#!/bin/bash
# Naturopath OS - GitHub Push Script
# Run this script to push your project to GitHub

echo "🌿 Naturopath OS - GitHub Setup"
echo "================================"

# Navigate to project
cd "/Users/jessehenry/Desktop/MY APPS/Naturopath OS"

# Initialize git if needed
if [ ! -d ".git" ]; then
    echo "📦 Initializing Git repository..."
    git init
fi

# Add all files
echo "📁 Adding all files..."
git add .

# Commit
echo "💾 Creating commit..."
git commit -m "🌿 Naturopath OS: Complete natural health platform

Features:
- Symptom Checker with AI-powered remedy matching
- Health Dashboard with treatment/symptom tracking
- Protocol Generator for personalized treatment plans
- Condition Encyclopedia with evidence-graded remedies
- Comprehensive backend API with FastAPI
- Modern React frontend with glassmorphism UI"

echo ""
echo "✅ Local repository ready!"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📌 NEXT STEP: Create your GitHub repository"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "1. Open: https://github.com/new"
echo "2. Repository name: naturopath-os"
echo "3. Leave it EMPTY (don't add README)"
echo "4. Click 'Create repository'"
echo ""
echo "5. Then run this command (replace YOUR_USERNAME):"
echo ""
echo "   git remote add origin https://github.com/YOUR_USERNAME/naturopath-os.git"
echo "   git branch -M main"
echo "   git push -u origin main"
echo ""
echo "Or if you have GitHub CLI, just run:"
echo "   gh repo create naturopath-os --public --source=. --push"
echo ""
