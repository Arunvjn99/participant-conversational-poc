#!/bin/bash

echo "🚀 Push to GitHub Repository"
echo "=============================="
echo ""

# Check if remote exists
if git remote get-url origin &> /dev/null; then
    REMOTE_URL=$(git remote get-url origin)
    echo "✅ Remote repository found:"
    echo "   $REMOTE_URL"
    echo ""
    echo "📤 Pushing to repository..."
    git push -u origin main
    echo ""
    echo "✅ Done! Your code is now on GitHub!"
    echo "   View it at: $REMOTE_URL"
else
    echo "❌ No remote repository configured"
    echo ""
    echo "📋 To add your GitHub repository, run:"
    echo ""
    echo "   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git"
    echo "   git push -u origin main"
    echo ""
    echo "Or create a new repo at: https://github.com/new"
    echo ""
    echo "After creating the repo, GitHub will show you the commands to run."
fi

