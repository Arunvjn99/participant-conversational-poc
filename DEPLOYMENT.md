# Deployment Guide

This React + Vite application can be hosted on various platforms. Here are the recommended options:

## 🚀 Quick Deploy Options

### 1. **Vercel** (Recommended - Easiest)

**Steps:**
1. Push your code to GitHub/GitLab/Bitbucket
2. Go to [vercel.com](https://vercel.com) and sign up/login
3. Click "New Project" → Import your repository
4. Vercel auto-detects Vite - just click "Deploy"
5. Your app will be live in ~2 minutes!

**Configuration:**
- Build Command: `npm run build`
- Output Directory: `dist`
- Framework Preset: Vite

**Environment Variables:**
- Add `GEMINI_API_KEY` in Vercel dashboard → Settings → Environment Variables

**Benefits:**
- ✅ Free tier available
- ✅ Automatic HTTPS
- ✅ Custom domains
- ✅ Auto-deploy on git push
- ✅ Preview deployments for PRs

---

### 2. **Netlify**

**Steps:**
1. Push code to Git repository
2. Go to [netlify.com](https://netlify.com) and sign up
3. Click "Add new site" → "Import an existing project"
4. Connect your repository
5. Build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
6. Click "Deploy site"

**Create `netlify.toml` (optional):**
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

**Environment Variables:**
- Add in Netlify dashboard → Site settings → Environment variables

---

### 3. **GitHub Pages**

**Steps:**
1. Install gh-pages: `npm install --save-dev gh-pages`
2. Add to `package.json`:
```json
"scripts": {
  "predeploy": "npm run build",
  "deploy": "gh-pages -d dist"
}
```
3. Update `vite.config.ts`:
```typescript
export default defineConfig({
  base: '/your-repo-name/', // Replace with your repo name
  // ... rest of config
})
```
4. Run: `npm run deploy`
5. Enable GitHub Pages in repo settings → Pages → Source: `gh-pages` branch

---

### 4. **Cloudflare Pages**

**Steps:**
1. Push code to Git repository
2. Go to [Cloudflare Dashboard](https://dash.cloudflare.com) → Pages
3. Click "Create a project" → "Connect to Git"
4. Select repository
5. Build settings:
   - Framework preset: Vite
   - Build command: `npm run build`
   - Build output directory: `dist`
6. Click "Save and Deploy"

---

### 5. **AWS Amplify**

**Steps:**
1. Push code to Git repository
2. Go to [AWS Amplify Console](https://console.aws.amazon.com/amplify)
3. Click "New app" → "Host web app"
4. Connect repository
5. Build settings (auto-detected):
   - Build command: `npm run build`
   - Output directory: `dist`
6. Click "Save and deploy"

---

### 6. **Firebase Hosting**

**Steps:**
1. Install Firebase CLI: `npm install -g firebase-tools`
2. Login: `firebase login`
3. Initialize: `firebase init hosting`
4. Select your project, set `dist` as public directory
5. Build: `npm run build`
6. Deploy: `firebase deploy`

**Create `firebase.json`:**
```json
{
  "hosting": {
    "public": "dist",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  }
}
```

---

## 📋 Pre-Deployment Checklist

- [ ] Test production build locally: `npm run build && npm run preview`
- [ ] Set environment variables on hosting platform
- [ ] Update API endpoints if needed (currently using mock data)
- [ ] Check that all assets load correctly
- [ ] Test on mobile devices
- [ ] Verify routing works (SPA routing)

---

## 🔧 Build Commands

```bash
# Development
npm run dev

# Production build
npm run build

# Preview production build locally
npm run preview
```

---

## 🌐 Custom Domain Setup

Most platforms support custom domains:
- **Vercel**: Settings → Domains → Add domain
- **Netlify**: Domain settings → Add custom domain
- **Cloudflare Pages**: Custom domains → Add domain

---

## 🔐 Environment Variables

Set these on your hosting platform:
- `GEMINI_API_KEY` - For AI features (if using Gemini API)

---

## 📝 Notes

- The app uses **client-side routing** (React Router), so ensure your hosting platform supports SPA routing (all routes redirect to `index.html`)
- Currently using **Tailwind via CDN** - consider switching to build-time Tailwind for better performance
- Mock data is used - replace with real API calls before production

---

## 🆘 Troubleshooting

**404 on refresh:**
- Ensure SPA routing is configured (redirect all routes to `index.html`)

**Build fails:**
- Check Node version (should be 18+)
- Clear `node_modules` and reinstall: `rm -rf node_modules package-lock.json && npm install`

**Assets not loading:**
- Check `base` path in `vite.config.ts` matches your deployment path

