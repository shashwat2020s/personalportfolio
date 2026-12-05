# Free deployment: Neon + Render + Vercel

| Part | Host | What it runs |
|---|---|---|
| Database | **Neon** (neon.tech) | PostgreSQL, free, never expires |
| Backend | **Render** (render.com) | Spring Boot API, built from `backend/Dockerfile` |
| Frontend | **Vercel** (vercel.com) | React site from `frontend/`, `vercel.json` makes `/admin` work |

Do the steps in this order, because each one needs the URL of the one before.

## 0. Put the code on GitHub

Create an **empty private repo** on github.com (no README), then in this folder:

```powershell
git add -A
git commit -m "Portfolio site"
git branch -M main
git remote add origin https://github.com/<your-user>/<repo>.git
git push -u origin main
```

`backend/local.properties` (your passwords) is git-ignored and is never pushed.

## 1. Database: Neon

1. Sign up at neon.tech → **Create project** (pick the region closest to you, e.g. AWS Singapore / Mumbai).
2. On the dashboard click **Connect**. You get a string like
   `postgresql://neondb_owner:AbC123@ep-cool-name-123456.ap-southeast-1.aws.neon.tech/neondb?sslmode=require`
3. Split it into the three values the backend needs:
   - `DB_URL` = `jdbc:postgresql://ep-cool-name-123456.ap-southeast-1.aws.neon.tech/neondb?sslmode=require`
     (put `jdbc:` in front and **remove** the `user:password@` part)
   - `DB_USERNAME` = `neondb_owner`
   - `DB_PASSWORD` = `AbC123`

Tables are created and filled with your resume content automatically the first time the backend starts.

## 2. Backend: Render

1. Sign up at render.com with GitHub → **New → Web Service** → pick your repo.
2. Settings:
   - **Root Directory**: `backend`
   - **Language / Runtime**: `Docker` (it finds `backend/Dockerfile`)
   - **Instance type**: `Free`
   - **Region**: same area as the Neon database
3. **Environment variables**:

   | Key | Value |
   |---|---|
   | `DB_URL` | from step 1 |
   | `DB_USERNAME` | from step 1 |
   | `DB_PASSWORD` | from step 1 |
   | `ADMIN_USERNAME` | your admin login name |
   | `ADMIN_PASSWORD` | a strong password |
   | `JWT_SECRET` | a random string of 40+ characters (see below) |
   | `CORS_ORIGINS` | `https://example.com` for now — fixed in step 4 |

   Random secret: `-join ((48..57)+(65..90)+(97..122) | Get-Random -Count 48 | % {[char]$_})` in PowerShell.

4. **Advanced → Health Check Path**: `/api/profile`
5. **Create Web Service**. The first build takes ~5 minutes. When it says *Live*, open
   `https://<your-service>.onrender.com/api/profile` — you should see your profile as JSON.

## 3. Frontend: Vercel

1. Sign up at vercel.com with GitHub → **Add New → Project** → import your repo.
2. **Root Directory**: `frontend` (Vercel detects Vite; build `npm run build`, output `dist`).
3. **Environment Variables**: `VITE_API_URL` = `https://<your-service>.onrender.com` (no trailing slash).
4. **Deploy**. You get a URL like `https://your-portfolio.vercel.app`.

## 4. Connect them

Back in Render → your service → **Environment** → set
`CORS_ORIGINS` = `https://your-portfolio.vercel.app` (add more separated by commas, e.g. a custom domain) → save. Render redeploys.

Now open your Vercel URL: the site loads, and `/admin` logs in with `ADMIN_USERNAME` / `ADMIN_PASSWORD`.

## Good to know

- **Sleep on the free plan**: Render stops the backend after 15 minutes with no visitors; the next visit waits
  ~30–60 s while it starts. To keep it awake, create a free monitor at uptimerobot.com that requests
  `https://<your-service>.onrender.com/api/profile` every 5 minutes (one always-on service fits in Render's 750 free hours a month).
- **Updating the site**: `git add -A`, `git commit -m "..."`, `git push` — Render and Vercel redeploy automatically.
  Content changes (sections, photo, resume) are done in `/admin` and need no redeploy.
- **Custom domain** (optional, ~$10/year): add it in Vercel → Settings → Domains, then add it to `CORS_ORIGINS`.
- **Neon free limits**: 0.5 GB storage — plenty for a portfolio, including the resume PDF and photo.
