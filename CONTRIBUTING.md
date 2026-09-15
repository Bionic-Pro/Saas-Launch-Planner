# Contributing to SaaS Launch Planner

Thank you for your interest in contributing! This project is designed as an open-source template for AI-assisted launch planning.

## How to Contribute

1. **Fork the Repository**: Start by forking the repo and cloning it locally.
2. **Install Dependencies**: Run `npm install` to install necessary packages.
3. **Run Locally**: Run `vercel dev` (if testing the proxy endpoints) or `npm run dev` (for UI only).
4. **Make Changes**: Implement your feature or bug fix.
5. **Test**: Ensure you haven't broken the `PlanDisplay` rendering schemas or the proxy validation logic. Run `npm test` to run the test suite.
6. **Submit a PR**: Open a pull request against the `main` branch with a clear description of your changes.

## Architectural Guidelines

- **Zero Persistence**: Do not introduce databases, cookies, or tracking analytics that log user API keys.
- **Client-Side/Stateless Preference**: Keep all heavy lifting client-side where possible. The `/api/` Vercel functions exist *only* to circumvent browser CORS restrictions for OpenAI, Claude, and OpenRouter.
- **UI Consistency**: Maintain the neon "ride or die" hacker aesthetic. Use Tailwind CSS for all styling.

Thank you for helping improve SaaS Launch Planner!
