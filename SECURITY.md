# Security Policy

## Supported Versions

Currently, only the latest version of the SaaS Launch Planner template is supported with security updates.

## API Key Security & BYOK Architecture

This project uses a "Bring Your Own Key" (BYOK) architecture. 

**Privacy Guarantees:**
- Keys are saved locally in the user's browser using `localStorage` (or `sessionStorage` if "Remember on device" is unchecked).
- Keys are **never** persisted to a database, analytics platform, trace log, or remote server.
- Keys are transmitted via an encrypted HTTPS connection to a stateless serverless Vercel function.
- The serverless proxy utilizes `Cache-Control: no-store` and never logs the key or request headers.

## Reporting a Vulnerability

If you discover a security vulnerability within this project, please do not open a public issue. 

Instead, please send an email to the repository owner or use GitHub's private vulnerability reporting feature if enabled on the repository. We will review all reports and respond as quickly as possible.
