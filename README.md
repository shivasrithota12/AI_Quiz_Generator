# AI Quiz Generator

Transform PowerPoint presentations into interactive AI-powered quizzes.

## Overview

AI Quiz Generator is a full-stack web application that accepts PowerPoint (.ppt/.pptx) files, extracts slide content, and automatically generates interactive multiple-choice quizzes using AI (Anthropic Claude or OpenAI).

## Features

- **Upload PPT Files**: Drag-and-drop support for .ppt and .pptx files (up to 50MB)
- **AI Question Generation**: Uses Claude or OpenAI to generate high-quality multiple-choice questions
- **Customizable Quizzes**: Configure question count (5-30) and difficulty (Simple, Medium, Complex)
- **Interactive Quiz Interface**: One question per screen with progress tracking
- **Detailed Results**: Score, percentage, pass/fail status, and per-question review with explanations
- **Modern UI**: Glassmorphism design, gradients, animations, fully responsive
- **Dark Mode**: Beautiful dark theme by default

## Tech Stack

### Frontend
- React 18 + Vite
- Tailwind CSS
- React Router v6
- Framer Motion (animations)
- React Hot Toast (notifications)
- Axios (HTTP client)

### Backend
- Node.js + Express.js
- Multer (file uploads)
- Mammoth (PPTX parsing)
- Axios (AI API calls)

### AI Providers
- Anthropic Claude (primary)
- OpenAI (fallback)

## Project Structure

```
ai-quiz-generator/
├── client/                    # React frontend
│   ├── src/
│   │   ├── components/        # Reusable components (Navbar)
│   │   ├── pages/             # Page components
│   │   │   ├── Landing.jsx    # SaaS landing page
│   │   │   ├── Upload.jsx     # File upload page
│   │   │   ├── Configure.jsx  # Quiz configuration
│   │   │   ├── Quiz.jsx       # Interactive quiz
│   │   │   └── Results.jsx    # Results & review
│   │   ├── context/           # React Context (state management)
│   │   ├── services/          # API service layer
│   │   ├── App.jsx            # Root component with routing
│   │   ├── main.jsx           # Entry point
│   │   └── index.css          # Tailwind + custom styles
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
├── server/                    # Express backend
│   ├── controllers/           # Route handlers
│   ├── routes/                # API route definitions
│   ├── middleware/            # Multer upload config
│   ├── services/              # AI service (Claude/OpenAI)
│   ├── utils/                 # PPT parser utility
│   ├── uploads/               # Uploaded files (gitignored)
│   ├── server.js              # Express app entry
│   └── package.json
├── .env.example               # Environment variables template
├── .gitignore
├── package.json               # Root package.json
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/upload` | Upload PPT file and extract text |
| POST | `/api/generate-quiz` | Generate quiz questions from text |
| POST | `/api/submit` | Submit answers and calculate score |
| GET | `/api/health` | Health check |

## Setup Instructions

### Prerequisites

- Node.js 18+ 
- npm or yarn
- An API key for Anthropic Claude or OpenAI

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ai-quiz-generator
   ```

2. **Install dependencies**
   ```bash
   # Install server dependencies
   cd server && npm install
   
   # Install client dependencies
   cd ../client && npm install
   
   # Return to root
   cd ..
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your API keys:
   ```
   ANTHROPIC_API_KEY=your_anthropic_api_key_here
   # OR
   OPENAI_API_KEY=your_openai_api_key_here
   AI_PROVIDER=openai
   ```

4. **Start the application**

   **Option A: Start both servers (recommended)**
   ```bash
   # From root directory
   # Terminal 1: Start backend
   cd server && npm run dev
   
   # Terminal 2: Start frontend
   cd client && npm run dev
   ```

   **Option B: Start individually**
   ```bash
   # Backend (http://localhost:5000)
   cd server && npm run dev
   
   # Frontend (http://localhost:5173)
   cd client && npm run dev
   ```

5. **Open the application**
   
   Navigate to [http://localhost:5173](http://localhost:5173) in your browser.

## Usage Flow

1. **Landing Page**: Learn about the application features
2. **Upload**: Drag and drop or select a PowerPoint file
3. **Configure**: Set question count (5-30) and difficulty level
4. **Generate**: Click "Generate Quiz" and wait for AI processing
5. **Quiz**: Answer questions one at a time with progress tracking
6. **Results**: View your score, review answers, and see explanations

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `AI_PROVIDER` | AI provider (`claude` or `openai`) | `claude` |
| `ANTHROPIC_API_KEY` | Anthropic Claude API key | - |
| `OPENAI_API_KEY` | OpenAI API key | - |
| `OPENAI_MODEL` | OpenAI model name | `gpt-4o` |
| `CLIENT_URL` | Frontend URL for CORS | `http://localhost:5173` |

## Error Handling

The application handles:
- Invalid file types (non-PPT files)
- Corrupted or empty presentations
- File size exceeding 50MB limit
- AI API failures with descriptive messages
- Network timeouts
- Invalid JSON responses from AI (with validation)

## License

MIT