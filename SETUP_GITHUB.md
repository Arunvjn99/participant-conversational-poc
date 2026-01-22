# 🔗 Setup GitHub Repository

## Step 1: Create GitHub Repository

1. **I opened GitHub for you** - if it didn't open, go to: https://github.com/new

2. **Fill in the form:**
   - **Repository name**: `retureready-portal` (or any name you like)
   - **Description**: "RetureReady Premium Participant Portal"
   - **Visibility**: Choose Public or Private
   - **DO NOT** check "Initialize with README" (we already have code)
   - **DO NOT** add .gitignore or license (we already have them)

3. **Click "Create repository"**

4. **GitHub will show you commands** - but use these instead:

---

## Step 2: Connect Your Local Code to GitHub

After creating the repo, GitHub will give you a URL like:
```
https://github.com/YOUR_USERNAME/retureready-portal.git
```

**Run these commands** (replace `YOUR_USERNAME` and `REPO_NAME`):

```bash
cd "/Users/arunvijayan.s/Applications/Chrome Apps.localized/retureready---premium-participant-portal"

# Add the remote (use YOUR actual GitHub URL)
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git

# Push your code
git branch -M main
git push -u origin main
```

---

## Step 3: Your Repository URL

After pushing, your repository URL will be:
```
https://github.com/YOUR_USERNAME/REPO_NAME
```

**Example:**
- `https://github.com/arunvijayan/retureready-portal`
- `https://github.com/yourusername/retureready-portal`

---

## Quick Copy-Paste Commands

**After creating the repo on GitHub, copy the URL and run:**

```bash
# Replace this URL with YOUR GitHub repo URL
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git branch -M main
git push -u origin main
```

---

## Then Deploy to Vercel

1. Go to: https://vercel.com/new
2. Click "Import Git Repository"
3. Select your GitHub repo
4. Click "Deploy"
5. Get your live link! 🚀

---

## Need Help?

- **GitHub Docs**: https://docs.github.com/en/get-started
- **Create Repo**: https://github.com/new
- **Your Repos**: https://github.com/YOUR_USERNAME?tab=repositories

