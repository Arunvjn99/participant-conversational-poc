#!/bin/bash

echo "🔍 Checking Deployment Status"
echo "=============================="
echo ""

# Check if Vercel project exists
if [ -f ".vercel/project.json" ]; then
    echo "✅ Vercel project found!"
    PROJECT_URL=$(cat .vercel/project.json | grep -o '"url":"[^"]*' | cut -d'"' -f4)
    if [ ! -z "$PROJECT_URL" ]; then
        echo "🌐 Project URL: https://$PROJECT_URL"
        echo ""
        echo "Testing if site is alive..."
        HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "https://$PROJECT_URL" || echo "000")
        if [ "$HTTP_CODE" = "200" ]; then
            echo "✅ Site is ALIVE! (HTTP $HTTP_CODE)"
            echo ""
            echo "Open in browser:"
            echo "https://$PROJECT_URL"
        else
            echo "⚠️  Site returned HTTP $HTTP_CODE"
            echo "   (This might mean it's still deploying or there's an issue)"
        fi
    fi
else
    echo "❌ No Vercel deployment found yet"
    echo ""
    echo "To deploy, run:"
    echo "  npx vercel --prod"
    echo ""
    echo "Or check Vercel dashboard:"
    echo "  https://vercel.com/dashboard"
fi

echo ""
echo "📊 Other ways to check:"
echo "  1. Vercel Dashboard: https://vercel.com/dashboard"
echo "  2. Run: npx vercel ls"
echo "  3. Check your email for deployment notification"
echo ""

