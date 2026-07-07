# HR AI Agent Chat

An AI-powered HR assistant built with LangGraph and Next.js. Ask questions like "Find me senior engineers who work remotely" in a chat UI, and the agent searches a MongoDB vector database to find relevant employees.

## What it does

- Full-stack Next.js app — the chat UI and the agent API live in one server
- Generates synthetic employee data using Groq and embeds employee profiles as semantic vectors (Google Gemini Embeddings) in MongoDB Atlas
- The agent uses a tool-calling loop: it decides when to search the database, retrieves relevant employee profiles via vector similarity search, then synthesizes a final response
- Maintains conversation history across messages using MongoDB as a LangGraph checkpoint store

## Tech Stack

- **Next.js (App Router)** — frontend chat UI and API route handler
- **LangGraph** — agent orchestration and state management
- **Groq** — GPT OSS 120B for the agent, Qwen3.6 27B for data generation
- **Google Gemini Embeddings** — semantic vector embeddings
- **MongoDB Atlas** — vector search and conversation checkpointing
- **TypeScript** — end to end type safety with Zod schema validation

## Architecture

```
Chat UI (app/page.tsx)
        ↓
POST /api/chat (app/api/chat/route.ts)
        ↓
   LangGraph Agent (agent.ts)
        ↓
   Should it search the DB?
     ↙           ↘
   Yes            No
    ↓              ↓
MongoDB Atlas   Final Answer
Vector Search
    ↓
Employee Results
    ↓
LangGraph Agent → Final Answer
```

## Getting Started

### Prerequisites

- Node.js 20+
- MongoDB Atlas account with a cluster
- Groq API key (free at [console.groq.com](https://console.groq.com))
- Google AI Studio API key (free at [aistudio.google.com](https://aistudio.google.com))

### Installation

```bash
npm install
```

### Environment Variables

Create a `.env.local` file in the root:

```
MONGODB_ATLAS_URI=your_mongodb_connection_string
GROQ_API_KEY=your_groq_api_key
GOOGLE_API_KEY=your_google_api_key
```

### Seed the Database

Run this once to generate 10 fictional employees and store their embeddings in MongoDB:

```bash
npm run seed
```

> Make sure you have a MongoDB Atlas Vector Search index named `vector_index` on the `hr_database.employees` collection with the `embedding` field configured.

**Note on Groq's free tier:** the rate limiter counts prompt + `maxTokens` against an 8,000 tokens-per-minute budget at request time, and one seed run uses most of it. The script caps `maxTokens` at 6,000 and disables Qwen's reasoning mode (`reasoningEffort: "none"`) to fit within the budget. If a run fails with a 429 rate-limit error, wait a minute and re-run — it's safe to re-run since the script wipes the collection before inserting.

### Run the App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and start chatting.

## API

### POST /api/chat

Send a message. Omit `threadId` to start a new conversation; pass the returned `threadId` to continue one.

```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Build a team to make an iOS app and tell me the talent gaps."}'
```

Response:

```json
{ "threadId": "1751443200000", "response": "..." }
```

## Project Structure

```
├── app/
│   ├── page.tsx              # Chat UI (client component)
│   ├── layout.tsx            # Root layout
│   └── api/chat/route.ts     # Chat API route handler
├── lib/
│   └── mongodb.ts            # Shared MongoClient singleton
├── agent.ts                  # LangGraph agent — tools, graph definition, state
├── seed-database.ts          # Generates synthetic employee data and seeds MongoDB
└── .env.local                # API keys (never commit this)
```
