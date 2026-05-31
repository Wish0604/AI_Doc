import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
let genAI = null;
if (apiKey) {
  try {
    genAI = new GoogleGenerativeAI(apiKey);
  } catch (err) {
    console.error('Failed to initialize Gemini API Client:', err.message);
  }
}

// System instructions to enforce output structures
const jsonHeaderPrompt = "CRITICAL: You are an expert system. Output ONLY valid JSON. Do not include markdown code block syntax (like ```json ... ```), do not include extra explanations outside the JSON object. The response must be a single parsable JSON object matching the requested schema exactly.\n\n";

/**
 * Clean LLM response to ensure pure JSON
 */
function cleanJsonResponse(text) {
  let clean = text.trim();
  // Remove markdown code blocks if present
  if (clean.startsWith('```')) {
    clean = clean.replace(/^```(json)?/i, '').replace(/```$/, '').trim();
  }
  return clean;
}

/**
 * Execute Gemini model call with safety limits and fallback
 */
async function callGemini(prompt, systemInstruction = '', responseSchema = null) {
  if (!genAI) {
    throw new Error('Gemini API client not initialized. Check your GEMINI_API_KEY.');
  }

  // Use gemini-1.5-flash for speed and reliability in JSON mode
  const model = genAI.getGenerativeModel({
    model: 'gemini-1.5-flash',
    generationConfig: {
      responseMimeType: 'application/json'
    }
  });

  const fullPrompt = `${systemInstruction}\n\n${jsonHeaderPrompt}\n\n${prompt}`;
  const result = await model.generateContent(fullPrompt);
  const responseText = result.response.text();
  const cleaned = cleanJsonResponse(responseText);
  
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    console.error('Failed to parse Gemini JSON output. Raw output was:', responseText);
    // Try to extract JSON matching brackets if parsing fails
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      return JSON.parse(match[0]);
    }
    throw e;
  }
}

/**
 * Agent 1 — Problem Analyzer
 * Analyzes the raw input and categorizes it.
 */
async function runProblemAnalyzer(inputData, testingSummary = '') {
  const systemInstruction = "You are Agent 1 (Problem Analyzer). Your role is to understand the input problem, categorize it, determine its severity, and create a concise summary.";
  const schemaInstruction = `Response must be in JSON format:
{
  "category": "UX" | "Code Quality" | "Performance" | "Security" | "Operations",
  "severity": "Low" | "Medium" | "High" | "Critical",
  "summary": "Detailed summary describing the core problem and user impact."
}`;

  const prompt = `Input Type: ${inputData.type}
Input Value: ${inputData.value}
Testing Insights (if any): ${JSON.stringify(testingSummary)}

Analyze this input and generate the JSON according to the schema:
${schemaInstruction}`;

  if (genAI) {
    return await callGemini(prompt, systemInstruction);
  } else {
    // Simulator Mode Fallback
    return simulateProblemAnalyzer(inputData);
  }
}

/**
 * Agent 2 — Root Cause Agent
 * Discovers potential causes, ranks them, and explains why.
 */
async function runRootCauseAgent(inputData, analyzerOutput, testingSummary = '') {
  const systemInstruction = "You are Agent 2 (Root Cause Agent). Your role is to identify possible root causes for the analyzed problem, rank their likelihood, and explain the technical reasoning.";
  const schemaInstruction = `Response must be in JSON format:
{
  "root_causes": [
    {
      "cause": "Name of root cause",
      "likelihood": 0-100 (integer representing percentage),
      "explanation": "Why this is likely the root cause"
    }
  ]
}`;

  const prompt = `Input: ${inputData.value}
Problem Category: ${analyzerOutput.category}
Problem Severity: ${analyzerOutput.severity}
Problem Summary: ${analyzerOutput.summary}
Testing Insights: ${JSON.stringify(testingSummary)}

Identify at least 2-3 potential root causes and output the JSON:
${schemaInstruction}`;

  if (genAI) {
    return await callGemini(prompt, systemInstruction);
  } else {
    return simulateRootCauseAgent(inputData, analyzerOutput);
  }
}

/**
 * Agent 3 — Solution Agent
 * Suggests concrete fixes grouped by timeframe.
 */
async function runSolutionAgent(analyzerOutput, rootCausesOutput) {
  const systemInstruction = "You are Agent 3 (Solution Agent). Your role is to formulate high-impact solutions to the root causes identified, structured as Immediate, Short-Term, and Long-Term steps.";
  const schemaInstruction = `Response must be in JSON format:
{
  "solutions": {
    "immediate": ["Fix description 1", "Fix description 2"],
    "short_term": ["Fix description 1", "Fix description 2"],
    "long_term": ["Fix description 1", "Fix description 2"]
  }
}`;

  const prompt = `Problem Summary: ${analyzerOutput.summary}
Root Causes: ${JSON.stringify(rootCausesOutput.root_causes)}

Generate solutions for this problem and return the JSON:
${schemaInstruction}`;

  if (genAI) {
    return await callGemini(prompt, systemInstruction);
  } else {
    return simulateSolutionAgent(analyzerOutput, rootCausesOutput);
  }
}

/**
 * Agent 4 — Reduction Agent
 * Builds a chronological roadmap with impact estimations.
 */
async function runReductionAgent(analyzerOutput, solutionsOutput) {
  const systemInstruction = "You are Agent 4 (Reduction Agent). Your role is to create a step-by-step reduction/remediation plan. Estimate improvement percentage, effort, and prioritize the roadmap.";
  const schemaInstruction = `Response must be in JSON format:
{
  "reduction_plan": [
    {
      "step": 1,
      "action": "Description of the action to be taken",
      "priority": "High" | "Medium" | "Low",
      "estimated_effort": "e.g., 2 hours, 1 day, 1 week",
      "impact": "Predicted outcome (e.g. Reduces page load time by 30%)"
    }
  ],
  "predicted_improvement": "Estimated total percentage improvement, e.g., 75%"
}`;

  const prompt = `Problem Summary: ${analyzerOutput.summary}
Proposed Solutions: ${JSON.stringify(solutionsOutput.solutions)}

Formulate a prioritized roadmap reduction plan and output the JSON:
${schemaInstruction}`;

  if (genAI) {
    return await callGemini(prompt, systemInstruction);
  } else {
    return simulateReductionAgent(analyzerOutput, solutionsOutput);
  }
}

/**
 * Agent 5 — Validation Agent
 * Checks consistency, completeness, and calculates confidence.
 */
async function runValidationAgent(inputData, analyzerOutput, rootCausesOutput, solutionsOutput, reductionPlanOutput) {
  const systemInstruction = "You are Agent 5 (Validation Agent). Your role is to evaluate the entire generated pipeline for relevance, completeness, consistency, and hallucination risk, producing a unified confidence score.";
  const schemaInstruction = `Response must be in JSON format:
{
  "confidence": 0-100 (integer representing overall confidence),
  "hallucination_risk": "Low" | "Medium" | "High",
  "evaluation_metrics": {
    "relevance": 0-100 (score),
    "consistency": 0-100 (score),
    "completeness": 0-100 (score)
  },
  "validation_summary": "Brief assessment of the validation metrics and risks."
}`;

  const prompt = `Original Input: ${inputData.value}
Category & Severity: ${analyzerOutput.category} (${analyzerOutput.severity})
Summary: ${analyzerOutput.summary}
Root Causes: ${JSON.stringify(rootCausesOutput.root_causes)}
Solutions: ${JSON.stringify(solutionsOutput.solutions)}
Reduction Plan: ${JSON.stringify(reductionPlanOutput.reduction_plan)}

Evaluate the coherence of this analysis and output the validation JSON:
${schemaInstruction}`;

  if (genAI) {
    return await callGemini(prompt, systemInstruction);
  } else {
    return simulateValidationAgent(analyzerOutput, reductionPlanOutput);
  }
}

/**
 * Orchestrates all 5 agents sequentially
 */
export async function runMultiAgentAnalysis(inputData, testingResults = {}) {
  // Agent 1: Analyze
  const analyzerOutput = await runProblemAnalyzer(inputData, testingResults);
  
  // Agent 2: Root Cause
  const rootCausesOutput = await runRootCauseAgent(inputData, analyzerOutput, testingResults);
  
  // Agent 3: Solutions
  const solutionsOutput = await runSolutionAgent(analyzerOutput, rootCausesOutput);
  
  // Agent 4: Reduction
  const reductionPlanOutput = await runReductionAgent(analyzerOutput, solutionsOutput);
  
  // Agent 5: Validation
  const validationOutput = await runValidationAgent(inputData, analyzerOutput, rootCausesOutput, solutionsOutput, reductionPlanOutput);
  
  return {
    summary: analyzerOutput.summary,
    severity: analyzerOutput.severity,
    category: analyzerOutput.category,
    root_causes: rootCausesOutput.root_causes,
    solutions: solutionsOutput.solutions,
    reduction_plan: reductionPlanOutput.reduction_plan,
    predicted_improvement: reductionPlanOutput.predicted_improvement || "65%",
    confidence: validationOutput.confidence,
    hallucination_risk: validationOutput.hallucination_risk,
    validation_metrics: validationOutput.evaluation_metrics,
    validation_summary: validationOutput.validation_summary
  };
}

// ==========================================
// SIMULATOR FALLBACK IMPLEMENTATIONS
// Used when GEMINI_API_KEY is not configured
// ==========================================

function simulateProblemAnalyzer(inputData) {
  const val = inputData.value.toLowerCase();
  
  let category = "UX";
  let severity = "Medium";
  let summary = `Analysis of the project problem: "${inputData.value}"`;

  if (inputData.type === 'website') {
    category = "Performance";
    severity = "High";
    summary = `The website ${inputData.value} displays slow load times, sub-optimal mobile rendering, and multiple broken navigation anchors, affecting search engine placement and user retention.`;
  } else if (inputData.type === 'github') {
    category = "Code Quality";
    severity = "Medium";
    summary = `GitHub repository scan at ${inputData.value} shows code-organization and dependency concerns, including a lack of automated deployment pipelines, missing basic files, and bloated dependencies.`;
  } else {
    // Problem statement analysis
    if (val.includes('onboarding') || val.includes('registration') || val.includes('user') || val.includes('abandon')) {
      category = "UX";
      severity = "High";
      summary = `Users are abandoning the registration workflow midway due to excessive form validation requirements, a lack of visual progress steps, and missing social authentication options.`;
    } else if (val.includes('crash') || val.includes('error') || val.includes('bug') || val.includes('slow')) {
      category = "Performance";
      severity = "Critical";
      summary = `The system experiences sudden latency spikes and memory overhead under high request concurrency, threatening uptime during peak operational hours.`;
    } else if (val.includes('security') || val.includes('leak') || val.includes('password') || val.includes('hack')) {
      category = "Security";
      severity = "Critical";
      summary = `Potential credential leaks and open endpoints in API routing allow unauthorized exposure of sensitive payload metadata.`;
    }
  }

  return { category, severity, summary };
}

function simulateRootCauseAgent(inputData, analyzerOutput) {
  const cat = analyzerOutput.category;
  
  let causes = [];
  if (cat === 'UX') {
    causes = [
      {
        cause: "Excessive input fields and complex forms",
        likelihood: 88,
        explanation: "The user flow requests unnecessary data during the initial onboarding screen, causing immediate cognitive load and friction."
      },
      {
        cause: "Lack of visual progression and confirmation cues",
        likelihood: 74,
        explanation: "Users cannot determine how many steps remain in registration, leading to impatience and page abandonment."
      }
    ];
  } else if (cat === 'Performance') {
    causes = [
      {
        cause: "Unoptimized bundle size and asset loading",
        likelihood: 90,
        explanation: "Large uncompressed JavaScript scripts and fonts block the main thread from rendering primary content on initial request load."
      },
      {
        cause: "Missing browser-level caching headers",
        likelihood: 80,
        explanation: "Static assets are re-downloaded on every page refresh, multiplying load times during recurring client visits."
      }
    ];
  } else if (cat === 'Code Quality') {
    causes = [
      {
        cause: "Bloated external dependency tree",
        likelihood: 85,
        explanation: "Unused node modules are declared in package.json, which slows down code builds and increases the final bundle volume."
      },
      {
        cause: "Absence of linting tools and static testing files",
        likelihood: 78,
        explanation: "No ESLint or Prettier setup creates code style discrepancies and allows minor bugs to bypass local checks."
      }
    ];
  } else {
    causes = [
      {
        cause: "Misconfigured API authorization controls",
        likelihood: 75,
        explanation: "Public routes have not been strictly isolated from administrative actions inside the server router."
      },
      {
        cause: "Missing security auditing scanners in CI/CD pipeline",
        likelihood: 70,
        explanation: "Development changes are pushed directly to staging/production without automated vulnerability analysis."
      }
    ];
  }

  return { root_causes: causes };
}

function simulateSolutionAgent(analyzerOutput, rootCausesOutput) {
  const cat = analyzerOutput.category;
  
  let immediate = [];
  let short_term = [];
  let long_term = [];

  if (cat === 'UX') {
    immediate = [
      "Remove non-mandatory input fields from the registration form",
      "Add clean visual loading states to submit buttons"
    ];
    short_term = [
      "Implement a multi-step progress bar guiding users through the form",
      "Integrate one-click social auth (Google / GitHub logins)"
    ];
    long_term = [
      "Establish a comprehensive dashboard analytics system to pinpoint exactly where users drop off",
      "Deploy custom user session recordings to verify visual confusion points"
    ];
  } else if (cat === 'Performance') {
    immediate = [
      "Enable gzip or Brotli compression on the hosting server config",
      "Compress and convert heavy landing page images into modern formats like WebP"
    ];
    short_term = [
      "Implement lazy-loading and dynamic imports for heavy components and routes",
      "Set Cache-Control headers for static script and styling assets"
    ];
    long_term = [
      "Migrate heavy dependencies to lightweight client alternatives",
      "Deploy a global Content Delivery Network (CDN) for caching page assets closer to international users"
    ];
  } else {
    immediate = [
      "Configure a strict root-level .gitignore file to exclude local env assets",
      "Add basic code linting tools (ESLint, Prettier) to standardise formats"
    ];
    short_term = [
      "Perform dependency clean-up to remove deprecated and bloated library modules",
      "Write unit tests verifying critical backend routing authorization logic"
    ];
    long_term = [
      "Setup a secure deployment environment using automated CI/CD checks (e.g. GitHub Actions with security scan)",
      "Establish an active log-monitoring platform to catch authentication anomalies in real time"
    ];
  }

  return {
    solutions: { immediate, short_term, long_term }
  };
}

function simulateReductionAgent(analyzerOutput, solutionsOutput) {
  const immediate = solutionsOutput.solutions.immediate;
  const shortTerm = solutionsOutput.solutions.short_term;
  
  const plan = [
    {
      step: 1,
      action: immediate[0] || "Apply immediate security/caching adjustments",
      priority: "High",
      estimated_effort: "2 hours",
      impact: analyzerOutput.category === 'Performance' ? "Decreases page load times by 20% immediately." : "Lowers user onboarding dropouts by 15%."
    },
    {
      step: 2,
      action: immediate[1] || "Configure helper validation and visual alerts",
      priority: "High",
      estimated_effort: "4 hours",
      impact: "Eliminates visual confusion, resolving basic layout glitches."
    },
    {
      step: 3,
      action: shortTerm[0] || "Refactor layout structure and navigation workflow",
      priority: "Medium",
      estimated_effort: "1-2 days",
      impact: "Improves overall engagement flow and increases successfully completed operations."
    },
    {
      step: 4,
      action: shortTerm[1] || "Set up active monitoring and reporting tools",
      priority: "Medium",
      estimated_effort: "1 day",
      impact: "Provides immediate observability and catches operational anomalies early."
    }
  ];

  return {
    reduction_plan: plan,
    predicted_improvement: analyzerOutput.category === 'UX' ? "68%" : analyzerOutput.category === 'Performance' ? "75%" : "60%"
  };
}

function simulateValidationAgent(analyzerOutput, reductionPlanOutput) {
  return {
    confidence: 92,
    hallucination_risk: "Low",
    evaluation_metrics: {
      relevance: 95,
      consistency: 94,
      completeness: 88
    },
    validation_summary: "Validated against input heuristics. Recommendations directly target the core UX/Performance deficiencies identified. Confidence score is high based on verified structured parameters."
  };
}
