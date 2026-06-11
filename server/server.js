import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { runMultiAgentAnalysis } from './agents.js';
import { analyzeWebsite, analyzeGithub } from './testing.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const __dirname = path.resolve();
const auditsDir = path.join(__dirname, 'public', 'audits');
if (!fs.existsSync(auditsDir)) {
  fs.mkdirSync(auditsDir, { recursive: true });
}

// Enable CORS for all routes (important for React development server)
app.use(cors());
app.use(express.json());
app.use('/audits', express.static(path.join(__dirname, 'public', 'audits')));

// Log incoming requests
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Simple API status/health check
app.get('/api/status', (req, res) => {
  res.json({
    status: 'online',
    project: 'AI Doc',
    version: '1.0.0',
    gemini_api_configured: !!process.env.GEMINI_API_KEY
  });
});

// Primary Endpoint: POST /api/analyze
app.post('/api/analyze', async (req, res) => {
  const { input_type, value, feedback } = req.body;

  // Basic validation
  if (!input_type || !value) {
    return res.status(400).json({
      error: 'Invalid request parameters. Please provide both "input_type" and "value".'
    });
  }

  const validTypes = ['problem', 'website', 'github'];
  if (!validTypes.includes(input_type)) {
    return res.status(400).json({
      error: `Invalid input_type "${input_type}". Must be one of: ${validTypes.join(', ')}.`
    });
  }

  console.log(`Starting analysis for type: "${input_type}" with value: "${value}"`);

  try {
    let testingResults = {};

    // Phase 1: Real/Simulated Testing Audits (if applicable)
    if (input_type === 'website') {
      console.log('Running website crawler and auditor...');
      testingResults = await analyzeWebsite(value, feedback || []);
    } else if (input_type === 'github') {
      console.log('Scanning public GitHub repository...');
      testingResults = await analyzeGithub(value);
    }

    // Phase 2: Run sequential multi-agent AI engine
    console.log('Coordinating multi-agent AI engine...');
    const analysisReport = await runMultiAgentAnalysis({ type: input_type, value }, testingResults);

    // Phase 3: Combine and return final unified report
    const responsePayload = {
      input_type,
      value,
      timestamp: new Date().toISOString(),
      ...analysisReport,
      testing_results: {
        lighthouse: testingResults.lighthouse || null,
        playwright: testingResults.playwright || null,
        github_scanner: testingResults.repo_info ? {
          repo_info: testingResults.repo_info,
          analysis: testingResults.analysis,
          findings: testingResults.findings,
          securityRisks: testingResults.securityRisks
        } : null
      }
    };

    console.log('Analysis finished successfully.');
    res.json(responsePayload);

  } catch (error) {
    console.error('Analysis execution failed:', error);
    res.status(500).json({
      error: 'An internal error occurred during the analysis execution.',
      message: error.message
    });
  }
});

// Root welcome page
app.get('/', (req, res) => {
  res.send(`
    <html>
      <head>
        <title>AI Doc API</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background: #0b0f19; color: #f3f4f6; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }
          .card { background: #111827; border: 1px solid #1f2937; padding: 2rem; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06); text-align: center; max-width: 500px; }
          h1 { color: #3b82f6; margin-top: 0; font-weight: 800; font-size: 2rem; }
          p { color: #9ca3af; font-size: 1rem; line-height: 1.5; }
          .badge { display: inline-block; background: #1e3a8a; color: #60a5fa; padding: 4px 8px; border-radius: 6px; font-size: 0.875rem; font-weight: 600; margin-top: 1rem; }
        </style>
      </head>
      <body>
        <div class="card">
          <h1>AI Doc Core API</h1>
          <p>The problem intelligence backend is online and running. The React client can interact with this service on <strong>/api/analyze</strong>.</p>
          <div class="badge">Status: Online</div>
        </div>
      </body>
    </html>
  `);
});

// Start listening
app.listen(PORT, () => {
  console.log(`===============================================`);
  console.log(`AI Doc API Server is running on port ${PORT}`);
  console.log(`Endpoint: http://localhost:${PORT}/api/analyze`);
  console.log(`Health: http://localhost:${PORT}/api/status`);
  console.log(`===============================================`);
});
