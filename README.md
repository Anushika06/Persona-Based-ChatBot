# Persona-Based AI Chatbot 🤖

A premium, full-stack AI chatbot featuring three Scaler/InterviewBit personalities designed to give highly tailored, context-aware responses.

![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![NodeJS](https://img.shields.io/badge/node.js-6DA55F?style=for-the-badge&logo=node.js&logoColor=white)
![Express.js](https://img.shields.io/badge/express.js-%23404d59.svg?style=for-the-badge&logo=express&logoColor=%2361DAFB)
![Gemini](https://img.shields.io/badge/Google%20Gemini-8E75B2?style=for-the-badge&logo=googlebard&logoColor=white)

### The Personas
1. **Anshuman Singh** (Co-Founder, Scaler) — Focuses on Systems Thinking, Scalability, and optimal solutions.
2. **Abhimanyu Saxena** (Co-Founder, Scaler) — Focuses on Product mindset, execution, and impact-driven engineering.
3. **Kshitij Mishra** (Head of Instructors, Scaler) — Focuses on fundamental clarity, DSA, and "why" behind the code.

---

## 🛠 Tech Stack
- **Frontend**: React (Vite) + Vanilla CSS
- **Backend**: Node.js + Express
- **LLM Engine**: Google Gemini API (`@google/genai` SDK using `gemini-1.5-flash`)

---

## ✨ Features
- **Strict Persona Adherence**: Prompts are deeply engineered so the AI responds strictly in the first person as the assigned founder/instructor, eliminating standard "AI-isms" and filler text.
- **Hidden Chain of Thought Reasoning**: The AI is instructed to perform deep multi-step reasoning before generating an answer. This reasoning is parsed and stripped by the backend, delivering only the polished, final response to the user for a seamless experience.
- **Persistent Conversational Memory**: Chat history is maintained independently for each persona. You can switch between Anshuman, Abhimanyu, and Kshitij seamlessly without losing your context.
- **Premium Aesthetics**: Glassmorphism UI, real avatar integration, sleek animations, dynamic placeholders, and a dark mode theme powered by Google Fonts (Inter/Outfit).

---

## 🚀 Setup Instructions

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
   - Create a new file named `.env` in the `server` folder.
   - Add your Gemini API key: 
     ```env
     GEMINI_API_KEY=your_key_here
     PORT=3001
     ```
   *(Note: Ensure your Google Cloud Project has the Gemini API enabled and is not suspended).*
4. Start the backend server:
   ```bash
   npm run dev
   ```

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
4. Open the provided `localhost` link in your browser to interact with the chatbot!

---

## 🏗 Architecture
- **Stateless-like Routing**: The backend `index.js` manages memory and makes API calls using the official `@google/genai` library.
- **Response Parsing**: The backend intelligently intercepts the raw LLM output, splits the hidden reasoning blocks from the actual conversational text using custom delimiters, and serves clean JSON to the frontend.
- **CSS Strategy**: Pure Vanilla CSS relying heavily on CSS Variables (`var()`) for easy theming, pseudo-classes for micro-interactions, and flexbox for responsive layout.

---

## 🌐 Deployment Link
[Live Demo](https://persona-based-chat-5h0ybfaxg-anushikas-projects-e657cf47.vercel.app/)
