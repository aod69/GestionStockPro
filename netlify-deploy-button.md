# Deploy to Netlify

## One-Click Deploy

If this project is hosted on GitHub, you can use the Deploy to Netlify button:

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start)

## What Happens When You Click?

1. Netlify will fork the repository to your GitHub account (if needed)
2. It will create a new site in your Netlify account
3. It will prompt you to enter environment variables
4. It will automatically deploy your site

## Required Environment Variables

When prompted, enter these values:

- `VITE_SUPABASE_URL` - Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Your Supabase anonymous key

Get these from: [Supabase Dashboard](https://app.supabase.com) → Your Project → Settings → API

## Alternative: Manual Deploy

See [README.netlify.md](./README.netlify.md) for step-by-step instructions.
