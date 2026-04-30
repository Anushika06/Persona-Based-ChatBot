# Persona-Based AI Chatbot 🤖

A premium, full-stack AI chatbot featuring three Scaler/InterviewBit personalities:
- **Anshuman Singh** (Competitive Programming, Systems Thinking)
- **Abhimanyu Saxena** (Entrepreneurship, Product Mindset)
- **Kshitij Mishra** (LLD/DSA, Teaching, Fundamentals)

## Tech Stack
- **Frontend**: React (Vite) + Vanilla CSS (Glassmorphism UI)
- **Backend**: Node.js + Express
- **LLM**: Google Gemini API (`@google/genai` SDK)

## Setup Instructions

### 1. Backend Setup
1. Navigate to the server directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up your environment variable:
   - Copy `.env.example` to a new file named `.env`
   - Add your Gemini API key: `GEMINI_API_KEY=your_key_here`
4. Start the server:
   ```bash
   npm run dev
   ```
   *(Server runs on http://localhost:3001)*

### 2. Frontend Setup
1. Open a new terminal and navigate to the client directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite dev server:
   ```bash
   npm run dev
   ```
4. Open the provided localhost link in your browser to interact with the chatbot!

## Features
- **Chain of Thought Reasoning**: The AI is instructed to output its reasoning process inside `<THINK>` blocks before answering, which the frontend parses and displays as a sleek, expandable "View AI Reasoning" accordion.
- **Premium Aesthetics**: Glassmorphism, smooth animations, dark mode theme, and Google Fonts (Inter/Outfit).
- **Session Management**: Chat history is maintained per-persona and completely cleared when switching personas.
- **Robust Error Handling**: Handles API failures gracefully and prevents corrupting the local chat history.

## Deployment Link
*Placeholder for live deployment link (e.g., Vercel / Render)*
