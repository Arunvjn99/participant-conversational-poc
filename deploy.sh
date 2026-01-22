#!/bin/bash

# Quick Deploy Script for RetureReady Portal
# This script helps you deploy to Vercel

echo "🚀 RetureReady Portal - Deployment Helper"
echo "=========================================="
echo ""

# Check if Vercel CLI is available
if ! command -v vercel &> /dev/null; then
    echo "📦 Installing Vercel CLI..."
    npm install -g vercel || npx vercel --version
fi

echo ""
echo "🔐 Step 1: Login to Vercel"
echo "   Run: npx vercel login"
echo ""
echo "📤 Step 2: Deploy to Vercel"
echo "   Run: npx vercel --prod"
echo ""
echo "Or use the web interface:"
echo "   1. Go to https://vercel.com"
echo "   2. Click 'New Project'"
echo "   3. Import your Git repository"
echo "   4. Click 'Deploy'"
echo ""

# Try to deploy if logged in
if npx vercel whoami &> /dev/null; then
    echo "✅ You're logged in! Deploying now..."
    npx vercel --prod
else
    echo "⚠️  Please login first with: npx vercel login"
fi

