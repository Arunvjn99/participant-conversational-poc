# Deployment Checklist

## ✅ Pre-Deployment Verification

### Build Status
- [x] Build successful (`npm run build`)
- [x] No TypeScript errors
- [x] No linter errors
- [x] All assets generated in `dist/` folder

### Features Implemented
- [x] Loan application agent with eligibility questions
- [x] Loan rule clarification
- [x] Numeric amount normalization
- [x] Purpose capture (neutral)
- [x] Repayment term validation
- [x] Review and confirmation
- [x] Cancel/exit flow
- [x] Financial advice refusal (standardized)
- [x] Unrelated question handling (flow-protection)
- [x] Gemini routing priority enforcement
- [x] State machine behavior (no skipping, no invalid advancement)

### Configuration Files
- [x] `netlify.toml` configured
- [x] `.nvmrc` specifies Node 18
- [x] `.gitignore` excludes sensitive files
- [x] Build command: `npm install && npm run build`
- [x] Publish directory: `dist`

## 🚀 Deployment Steps

### Step 1: Commit Changes
```bash
git add .
git commit -m "Enhanced loan application agent with guardrails and state machine improvements"
git push origin main
```

### Step 2: Deploy to Netlify

#### Option A: Via Netlify UI (Recommended)
1. Go to [app.netlify.com](https://app.netlify.com)
2. Select your site or "Add new site"
3. Connect to GitHub repository
4. Netlify will auto-detect settings from `netlify.toml`
5. Click "Deploy site"

#### Option B: Via Netlify CLI
```bash
npm install -g netlify-cli
netlify login
netlify deploy --prod
```

### Step 3: Set Environment Variables
In Netlify dashboard → Site settings → Environment variables:
```
VITE_GEMINI_API_KEY = your_gemini_api_key_here
VITE_GEMINI_MODEL = gemini-2.0-flash-exp
```

### Step 4: Verify Deployment
- [ ] Build completes successfully
- [ ] Site loads at `https://your-site.netlify.app`
- [ ] Voice Assistant works
- [ ] Loan application flow works
- [ ] Enrollment flow works
- [ ] Gemini fallback works (when no active flow)
- [ ] Financial advice refusal works
- [ ] Cancel/exit flow works

## 🧪 Post-Deployment Testing

### Test Loan Application Flow
1. Say: "I want to apply for a loan"
2. Test eligibility questions
3. Test rule clarification
4. Test amount entry: "$10,000", "5000", "10000$"
5. Test purpose capture
6. Test term validation: "5 years", "10 years" (should reject)
7. Test review and confirmation
8. Test cancel: "cancel", "exit"

### Test Guardrails
1. During loan flow, ask: "Should I take this loan?"
   - Should refuse with standardized message
   - Should NOT call Gemini
2. During loan flow, ask: "What is a 401(k)?"
   - Should show flow-protection message
   - Should NOT call Gemini
3. When no active flow, ask: "What is a 401(k)?"
   - Should use Gemini API
   - Should provide informational answer

### Test State Machine
1. Try invalid amount: "999" (below minimum)
   - Should reject, state should not advance
2. Try invalid term: "10 years" (above maximum)
   - Should reject, state should not advance
3. Try cancel during flow
   - Should reset to initial state cleanly

## 📋 Deployment Summary

**Build Status:** ✅ Successful
**Build Time:** ~1.5 seconds
**Output:** `dist/` directory
**Configuration:** `netlify.toml` ready
**Environment Variables:** Need to set in Netlify dashboard

## 🔗 Quick Links

- **Netlify Dashboard:** https://app.netlify.com
- **Deployment Guide:** `NETLIFY_DEPLOYMENT.md`
- **Quick Start:** `DEPLOY_QUICK_START.md`

---

**Ready to deploy!** 🚀
