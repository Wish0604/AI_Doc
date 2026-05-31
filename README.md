# AI Doc — Project Problem Analyzer, Solver & Reducer

**AI Doc** is a Problem Intelligence Engine that analyzes project problems, discovers root causes, verifies findings using simulated/real testing tools, generates solutions, and creates measurable reduction plans.

---

## 📌 Problem Being Solved

Developers, startups, and product teams face significant friction when trying to resolve project bottlenecks. They often struggle to:
- **Identify Root Causes**: Tracing a user symptom (e.g., "high onboarding bounce rate") back to specific UX or code-level deficiencies.
- **Prioritize Fixes**: Knowing which actions yield the highest return relative to implementation effort.
- **Validate Solutions**: Objectively proving that a bug has been fixed without manual click-testing.
- **Estimate Impact**: Measuring the percentage improvement on core product metrics post-remediation.

Traditional tools are fragmented: analytics tools only *detect*, testing suites only *validate*, and chatbots only *suggest*. **AI Doc** unifies these stages into a single, cohesive workflow.

---

## 💡 The Solution

AI Doc combines automated technical audits with a structured, multi-agent AI pipeline:
1. **Multi-Input Ingestion**: Accept a natural language problem statement, a web application URL, or a GitHub repository link.
2. **Automated Testing Layer**: Crawls live websites (simulated Lighthouse accessibility/performance metrics and Playwright interaction tests) or scans repository files via the GitHub API to gather objective data.
3. **Sequential Multi-Agent Pipeline**: Coordinates five specialized AI agents to analyze, locate causes, generate immediate and long-term remedies, formulate a prioritized timeline, and self-validate output confidence.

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
           | - Web DOM Crawler (LH)      |       | - Gemini API          |
           | - Interaction Crawl (PW)    |       | - Sequence Controller |
           | - GitHub Repository Scanner |       | - Simulation Fallback |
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
- **Node.js & Express.js**: Handles CORS, middleware, API routing, and server execution.
- **Gemini API SDK (`@google/generative-ai`)**: Coordinates the sequential LLM agent network.
- **GitHub REST API & Fetch DOM Scanner**: Runs structural audits on target URLs and repositories.

### Frontend
- **React & TypeScript**: Powers UI state, conditional routing, and reactive panels.
- **Vite**: Ultra-fast hot-module reloading and asset bundling.
- **Vanilla CSS (Glassmorphism)**: Tailored design system with CSS custom properties, glowing gradient backdrops, code themes, custom scrollbars, and micro-animations.
- **Lucide Icons**: Premium, lightweight vector icons.

---

## 🚀 Setup & Running Locally

Ensure you have **Node.js (v18+)** installed.

### 1. Run the Backend API Server
```bash
# Navigate to the server folder
cd server

# Install dependencies
npm install

# (Optional) Add your Gemini API key to server/.env:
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

1. **Active Playwright / Lighthouse Runner**: Integrate headless Chromium instances on the server to execute physical Playwright script files and full Lighthouse CLI audits.
2. **Deep GitHub Repo Integration**: Clone targets locally to perform deep Abstract Syntax Tree (AST) analysis, security vulnerability scanning, and package update diagnostics.
3. **DeepEval & Langfuse Integration**: Integrate real DeepEval validation testing suites and Langfuse LLM monitoring dashboards for production trace-tracking and response scoring.
4. **CI/CD Integration**: Develop an official GitHub Action that triggers AI Doc audits automatically on Pull Requests to flag regression risks.
