# Shinobi

Simple Node.js website for learning:

- **Components**: typography, themes, interactive components
- **Blog**: markdown-based posts rendered safely
- **Security + observability**: basic hardening + security-event logging

## What’s included

- **Landing page**: `/` with buttons for **Visit Blog** and **Preview Components**
- **Components preview**: `/components`
- **Blog list**: `/blog`
- **Blog post**: `/blog/:slug` (slug validated; markdown sanitized)
- **Light/Dark mode**: toggle in the header, stored in a cookie

## Run locally

Install dependencies:

```bash
npm install
```

Start the server:

```bash
npm start
```

Then open `http://localhost:3000`.

## Environment variables

You can optionally set:

- **PORT**: default `3000`
- **NODE_ENV**: default `development`
- **LOG_LEVEL**: default `info`
- **TRUST_PROXY**: default `false`

Note: this repo ignores `.env` by default; create one if you want, but it’s not required.

## Content authoring

Add a new blog post:

- Create a file: `content/blog/my-post-slug.md`
- Visit: `/blog/my-post-slug`

## Logs (observability)

Logs are written to:

- `logs/app.log`
- `logs/security.log`

Security-related events currently logged:

- rate-limit blocks
- invalid blog slug attempts
- invalid theme changes
