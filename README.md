<img width="1920" height="957" alt="screencapture-localhost-3000-2026-08-08-14_05_18" src="https://github.com/user-attachments/assets/5deac09c-40d3-4336-a89b-0dbd8ed20f2f" />
# 📞 VoiceAssist AI - Telephony Customer Support Platform

> A full-stack, real-time AI customer support platform that handles phone calls via Twilio telephony, processes speech with Google Gemini AI, stores structured call sessions in MongoDB, and streams live conversation updates to a modern React Admin Dashboard.

![Architecture Diagram](https://img.shields.io/badge/Architecture-Full%20Stack%20AI%20Voice-6366f1)
![Node.js](https://img.shields.io/badge/Node.js-v18+-green)
![React](https://img.shields.io/badge/React-18-blue)
![Twilio](https://img.shields.io/badge/Telephony-Twilio%20Voice-red)
![Gemini AI](https://img.shields.io/badge/AI-Google%20Gemini-orange)
![MongoDB](https://img.shields.io/badge/Database-MongoDB%20Atlas-brightgreen)

---

## 📐 System Architecture

```
                               ┌────────────────────────────────┐
                               │  Customer Phone / Twilio (+91) │
                               └───────────────┬────────────────┘
                                               │ TwiML Voice Webhooks
                                               ▼
┌─────────────────────────┐  Socket.io Stream ┌────────────────────────────────┐
│ React 18 Admin Dashboard │ <─────────────────┤   Node.js + Express Backend    │
└─────────────────────────┘                   └───────┬────────────────┬───────┘
  ▲                                                   │                │
  │ Interactive Voice                                 │                │ AI Context & Speech
  │ Call Simulator                                    ▼                ▼
  └────────────────────────────────────────── ┌───────────────┐ ┌───────────────┐
                                              │ MongoDB Atlas │ │ Gemini 2.0 AI │
                                              └───────────────┘ └───────────────┘
```

---

## ✨ Key Features

1. **Twilio Telephony Webhook Integration**:
   - Handles incoming phone calls (`/api/telephony/incoming-call`).
   - Built-in Speech-to-Text via Twilio `<Gather input="speech">` with **Indian English (`en-IN`)** and **Hindi (`hi-IN`)** recognition.
   - High-quality Text-to-Speech voice output (`Polly.Aditi`).

2. **Google Gemini AI Agent**:
   - Multi-turn conversation context manager.
   - Speaks concise, polite, natural voice responses tailored for Indian business support (e.g. Reliable Solution).
   - Automatic post-call sentiment analysis (**Positive / Neutral / Negative**) and AI executive summaries.

3. **Real-time WebSockets Dashboard**:
   - Instant stream of live active call cards with animated audio waveform indicator.
   - Real-time speech-to-text transcript bubbles as customer and AI talk.
   - Analytics metrics (Total calls, active calls counter, avg duration, sentiment ratio).

4. **Zero-Friction Browser Call Simulator**:
   - Built-in browser microphone simulator using **Web Speech API (`en-IN`)** + **SpeechSynthesis TTS**.
   - Allows anyone (including interviewers) to test live interactive voice support calls directly inside the dashboard without phone charges or Twilio setup!

5. **Zero-Config Database**:
   - Seamlessly uses **MongoDB Atlas** or falls back to an **In-Memory MongoDB Server** automatically so the project runs immediately upon cloning!

---

## 🚀 Quick Start (Local Setup)

### Prerequisites
- Node.js (v18 or higher)
- NPM

### 1. Install Dependencies
Run the command below in the project root:
```bash
npm run install:all
```
*(Or install separately inside `server/` and `client/` directories)*

### 2. Configure Environment Variables (Optional)
Copy `.env.example` in `server/` directory:
```bash
cp server/.env.example server/.env
```
- **Gemini API**: Add `GEMINI_API_KEY` (Free tier from [Google AI Studio](https://aistudio.google.com)). *If omitted, intelligent fallback logic responds automatically.*
- **MongoDB**: Add `MONGODB_URI`. *If omitted, in-memory MongoDB starts automatically.*

### 3. Start Backend Server
```bash
cd server
npm start
```
*Backend runs on `http://localhost:5000`*

### 4. Start React Admin Dashboard
In a new terminal window:
```bash
cd client
npm run dev
```
*Dashboard opens at `http://localhost:3000`*

---

## 📞 Telephony Setup (Twilio + Ngrok)

To receive actual phone calls from any mobile phone (e.g. Indian +91 phone numbers):

1. **Expose Local Server via Ngrok**:
   ```bash
   ngrok http 5000
   ```
   *Copy your HTTPS forwarding URL (e.g., `https://xxxx.ngrok-free.app`)*

2. **Configure Twilio Voice Webhook**:
   - Go to [Twilio Console](https://console.twilio.com) -> Phone Numbers -> Active Numbers.
   - Under **Voice & Fax**, set **A CALL COMES IN** webhook URL:
     `https://xxxx.ngrok-free.app/api/telephony/incoming-call` (HTTP POST).
   - Save changes. Now call your Twilio number from your mobile phone!

---

## 🌐 Deployment Guide (Google Firebase & Render)

### Frontend Deployment (Google Firebase Hosting)
1. Install Firebase CLI:
   ```bash
   npm install -g firebase-tools
   ```
2. Login & Initialize Firebase:
   ```bash
   firebase login
   firebase init hosting
   ```
   *(Select existing or new project, public directory: `client/dist`)*
3. Build & Deploy:
   ```bash
   npm run build:client
   firebase deploy
   ```

### Backend Deployment (Render.com / Koyeb)
1. Push repository to GitHub.
2. Create a new **Web Service** on Render.com.
3. Set **Root Directory** to `server`.
4. Build Command: `npm install`
5. Start Command: `node index.js`
6. Add Environment Variable `GEMINI_API_KEY`.

---

## 🛠️ API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/telephony/incoming-call` | Twilio incoming call webhook |
| `POST` | `/api/telephony/process-speech` | Twilio SpeechResult webhook |
| `POST` | `/api/telephony/call-status` | Twilio call completed webhook |
| `GET` | `/api/calls` | Get call session history with filters & search |
| `GET` | `/api/calls/stats` | Dashboard analytics metrics |
| `POST` | `/api/simulator/start` | Start interactive browser voice call |
| `POST` | `/api/simulator/message` | Send speech to simulator AI agent |
| `POST` | `/api/simulator/end` | End browser simulated call & analyze sentiment |
| `GET` | `/api/config` | Get AI agent prompt configuration |
| `PUT` | `/api/config` | Update AI agent prompt & greeting settings |

---

## 📁 Repository Structure

```
├── server/
│   ├── config/          # Database configuration (MongoDB & In-Memory fallback)
│   ├── models/          # Mongoose Schemas (CallSession, SystemConfig)
│   ├── routes/          # Express Routers (telephony, calls, simulator)
│   ├── services/        # Gemini AI & Socket.io Services
│   └── index.js         # Express server & WebSockets entry point
├── client/
│   ├── src/
│   │   ├── components/  # React UI (Header, Metrics, LiveFeed, Simulator, History)
│   │   ├── services/    # Axios API & Socket.io client
│   │   ├── App.jsx      # Dashboard state & real-time listeners
│   │   └── index.css    # Modern glassmorphism CSS design system
│   └── vite.config.js   # Vite config with API proxy
├── firebase.json        # Google Firebase Hosting configuration
├── package.json         # Workspace orchestration scripts
└── README.md            # Technical Documentation & Submission Guide
```

---
*Created for AI Telephony Customer Support Technical Assignment.*
