---
title: "A tiny workflow for AI agent coding"
date: "2025-12-31"
description: "A pragmatic loop for shipping changes safely with an AI assistant."
---

When you’re learning with an AI agent, the most important thing is **repeatable verification**.

## The loop

1. **Clarify the goal**: “What should be true when I’m done?”
2. **Make the smallest change**: fewer moving parts, fewer surprises.
3. **Validate inputs / sanitize outputs**: assume everything is hostile until proven otherwise.
4. **Log security events**: rate limits, invalid params, unexpected errors.
5. **Verify**: run the app, click through flows, and read the logs.

## What Shinobi already does

- Adds basic security headers (Helmet)
- Rate limits requests and logs rate-limit blocks to `logs/security.log`
- Validates blog slugs and theme changes (and logs invalid attempts)

## A small next step

Add tags to the blog and build a `/blog?tag=...` filter with input validation.


