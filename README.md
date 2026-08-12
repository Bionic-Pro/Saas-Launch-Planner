# SaaS Launch Protocol

A high-stakes, tactical execution engine that takes a raw product idea and generates a rigid 7-day launch protocol. Built for founders who need actionable, channel-specific targeting without the fluff.

## The Problem
Launching a product often results in scattered efforts and "post and pray" mentalities. Founders spend too much time strategizing and too little time executing. This tool eliminates decision fatigue by providing a strictly formatted, day-by-day tactical breakdown tailored to the specific niche, pricing model, and target audience.

## How It Works

1. **Input Parameters**: Define your product, niche, target audience, pricing model, budget, and selected marketing channels.
2. **AI Generation**: The engine feeds these parameters into an advanced LLM utilizing a specialized "ride or die" Indie Hacker prompt architecture.
3. **Execution Plan**: Receive a strictly formatted 7-day launch protocol, complete with daily KPIs, specific channel actions, and content angles.
4. **Action Tracking**: Mark tasks as complete, track your progress, and export the plan (Clipboard or PDF) for your team.

## Features

- **Bring Your Own Key (BYOK)**: Supports Google Gemini, OpenAI, Anthropic, and OpenRouter. Keys are stored locally in your browser and sent directly to the provider.
- **Dynamic Pivoting**: Need to change the plan? Use the inline edit module to pivot the strategy on the fly.
- **Strict Formatting**: No generic SaaS advice. Every action is tied to a specific channel (e.g., Reddit, Twitter, Product Hunt).
- **Export & Share**: Easily copy the full plan to your clipboard or download it as a PDF.

## Tech Stack

- **Framework**: React 18 with Vite
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **AI Integration**: `@google/genai` (and direct fetch for OpenAI/Anthropic/OpenRouter)

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd <repository-directory>
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to the provided localhost URL (usually `http://localhost:3000`).

### Configuration

To use the application, you must provide an API key. 
1. Click the Key icon in the top right corner of the navigation bar.
2. Select your preferred provider (Gemini, OpenAI, Anthropic, or OpenRouter).
3. Enter your API key. This key is saved in your browser's local storage (`localStorage`) and is never sent to any server other than the AI provider's API.

## The Horizon (Future Vision)

- **Automated Execution**: Integrating with APIs to draft emails, schedule tweets, and monitor Reddit mentions directly from the dashboard.
- **Real-time KPI Tracking**: Hooking into analytics to track actual performance against the projected KPIs.
- **Multi-user Collaboration**: Allowing teams to assign specific actions to different members and track global progress.
