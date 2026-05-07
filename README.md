# AI Mock Test Engine (MVP)

A web-based mock test application that generates practice questions using Google's Gemini AI. Users can configure test parameters, take timed exams, and review their results.

## Key Features

- AI-powered question generation via Gemini API
- Configurable test parameters (topic, number of questions)
- Timed examination interface
- Real-time results and performance review
- Clean, responsive UI

## Tech Stack

- **Frontend:** HTML, CSS, JavaScript (Vanilla)
- **Build Tool:** Vite
- **Backend:** Node.js, Express
- **AI:** Google Gemini API

## Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd MOCK_ENGINE
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Then edit `.env` and add your Gemini API key.

4. **Start the development server**
   ```bash
   npm run dev:all
   ```
   This runs both the Vite dev server and the Express backend concurrently.

## Notes

- A **Gemini API key** is required for AI question generation. Get one at: https://makersuite.google.com/app/apikey
- Questions are AI-generated and intended for **practice purposes only**. They should not be used as authoritative educational material.
