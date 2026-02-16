# Deploying QuizMaster

Partykit is configured to serve both the real-time server and the built frontend from **one URL** (e.g. `https://quizmaster.santistebanc.partykit.dev`).

## One-command deploy

1. **Set your PartyKit host once** (so the built app knows where to connect):

   ```bash
   cp .env.production.example .env.production
   ```

   Edit `.env.production` and set `VITE_PARTYKIT_HOST` to your URL, e.g. `quizmaster.santistebanc.partykit.dev`.

2. **Build and deploy:**

   ```bash
   npm run deploy
   ```

   This builds the frontend (using `VITE_PARTYKIT_HOST` from `.env.production`) and deploys the server + `dist/` to PartyKit.

   - **First time:** A browser window opens to log in with GitHub. After authorizing, the app deploys.
   - Your app will be at: **`https://quizmaster.<your-github-username>.partykit.dev`** (provisioning can take up to ~2 minutes).

---

## Optional: Deploy frontend elsewhere

If you prefer to host the frontend on Vercel, Netlify, or Cloudflare Pages, leave `partykit.json` without the `serve` block (or remove it), deploy only the PartyKit server with `npm run deploy:partykit`, then build with `VITE_PARTYKIT_HOST=quizmaster.<username>.partykit.dev` and deploy the `dist/` folder to your static host.
