# Ronit Parmar — Portfolio

**Live:** [ronitdev-inky.vercel.app](https://ronitdev-inky.vercel.app)

Interactive AI/ML & full-stack developer portfolio built as a zero-build static web app (WebGL2 spiral/list/glass shaders, `FallingText` physics, `LogoLoop` marquee, `SwarmCursor` contact card, `AgentRelay` case-study architecture diagrams, and a 54-second procedural AI Video Reel synced with stereo AAC audio).

## Local Preview

```bash
python3 -m http.server 8000
```

*(For full SPA deep-link refreshes on `/about` and `/projects/<slug>` plus HTTP `206` audio seeking locally, use any server with SPA fallback and byte-range support — Vercel, Netlify, or Cloudflare Pages handle this automatically via the included config files.)*

## Deploy

No build step is needed — deploy this folder directly as a static site (Output Directory: `.`, Build Command: empty).

### Option 1: Vercel (Recommended)
1. Run `npx vercel` inside this directory (or import the GitHub repo at [vercel.com](https://vercel.com)).
2. Keep **Framework Preset** = `Other`, **Build Command** = empty, **Output Directory** = `.`.
3. `vercel.json` handles SPA rewrites (`/about`, `/projects/:slug`), `audio/mp4` + `Accept-Ranges` headers, and caching automatically.
4. For production: `npx vercel --prod`.

### Option 2: Netlify
1. Drag & drop this folder onto [app.netlify.com/drop](https://app.netlify.com/drop) (or connect the GitHub repo with Build Command empty and Publish directory `.`).
2. `netlify.toml` and `_redirects` configure SPA routing and media headers automatically.

### Option 3: Cloudflare Pages
1. Connect the GitHub repo (or run `npx wrangler pages deploy .`).
2. Set Build command empty and Build output directory to `.`.
3. `_redirects` handles SPA deep links automatically.
