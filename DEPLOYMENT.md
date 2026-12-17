# Deployment Guide: CineMart Web Application

This guide outlines how to deploy the **CineMart** TV show and movie tracker to any web hosting platform in under 2 minutes.

Because the app is a pure, client-side static web application with **zero server dependencies** and uses free public APIs (**TVMaze** + **Cinemeta**), it can be deployed on any static host for **100% free**.

---

## 1. Deploy on Vercel (Recommended · 1-Click)

Vercel provides optimal edge caching, automatic SSL, and instant preview deployments.

### Option A: Via GitHub / GitLab / Bitbucket
1. Push your code to a GitHub repository.
2. Go to [vercel.com/new](https://vercel.com/new).
3. Import your repository.
4. Framework Preset: **Vite** (auto-detected).
5. Build Command: `npm run build`
6. Output Directory: `dist`
7. Click **Deploy**.

> **Note**: `vercel.json` is already included in the repository root with single-page application (SPA) routing rewrites and immutable caching rules.

### Option B: Via Vercel CLI
```bash
npm install -g vercel
vercel
```

---

## 2. Deploy on Netlify

1. Push your repository to GitHub.
2. Log in to [app.netlify.com](https://app.netlify.com/) and click **Add new site** > **Import an existing project**.
3. Select your repository.
4. Settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
5. Click **Deploy site**.

> **Note**: `public/_redirects` and `public/_headers` are already included to handle SPA routing (`/* /index.html 200`) and security headers.

---

## 3. Deploy on Cloudflare Pages

1. In the Cloudflare Dashboard, navigate to **Workers & Pages** > **Create application** > **Pages** > **Connect to Git**.
2. Select your repository.
3. Build configuration:
   - Framework preset: **Vite**
   - Build command: `npm run build`
   - Build output directory: `dist`
4. Click **Save and Deploy**.

---

## 4. Deploy on GitHub Pages

An automated GitHub Actions workflow is pre-configured in `.github/workflows/deploy.yml`.

1. Push your code to GitHub on the `main` or `master` branch.
2. In your GitHub repository settings:
   - Go to **Settings** > **Pages**.
   - Under **Build and deployment** > **Source**, select **GitHub Actions**.
3. Any push to `main` will automatically trigger the workflow, build the Vite app, and publish it to `https://<username>.github.io/<repo-name>/`.

---

## 5. Deploy with Docker (Render, Railway, Fly.io, DigitalOcean, VPS)

A multi-stage `Dockerfile` and optimized `nginx.conf` with gzip and security headers are included.

### Build and Run Locally:
```bash
# Build the Docker image
docker build -t cinemart-web .

# Run container on port 8080
docker run -d -p 8080:80 --name cinemart cinemart-web
```
Open `http://localhost:8080` in your browser.

### Deploy to Render / Railway / Fly.io:
- Simply connect your repository and select **Docker** as the runtime environment.

---

## 6. Build and Test Locally

To test the production build on your local machine:

```bash
# Compile and build production bundle
npm run build

# Start production preview server
npm run preview
```
