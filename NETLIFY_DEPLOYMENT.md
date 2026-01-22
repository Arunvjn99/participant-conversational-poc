# Netlify Deployment Guide

Complete guide for deploying the Participant Portal to Netlify.

## 📋 Prerequisites

1. **Netlify Account** - Sign up at [netlify.com](https://www.netlify.com)
2. **GitHub Repository** - Your code should be in a GitHub repo
3. **Node.js 18+** - Required for build (Netlify will use this automatically)

## 🚀 Quick Deploy

### Option 1: Deploy via Netlify UI (Recommended)

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Prepare for Netlify deployment"
   git push origin main
   ```

2. **Connect to Netlify**
   - Go to [app.netlify.com](https://app.netlify.com)
   - Click "Add new site" → "Import an existing project"
   - Connect your GitHub repository
   - Select the repository

3. **Configure Build Settings**
   - **Build command**: `npm install && npm run build`
   - **Publish directory**: `dist`
   - **Base directory**: (leave empty)

4. **Set Environment Variables**
   - Go to Site settings → Environment variables
   - Add the following:
     ```
     VITE_GEMINI_API_KEY=your_gemini_api_key_here
     VITE_GEMINI_MODEL=gemini-2.0-flash-exp
     ```
   - ⚠️ **Important**: Never commit API keys to Git!

5. **Deploy**
   - Click "Deploy site"
   - Wait for build to complete
   - Your site will be live at `https://your-site-name.netlify.app`

### Option 2: Deploy via Netlify CLI

1. **Install Netlify CLI**
   ```bash
   npm install -g netlify-cli
   ```

2. **Login to Netlify**
   ```bash
   netlify login
   ```

3. **Initialize Site**
   ```bash
   netlify init
   ```
   - Follow prompts to link to existing site or create new one

4. **Set Environment Variables**
   ```bash
   netlify env:set VITE_GEMINI_API_KEY "your_gemini_api_key_here"
   netlify env:set VITE_GEMINI_MODEL "gemini-2.0-flash-exp"
   ```

5. **Deploy**
   ```bash
   netlify deploy --prod
   ```

## 🔧 Configuration Files

### `netlify.toml`

The project includes a `netlify.toml` file with:
- Build command: `npm install && npm run build`
- Publish directory: `dist`
- SPA routing: All routes redirect to `index.html`
- Security headers
- Cache optimization

### Environment Variables

Required environment variables (set in Netlify dashboard):

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_GEMINI_API_KEY` | Google Gemini API key | `AIzaSy...` |
| `VITE_GEMINI_MODEL` | Gemini model to use | `gemini-2.0-flash-exp` |

**How to set in Netlify:**
1. Go to Site settings → Environment variables
2. Click "Add variable"
3. Enter variable name and value
4. Click "Save"

## 📁 Project Structure

```
participant-portal/
├── netlify.toml          # Netlify configuration
├── package.json          # Dependencies and scripts
├── vite.config.ts        # Vite build configuration
├── index.html            # Entry point
├── dist/                 # Build output (generated)
└── components/           # React components
    └── VoiceAssistant.tsx # Main voice assistant
```

## 🏗️ Build Process

Netlify will automatically:
1. Install dependencies: `npm install`
2. Build the project: `npm run build`
3. Output to: `dist/` directory
4. Deploy the `dist/` folder

## 🔒 Security Checklist

- [x] `.env` files are in `.gitignore`
- [x] API keys are set as environment variables in Netlify
- [x] Security headers configured in `netlify.toml`
- [x] No sensitive data in code

## 🐛 Troubleshooting

### Build Fails

**Error: "Module not found"**
- Check that all dependencies are in `package.json`
- Run `npm install` locally to verify

**Error: "Environment variable not found"**
- Ensure `VITE_` prefix is used (required for Vite)
- Check environment variables in Netlify dashboard
- Redeploy after adding variables

**Error: "Build timeout"**
- Increase build timeout in Netlify settings
- Check for large dependencies

### Runtime Errors

**Error: "API key not found"**
- Verify `VITE_GEMINI_API_KEY` is set in Netlify
- Check variable name matches exactly (case-sensitive)
- Redeploy after setting variables

**Error: "404 on routes"**
- Verify `netlify.toml` has SPA redirect rule
- Check that `dist/index.html` exists after build

### Common Issues

**Assets not loading**
- Check that paths are relative (not absolute)
- Verify `base` in `vite.config.ts` is correct

**Voice features not working**
- Ensure HTTPS is enabled (required for Web Speech API)
- Check browser console for errors

## 📊 Post-Deployment

### Verify Deployment

1. **Check Build Logs**
   - Go to Deploys → Latest deploy → Build log
   - Look for errors or warnings

2. **Test Features**
   - Voice Assistant
   - Enrollment flow
   - Loan application flow
   - General questions (Gemini fallback)

3. **Monitor Performance**
   - Use Netlify Analytics (if enabled)
   - Check browser console for errors

### Custom Domain

1. Go to Site settings → Domain management
2. Click "Add custom domain"
3. Follow DNS configuration instructions
4. Wait for SSL certificate (automatic)

## 🔄 Continuous Deployment

Netlify automatically deploys when you push to:
- `main` branch → Production
- Other branches → Preview deployments

To disable auto-deploy:
- Site settings → Build & deploy → Stop auto publishing

## 📝 Environment Variables Reference

### Development (Local)

Create `.env` file:
```env
VITE_GEMINI_API_KEY=your_key_here
VITE_GEMINI_MODEL=gemini-2.0-flash-exp
```

### Production (Netlify)

Set in Netlify dashboard:
- Site settings → Environment variables
- Add each variable with `VITE_` prefix

## 🎯 Best Practices

1. **Never commit `.env` files**
   - Already in `.gitignore`
   - Use Netlify environment variables

2. **Use preview deployments**
   - Test changes before production
   - Each branch gets its own URL

3. **Monitor build times**
   - Optimize dependencies if builds are slow
   - Use build plugins if needed

4. **Set up notifications**
   - Get email alerts for failed builds
   - Configure in Site settings → Notifications

## 📚 Additional Resources

- [Netlify Documentation](https://docs.netlify.com/)
- [Vite Deployment Guide](https://vitejs.dev/guide/static-deploy.html#netlify)
- [Environment Variables](https://docs.netlify.com/environment-variables/overview/)

## ✅ Deployment Checklist

Before deploying:
- [ ] Code is pushed to GitHub
- [ ] `netlify.toml` is configured
- [ ] Environment variables are set in Netlify
- [ ] `.env` files are in `.gitignore`
- [ ] Build works locally (`npm run build`)
- [ ] All dependencies are in `package.json`

After deploying:
- [ ] Site loads correctly
- [ ] Voice Assistant works
- [ ] Enrollment flow works
- [ ] Loan application flow works
- [ ] Gemini API responses work
- [ ] No console errors
- [ ] HTTPS is enabled

---

**Ready to deploy!** 🚀

Your site will be live at: `https://your-site-name.netlify.app`
