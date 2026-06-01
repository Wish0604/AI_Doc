# AI Doc — Project Problem Analyzer, Solver & Reducer

**AI Doc** is a specialized AI Diagnostic Engine that analyzes, detects, solves, and reduces AI-specific system failures (such as model hallucinations, monthly token over-costing, response streaming latency, prompt injections, and vector database/RAG search drift).

---

## 📌 Problem Being Solved

AI applications, chatbots, and RAG pipelines pose unique operational and quality challenges that standard performance and static analysis tools cannot address:
- **Model Hallucinations**: Conversational agents generating incorrect, fabricated, or ungrounded responses in production.
- **LLM Over-Costing & Token Overhead**: System prompt bloat, lack of semantic caching, and unpruned message history causing monthly API bills to spike.
- **Response Streaming Latency**: Chat systems blocking user experience by waiting to generate complete response packages instead of streaming tokens dynamically.
- **Prompt Injection & Security**: Jailbreaks allowing unauthorized users to reveal core system instructions or execute forbidden commands.
- **RAG & Vector Search Drift**: Stale embeddings or poorly calibrated chunking sizes returning irrelevant context to the model prompt.

---

## 💡 The Solution

AI Doc unifies visual chat widgets analysis, repository framework scanning, and a multi-agent AI pipeline to diagnose and resolve these issues:
1. **Multi-Input Ingestion**: Accepts natural language descriptions of AI problems, live chatbot web links, or AI repository URLs.
2. **Automated Testing Layer**: 
   - **Web Auditing**: Crawls live site widgets to scan for conversational interfaces, checks server streaming connectivity, and estimates time-to-first-token.
   - **Repository Scanner**: Reads codebase structure and package manifests via the GitHub API to detect LLM SDKs, vector database packages, caching, and active evaluation libraries.
3. **Sequential Multi-Agent Pipeline**: Coordinates five specialized agents powered by Gemini to categorize severity, diagnose architectural root causes, compile immediately applicable solutions, format a step-by-step impact reduction plan, and self-validate output confidence.

---

## 🔄 Multi-Agent Workflow

AI Doc coordinates 5 specialized agents sequentially using the Gemini API:

```mermaid
graph TD
    Input([Ingested User Input Data]) --> Agent1["Agent 1: Problem Analyzer"]
    Agent1 -->|Categorizes & Severity| Agent2["Agent 2: Root Cause Agent"]
    Agent2 -->|Root Causes & Likelihood| Agent3["Agent 3: Solution Agent"]
    Agent3 -->|Immediate/Long-term Fixes| Agent4["Agent 4: Reduction Agent"]
    Agent4 -->|Prioritized Effort Roadmap| Agent5["Agent 5: Validation Agent"]
    Agent5 -->|Confidence & Validation Score| Output([Unified Final Report])
```

---

## 🏗️ System Architecture

```
                  +----------------------------------------------+
                  |               React Client UI                |
                  |     (Inputs Form / Results Dashboard)        |
                  +----------------------+-----------------------+
                                         |
                                         | POST /api/analyze
                                         v
                  +----------------------------------------------+
                  |               Express Server                 |
                  +-------+------------------------------+-------+
                          |                              |
                          | (if URL or Repo)             | (Payload context)
                          v                              v
           +--------------+--------------+       +-------+---------------+
           |    Automated Auditing       |       |  Multi-Agent Engine   |
           | - Chatbot Crawler           |       | - Gemini API          |
           | - Streaming Check           |       | - Sequence Controller |
           | - LLM Dependency Scanner    |       | - Simulation Fallback |
           +--------------+--------------+       +-------+---------------+
                          |                              |
                          +--------------+---------------+
                                         |
                                         v
                                  Unified Report
```

---

## 🛠️ Technology Stack

### Backend
- **Node.js & Express.js**: Server API foundation.
- **Gemini API SDK (`@google/generative-ai`)**: Executes the 5-stage agent pipeline.
- **GitHub REST API & Fetch DOM Scanner**: Evaluates model configuration manifests and chat performance metrics.

### Frontend
- **React & TypeScript**: Interactive user interface.
- **Vite**: Hot-module bundling engine.
- **Vanilla CSS (Glassmorphism)**: Customized theme incorporating visual wow elements, glowing backdrops, dark themes, and responsive design layouts.
- **Lucide Icons**: Premium UI vectors.

---

## 🚀 Setup & Running Locally

Ensure you have **Node.js (v18+)** installed.

### 1. Run the Backend API Server
```bash
# Navigate to the server folder
cd server

# Install dependencies
npm install

# Add your Gemini API key to server/.env:
# GEMINI_API_KEY=your_key_here

# Start the server on port 5000
npm run start
```

### 2. Run the React Client
```bash
# Navigate to the client folder
cd client

# Install dependencies
npm install

# Start Vite dev server on port 5173
npm run dev
```

---

## 🔮 Future Scope

1. **Active LLM Response Evaluators**: Integrate real evaluation scripts (like DeepEval's faithfulness and toxicity checks) directly into the API endpoint to run on live site chatbot prompts.
2. **Local Repository AST Scans**: Parse source code imports and functions to detect hardcoded LLM configurations and prompt security risks.
3. **LLMOps Gateway Integrations**: Set up active callback links to connect with Langfuse or Helicone tracking endpoints to import production traces automatically.
4. **Automated CI/CD Actions**: Publish a GitHub Action that scans prompts and configs on every repository commit to prevent regression failures.
