# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Shinobi is a simple Node.js website for learning AI agents and coding workflows. It's an Express-based application with a focus on security, observability, and markdown-based content management.

**Core features:**
- Landing page with navigation to blog and components preview
- Markdown-based blog system with frontmatter support
- Components preview page for UI elements
- Light/dark theme toggle with cookie-based persistence
- Security hardening (Helmet, rate limiting, input validation)
- Structured logging with Winston (app.log + security.log)

## Project Structure

<!-- Last verified: 2025-12-31 -->

```
Learning_Claude/
├── .claude/
│   └── settings.local.json
├── .gitignore
├── CLAUDE.md
├── README.md
├── package.json
├── package-lock.json
├── Learning_Claude.code-workspace
├── content/
│   └── blog/
│       ├── ai-agents-workflow.md
│       └── welcome-to-shinobi.md
├── logs/
│   ├── app.log
│   └── security.log
├── public/
│   └── assets/
│       ├── styles.css
│       └── theme.js
├── src/
│   ├── config/
│   │   ├── env.js
│   │   └── logger.js
│   ├── lib/
│   │   └── content.js
│   ├── middleware/
│   │   ├── requestContext.js
│   │   ├── security.js
│   │   └── theme.js
│   ├── routes/
│   │   ├── blog.js
│   │   └── index.js
│   └── server.js
└── views/
    ├── pages/
    │   ├── blog/
    │   │   ├── index.ejs
    │   │   └── post.ejs
    │   ├── 404.ejs
    │   ├── about.ejs
    │   ├── components.ejs
    │   ├── error.ejs
    │   └── home.ejs
    └── partials/
        ├── foot.ejs
        ├── footer.ejs
        ├── head.ejs
        └── header.ejs
```

## Development Commands

```bash
# Install dependencies
npm install

# Start server (production mode)
npm start

# Start server with auto-reload (development)
npm dev
```

Server runs at `http://localhost:3000` by default (configurable via PORT env var).

## Application Architecture

### Entry Point & Middleware Chain

The application is bootstrapped in `src/server.js` with this middleware pipeline:

1. **requestContext** - Attaches unique request ID and per-request logger
2. **morgan** - HTTP access logging
3. **securityHeaders** - Helmet-based CSP and security headers
4. **basicRateLimit** - 120 requests/minute with security logging
5. **themeLocals** - Reads theme cookie, sets `res.locals.theme`

### Routing Structure

- `/` and `/components` → `src/routes/index.js`
- `/blog` and `/blog/:slug` → `src/routes/blog.js`
- `/theme` (POST) → `src/middleware/theme.js` (themeChangeHandler)
- `/health` → Health check endpoint in server.js

### Content Management

**Location:** `src/lib/content.js`

Blog posts are markdown files in `content/blog/`. Each post:
- Filename becomes the slug (e.g., `welcome-to-shinobi.md` → `/blog/welcome-to-shinobi`)
- Supports gray-matter frontmatter (title, description, date)
- Rendered via `marked`, sanitized via `sanitize-html`
- Sorted by date (newest first) or title if no date

**Adding a blog post:**
1. Create `content/blog/my-new-post.md`
2. Add frontmatter (title, description, date)
3. Visit `/blog/my-new-post`

### Security Model

**Input validation:**
- Blog slugs: `/^[a-z0-9-]+$/` via express-validator
- Theme changes: `isIn(['light', 'dark'])`
- Body/JSON payloads: 25kb limit

**Content Security Policy:**
- script-src: `'self'` only
- style-src: `'self'` only
- img-src: `'self'` + `data:`

**Security logging:** All validation failures and rate limit blocks are logged to `logs/security.log` with request context (requestId, IP, attempted values).

### Logging

**Logger instances (src/config/logger.js):**
- `buildLogger()` - JSON structured logs → `logs/app.log` + `logs/security.log`
- `buildConsoleLogger()` - Colorized output for development

**Request-scoped logging:**
- Each request gets `req.log` (child logger with requestId)
- Use for contextual logging: `req.log.info('event_name', { ...data })`

**Security events logged:**
- `security.rate_limit.blocked`
- `security.invalid_blog_slug`
- `security.invalid_theme_change`

### Theme System

**Cookie:** `shinobi_theme` (httpOnly, sameSite: lax)

**Flow:**
1. Client-side JS (`public/assets/theme.js`) POSTs to `/theme`
2. Server validates, sets cookie, responds with JSON
3. On next request, `themeLocals` middleware reads cookie → `res.locals.theme`
4. Views use `theme` variable to set `data-theme` attribute

### Views & EJS Templates

**Structure:**
- `views/pages/` - Full page templates (home, blog/index, blog/post, components, 404, error)
- `views/partials/` - Reusable fragments (head, header, footer, foot)

**Key locals available:**
- `theme` - 'light' or 'dark'
- `pageTitle` - Page-specific title
- `metaDescription` - Meta description
- `posts` - Array of blog posts (on /blog)
- `post` - Single blog post object (on /blog/:slug)

## Environment Variables

All configured in `src/config/env.js`:

- `PORT` - Server port (default: 3000)
- `NODE_ENV` - Environment mode (default: development)
- `LOG_LEVEL` - Winston log level (default: info)
- `TRUST_PROXY` - Enable trust proxy (default: false)

Boolean env vars accept: 1/true/yes/y/on or 0/false/no/n/off

## Code Patterns

**Router factory pattern:**
Routers are exported as factory functions that accept dependencies (logger):

```javascript
function blogRouter({ logger }) {
  const router = express.Router();
  // ... routes
  return router;
}
```

**Middleware factory pattern:**
Middleware is created via factory functions for dependency injection:

```javascript
function basicRateLimit({ logger }) {
  return rateLimit({
    // ... config
    handler: (req, res, next, options) => {
      logger.info('security.rate_limit.blocked', { ... });
    }
  });
}
```

**Error handling:**
- Validation errors → 400 responses with error page
- Not found → 404 page
- Unhandled errors → Logged + 500 error page (see server.js error middleware)

## Development Guidelines

**Navigation:**
- When creating new page components, always add a link to that page in the header (views/partials/header.ejs)
