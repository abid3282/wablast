# WA Blast — AI WhatsApp Message Generator

Anyone can open this app and use it — no API key needed on their end.
Uses Groq (free tier) for AI — completely free, no billing ever.

---

## Deploy to Vercel (5 minutes, free)

### Step 1 — Upload to GitHub
1. Go to github.com → sign in → New repository
2. Name it `wablast` → Create repository
3. Upload all files from this folder

### Step 2 — Deploy on Vercel
1. Go to vercel.com → sign in with GitHub
2. Add New → Project → select wablast → Import → Deploy

### Step 3 — Add your Groq API key (secret, users never see this)
1. Vercel project → Settings → Environment Variables
2. Add:
   - Name:  GROQ_API_KEY
   - Value: your key from console.groq.com  (starts with gsk_...)
3. Save → Deployments → Redeploy

### Step 4 — Share your link!
e.g. https://wablast.vercel.app

---

## Get a free Groq API key
1. Go to console.groq.com
2. Sign in with Google
3. API Keys → Create API Key
4. Copy it — completely free, no credit card ever needed

---

## Project structure
wablast/
├── api/generate.js      ← Serverless function (keeps API key secret)
├── public/index.html    ← Frontend app
├── vercel.json          ← Routing config
└── package.json
