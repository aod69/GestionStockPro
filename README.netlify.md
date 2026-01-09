# Quick Netlify Deployment Guide

## 🚀 Deploy to Netlify in 3 Steps

### Step 1: Connect Your Repository
1. Go to [Netlify](https://app.netlify.com)
2. Click **"Add new site"** → **"Import an existing project"**
3. Connect your Git repository

### Step 2: Set Environment Variables
In Netlify dashboard, go to **Site settings** → **Environment variables** and add:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Get these from [Supabase Dashboard](https://app.supabase.com) → Your Project → Settings → API

### Step 3: Deploy
Click **"Deploy site"** - Done! ✅

---

## 📋 What's Already Configured

✅ Build settings (`netlify.toml`)
✅ SPA redirects (`_redirects`)
✅ Security headers
✅ Cache optimization
✅ Node.js 18 (`.nvmrc`)

## 📖 Full Documentation

See [NETLIFY_DEPLOYMENT.md](./NETLIFY_DEPLOYMENT.md) for detailed instructions.

## ⚡ Deploy via CLI

```bash
npm install -g netlify-cli
netlify login
netlify init
netlify env:set VITE_SUPABASE_URL "your-url"
netlify env:set VITE_SUPABASE_ANON_KEY "your-key"
netlify deploy --prod
```

## 🆘 Troubleshooting

**Build fails?** Check that `npm run build` works locally first.

**Variables not working?** Make sure they start with `VITE_` and redeploy after adding them.

**404 errors?** The `_redirects` file should be automatically copied to `dist/` during build.

---

**Need help?** Check [NETLIFY_DEPLOYMENT.md](./NETLIFY_DEPLOYMENT.md) for complete documentation.
