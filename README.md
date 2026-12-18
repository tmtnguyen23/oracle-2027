# 🔮 The 2027 Oracle

A whimsical, dependency-free fortune-telling web app. Static HTML/CSS/JS —
no backend, no build step, no API keys, no tracking. Hosted free on GitHub Pages.

## Deploy to GitHub Pages (free)

1. **Create a repo** on GitHub, e.g. `fortune-2027`.
2. **Upload these files** to the repo root (`index.html`, `styles.css`, `app.js`, `README.md`).
3. Go to **Settings → Pages**.
4. Under **Build and deployment**, set:
   - Source: **Deploy from a branch**
   - Branch: **main** / folder: **/(root)**
5. Click **Save**. Your site appears at `https://<your-username>.github.io/fortune-2027/`
   within a minute or two.

### Alternative: GitHub CLI
```bash
git init
git add .
git commit -m "Add the 2027 Oracle"
git branch -M main
git remote add origin https://github.com/<you>/fortune-2027.git
git push -u origin main
gh api -X POST repos/<you>/fortune-2027/pages -f "source[branch]=main" -f "source[path]=/"