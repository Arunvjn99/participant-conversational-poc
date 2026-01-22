#!/bin/bash

echo "🚀 Push to GitHub"
echo "================="
echo ""

# Check if remote exists
if git remote get-url origin &> /dev/null; then
    REMOTE_URL=$(git remote get-url origin)
    echo "✅ Remote repository found:"
    echo "   $REMOTE_URL"
    echo ""
    echo "📤 Pushing to GitHub..."
    git push -u origin main
    
    if [ $? -eq 0 ]; then
        echo ""
        echo "✅ Success! Your code is now on GitHub!"
        echo "   View it at: $REMOTE_URL"
    else
        echo ""
        echo "❌ Push failed. Check the error above."
    fi
else
    echo "❌ No remote repository configured"
    echo ""
    echo "To add your GitHub repository, run:"
    echo ""
    echo "   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git"
    echo "   git push -u origin main"
    echo ""
    echo "Or create a new repo at: https://github.com/new"
    echo ""
    read -p "Do you have a GitHub repository URL? (y/n) " -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        read -p "Enter your GitHub repository URL: " REPO_URL
        if [ ! -z "$REPO_URL" ]; then
            echo ""
            echo "Adding remote repository..."
            git remote add origin "$REPO_URL"
            echo "Pushing to GitHub..."
            git push -u origin main
        fi
    fi
fi

