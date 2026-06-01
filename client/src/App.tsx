import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Globe, 
  GitBranch, 
  AlertTriangle, 
  ArrowRight, 
  Terminal, 
  Cpu, 
  Activity, 
  CheckSquare, 
  Layers
} from 'lucide-react';

const curlSnippet = `curl -X POST http://localhost:5000/api/analyze \\
  -H "Content-Type: application/json" \\
  -d '{"input_type": "website", "value": "https://my-chatbot-service.com"}'`;

const fetchSnippet = `const response = await fetch("http://localhost:5000/api/analyze", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    input_type: "problem",
    value: "Our RAG chatbot is hallucinating answers when queried about product pricing"
  })
});
const report = await response.json();
console.log(report.predicted_improvement); // Outputs estimated reduction in hallucination rate`;

const jsonSnippet = `{
  "input_type": "problem",
  "value": "Our RAG chatbot is hallucinating answers when queried about product pricing",
  "category": "Hallucination",
  "severity": "High",
  "summary": "The retrieval-augmented generation (RAG) chatbot generates fabricated metrics and incorrect pricing details. This is caused by deficient document chunking boundaries and unaligned semantic search thresholds.",
  "confidence": 94,
  "predicted_improvement": "85%",
  "root_causes": [
    {
      "cause": "High model temperature configuration",
      "likelihood": 85,
      "explanation": "The temperature parameter is set to 1.0 (creative mode) on a factual Q&A task, causing the model to generate random/fabricated tokens."
    },
    {
      "cause": "Unfiltered document chunk retrieval",
      "likelihood": 78,
      "explanation": "The vector database returns unrelated text fragments due to a low cosine similarity threshold, feeding garbage context to the LLM."
    }
  ],
  "solutions": {
    "immediate": [
      "Lower LLM temperature to 0.0 or 0.2 for strict factual compliance",
      "Add strict instruction to prompt: 'If you do not know the answer based on context, reply with I do not know.'"
    ],
    "short_term": [
      "Implement a hybrid keyword-semantic search (BM25 + Dense) in the vector store",
      "Enforce context length limits to prevent document dilution"
    ],
    "long_term": [
      "Set up automatic evaluation testing pipelines (like DeepEval RAG Triad) to score faithfulness",
      "Fine-tune a smaller model on verified domain-specific factual transcripts"
    ]
  },
  "reduction_plan": [
    {
      "step": 1,
      "action": "Lower LLM temperature to 0.0 or 0.2 for strict factual compliance",
      "priority": "High",
      "estimated_effort": "1 hour",
      "impact": "Reduces hallucination rate by 50% instantly."
    }
  ]
}`;

function App() {
  // Tabs
  const [activeTab, setActiveTab] = useState<'analyze' | 'dashboard' | 'api'>('analyze');
  
  // Forms state
  const [inputType, setInputType] = useState<'problem' | 'website' | 'github'>('problem');
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [error, setError] = useState<string | null>(null);
  
  // Dashboard Results
  const [analysis, setAnalysis] = useState<any>(null);
  
  // Solutions Tab active timeframe
  const [solutionsTimeframe, setSolutionsTimeframe] = useState<'immediate' | 'short_term' | 'long_term'>('immediate');
  
  // Custom checklist state for solutions (for interactivity)
  const [checkedSolutions, setCheckedSolutions] = useState<{ [key: string]: boolean }>({});

  const apiHost = 'http://localhost:5000';

  // Automatically update active steps during loading to feel dynamic
  useEffect(() => {
    if (!loading) return;
    
    const steps = [
      "Initializing AI Doc Core Auditor...",
      "Executing testing engine simulation...",
      inputType === 'website' ? "Scanning website for conversational bots and streaming headers..." : 
      inputType === 'github' ? "Scanning repository package manifests for RAG/Agent frameworks..." : 
      "Analyzing AI prompt heuristics...",
      "Activating Agent 1: Categorizer & Severity Analyzer...",
      "Activating Agent 2: Root Cause Diagnostic Engine...",
      "Activating Agent 3: Actionable Solutions Generator...",
      "Activating Agent 4: Chronological Reduction Architect...",
      "Activating Agent 5: DeepEval Validation Layer...",
      "Compiling intelligence report..."
    ];

    let currentStep = 0;
    setLoadingStep(steps[0]);

    const interval = setInterval(() => {
      currentStep++;
      if (currentStep < steps.length) {
        setLoadingStep(steps[currentStep]);
      }
    }, 1800);

    return () => clearInterval(interval);
  }, [loading, inputType]);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    setLoading(true);
    setError(null);
    setCheckedSolutions({});

    try {
      const response = await fetch(`${apiHost}/api/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          input_type: inputType,
          value: inputValue.trim()
        })
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || 'Server reported an error during analysis.');
      }

      const data = await response.json();
      setAnalysis(data);
      setActiveTab('dashboard');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to connect to backend server. Ensure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  // Helper to load quick demo data for verification
  const loadDemoData = (type: 'problem' | 'website' | 'github') => {
    setInputType(type);
    if (type === 'problem') {
      setInputValue('Our RAG chatbot is hallucinating answers when queried about product pricing');
    } else if (type === 'website') {
      setInputValue('https://my-chatbot-service.com');
    } else {
      setInputValue('https://github.com/developer/rag-chatbot-langchain');
    }
  };

  const toggleSolutionCheck = (sol: string) => {
    setCheckedSolutions(prev => ({
      ...prev,
      [sol]: !prev[sol]
    }));
  };

  const getSeverityBadgeClass = (severity: string) => {
    const s = severity?.toLowerCase() || '';
    if (s.includes('critical')) return 'badge-critical';
    if (s.includes('high')) return 'badge-high';
    if (s.includes('medium')) return 'badge-medium';
    return 'badge-low';
  };

  const getScoreColorClass = (score: number) => {
    if (score >= 90) return 'score-green';
    if (score >= 50) return 'score-yellow';
    return 'score-red';
  };

  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      {/* Glow Blobs */}
      <div className="bg-blob blob-blue"></div>
      <div className="bg-blob blob-purple"></div>

      <div className="glass-container">
        
        {/* Header */}
        <header className="app-header">
          <div className="logo-container">
            <Layers className="logo-icon" size={28} style={{ color: '#3b82f6' }} />
            <h1 className="logo-text">AI Doc</h1>
            <span className="logo-badge">AI Diagnostic</span>
          </div>

          <nav className="nav-tabs">
            <button 
              className={`tab-btn ${activeTab === 'analyze' ? 'active' : ''}`}
              onClick={() => setActiveTab('analyze')}
            >
              <Cpu size={16} />
              Analyze AI Project
            </button>
            <button 
              className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => {
                if (!analysis) {
                  setError("Please analyze an AI problem first to populate the dashboard.");
                  setActiveTab('analyze');
                } else {
                  setActiveTab('dashboard');
                }
              }}
            >
              <Activity size={16} />
              Dashboard Results
            </button>
            <button 
              className={`tab-btn ${activeTab === 'api' ? 'active' : ''}`}
              onClick={() => setActiveTab('api')}
            >
              <Terminal size={16} />
              Developer API
            </button>
          </nav>
        </header>

        {/* ========================================================
            TAB 1: ANALYZE PAGE
           ======================================================== */}
        {activeTab === 'analyze' && (
          <div className="hero-section">
            <h2 className="hero-title">
              Diagnose, Debug, and <span>Reduce</span> AI Project Failures
            </h2>
            <p className="hero-subtitle">
              AI Doc is a Problem Intelligence Engine built specifically for AI/LLM applications. Diagnose model hallucinations, monthly token over-costing, response latency lags, prompt vulnerability leaks, and vector store retrieval drift.
            </p>

            <div className="glass-card" style={{ maxWidth: '680px', margin: '2.5rem auto 0 auto', textAlign: 'left' }}>
              <h3 style={{ marginBottom: '1.25rem', fontSize: '1.1rem', fontWeight: 700, color: '#e5e7eb' }}>
                Select AI Audit Input
              </h3>

              <div className="options-grid">
                <div 
                  className={`option-selector ${inputType === 'problem' ? 'selected' : ''}`}
                  onClick={() => { setInputType('problem'); setInputValue(''); }}
                >
                  <div className="option-icon"><Sparkles size={20} /></div>
                  <span className="option-title">AI Problem Description</span>
                </div>
                <div 
                  className={`option-selector ${inputType === 'website' ? 'selected' : ''}`}
                  onClick={() => { setInputType('website'); setInputValue(''); }}
                >
                  <div className="option-icon"><Globe size={20} /></div>
                  <span className="option-title">Chatbot / Web URL</span>
                </div>
                <div 
                  className={`option-selector ${inputType === 'github' ? 'selected' : ''}`}
                  onClick={() => { setInputType('github'); setInputValue(''); }}
                >
                  <div className="option-icon"><GitBranch size={20} /></div>
                  <span className="option-title">AI GitHub Repository</span>
                </div>
              </div>

              <form onSubmit={handleAnalyze}>
                <div className="form-group">
                  <label className="form-label">
                    {inputType === 'problem' && "Describe your AI problem statement"}
                    {inputType === 'website' && "Enter live Chatbot application URL"}
                    {inputType === 'github' && "Enter public AI codebase repository URL"}
                  </label>
                  
                  {inputType === 'problem' ? (
                    <textarea 
                      className="form-input form-textarea"
                      placeholder="e.g., Our RAG chatbot is hallucinating answers when queried about product pricing. We see a 25% error rate on sales numbers..."
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      required
                      disabled={loading}
                    />
                  ) : (
                    <input 
                      type="url"
                      className="form-input"
                      placeholder={inputType === 'website' ? "https://my-chatbot-service.com" : "https://github.com/user/ai-repository"}
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      required
                      disabled={loading}
                    />
                  )}
                </div>

                {error && (
                  <div style={{ display: 'flex', gap: '0.5rem', color: '#f43f5e', fontSize: '0.875rem', marginBottom: '1.25rem', background: 'rgba(244, 63, 94, 0.1)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(244, 63, 94, 0.2)' }}>
                    <AlertTriangle size={18} style={{ flexShrink: 0 }} />
                    <span>{error}</span>
                  </div>
                )}

                <button type="submit" className="btn-primary" disabled={loading || !inputValue}>
                  {loading ? (
                    <>
                      <div className="spinner" style={{ border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid #fff', borderRadius: '50%', width: '16px', height: '16px', animation: 'spin 1s linear infinite' }}></div>
                      <span>Auditing AI Stack...</span>
                    </>
                  ) : (
                    <>
                      <span>Analyze AI Project</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>

              {loading && (
                <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                  <p style={{ fontSize: '0.85rem', color: '#9ca3af', fontWeight: 600, animation: 'pulse 1.5s infinite' }}>
                    {loadingStep}
                  </p>
                </div>
              )}

              {/* Demo Assist Panel */}
              {!loading && (
                <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border-glass)', paddingTop: '1.25rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Or try a demo audit:
                  </span>
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                    <button onClick={() => loadDemoData('problem')} className="sol-tab-btn" style={{ fontSize: '0.75rem', padding: '6px 12px' }}>
                      Hallucination Demo
                    </button>
                    <button onClick={() => loadDemoData('website')} className="sol-tab-btn" style={{ fontSize: '0.75rem', padding: '6px 12px' }}>
                      LLM Latency Demo
                    </button>
                    <button onClick={() => loadDemoData('github')} className="sol-tab-btn" style={{ fontSize: '0.75rem', padding: '6px 12px' }}>
                      Model Costing Demo
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>
        )}

        {/* ========================================================
            TAB 2: RESULTS DASHBOARD
           ======================================================== */}
        {activeTab === 'dashboard' && analysis && (
          <div className="results-grid">
            
            {/* Sidebar (Analysis, Severity, Root Causes, Testing Stats) */}
            <div className="results-sidebar">
              
              {/* Card 1: Overview */}
              <div className="glass-card">
                <div className="overview-header">
                  <div>
                    <h3 className="overview-title">Analysis Overview</h3>
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', alignItems: 'center' }}>
                      <span className={`badge ${getSeverityBadgeClass(analysis.severity)}`}>
                        {analysis.severity} Severity
                      </span>
                      <span className="badge" style={{ background: 'rgba(255,255,255,0.05)', color: '#d1d5db', border: '1px solid var(--border-glass)' }}>
                        {analysis.category}
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                    <span style={{ fontSize: '0.7rem', color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase' }}>Target Reduction</span>
                    <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--accent-emerald)', fontFamily: 'Outfit' }}>
                      {analysis.predicted_improvement}
                    </span>
                  </div>
                </div>
                <p className="summary-text">{analysis.summary}</p>
                <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: '1.25rem', borderTop: '1px solid var(--border-glass)', paddingTop: '0.75rem' }}>
                  Audited Target: <span style={{ fontFamily: 'monospace', color: '#e5e7eb' }}>{analysis.value}</span>
                </div>
              </div>

              {/* Card 2: Root Causes */}
              <div className="glass-card">
                <h3 className="overview-title" style={{ marginBottom: '1rem' }}>AI Structural Root Causes</h3>
                <div className="cause-list">
                  {analysis.root_causes && analysis.root_causes.map((rc: any, idx: number) => (
                    <div key={idx} className="cause-card">
                      <div className="cause-header">
                        <span className="cause-name">{rc.cause}</span>
                        <span className="cause-percent">{rc.likelihood}% likelihood</span>
                      </div>
                      <p className="cause-explain">{rc.explanation}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card 3: DeepEval Confidence validation */}
              <div className="glass-card validation-card">
                <div className="val-left">
                  <h4 className="val-title">Validation Metric</h4>
                  <p className="val-subtitle">Hallucination Risk: <strong style={{ color: analysis.hallucination_risk === 'Low' ? 'var(--accent-emerald)' : 'var(--accent-amber)' }}>{analysis.hallucination_risk}</strong></p>
                  
                  {analysis.validation_metrics && (
                    <div className="val-metrics">
                      <span className="val-metric">Rel: <span>{analysis.validation_metrics.relevance}%</span></span>
                      <span className="val-metric">Cons: <span>{analysis.validation_metrics.consistency}%</span></span>
                      <span className="val-metric">Comp: <span>{analysis.validation_metrics.completeness}%</span></span>
                    </div>
                  )}
                </div>
                <div className="val-right">
                  <div className="confidence-circle">
                    <span className="confidence-num">{analysis.confidence}%</span>
                    <span className="confidence-lbl">Score</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Main Content (Solutions, Reduction, Testing Results) */}
            <div className="results-main">

              {/* Website Testing Results (Lighthouse / Playwright) */}
              {analysis.input_type === 'website' && analysis.testing_results?.lighthouse && (
                <div className="glass-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                    <h3 className="overview-title">Lighthouse Audits (Web Chat widget)</h3>
                    <span className="badge" style={{ background: 'rgba(96, 165, 250, 0.1)', color: 'var(--accent-blue)', border: '1px solid rgba(96, 165, 250, 0.2)' }}>
                      CRAWLED
                    </span>
                  </div>
                  
                  <div className="gauge-grid" style={{ marginBottom: '1.5rem' }}>
                    <div className="gauge-item">
                      <span className={`gauge-value ${getScoreColorClass(analysis.testing_results.lighthouse.performance)}`}>
                        {analysis.testing_results.lighthouse.performance}
                      </span>
                      <span className="gauge-label">Performance</span>
                    </div>
                    <div className="gauge-item">
                      <span className={`gauge-value ${getScoreColorClass(analysis.testing_results.lighthouse.accessibility)}`}>
                        {analysis.testing_results.lighthouse.accessibility}
                      </span>
                      <span className="gauge-label">Accessibility</span>
                    </div>
                    <div className="gauge-item">
                      <span className={`gauge-value ${getScoreColorClass(analysis.testing_results.lighthouse.bestPractices)}`}>
                        {analysis.testing_results.lighthouse.bestPractices}
                      </span>
                      <span className="gauge-label">Best Practices</span>
                    </div>
                    <div className="gauge-item">
                      <span className={`gauge-value ${getScoreColorClass(analysis.testing_results.lighthouse.seo)}`}>
                        {analysis.testing_results.lighthouse.seo}
                      </span>
                      <span className="gauge-label">SEO</span>
                    </div>
                  </div>

                  {analysis.testing_results.playwright && (
                    <>
                      <h4 style={{ fontSize: '0.9rem', color: '#e5e7eb', marginBottom: '0.5rem', fontWeight: 700 }}>Playwright Conversation Audits</h4>
                      
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem', marginBottom: '1rem', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-glass)', padding: '0.75rem', borderRadius: '10px', textAlign: 'center' }}>
                        <div>
                          <span style={{ display: 'block', fontSize: '0.7rem', color: '#9ca3af', fontWeight: 600 }}>Chatbot Found</span>
                          <span style={{ fontSize: '1rem', fontWeight: 800, color: analysis.testing_results.playwright.interactive_elements?.chatbotFound ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
                            {analysis.testing_results.playwright.interactive_elements?.chatbotFound ? 'YES' : 'NO'}
                          </span>
                        </div>
                        <div>
                          <span style={{ display: 'block', fontSize: '0.7rem', color: '#9ca3af', fontWeight: 600 }}>Streaming Headers</span>
                          <span style={{ fontSize: '1rem', fontWeight: 800, color: analysis.testing_results.lighthouse.details?.hasStreaming ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
                            {analysis.testing_results.lighthouse.details?.hasStreaming ? 'ACTIVE' : 'MISSING'}
                          </span>
                        </div>
                        <div>
                          <span style={{ display: 'block', fontSize: '0.7rem', color: '#9ca3af', fontWeight: 600 }}>Latency Estimate</span>
                          <span style={{ fontSize: '1rem', fontWeight: 800, color: analysis.testing_results.lighthouse.details?.estimatedLatencyMs > 2000 ? 'var(--accent-rose)' : 'var(--accent-emerald)' }}>
                            {analysis.testing_results.lighthouse.details?.estimatedLatencyMs}ms
                          </span>
                        </div>
                      </div>
                      
                      <div className="bullet-list">
                        {analysis.testing_results.playwright.findings && analysis.testing_results.playwright.findings.map((f: string, idx: number) => (
                          <div key={idx} className="bullet-item item-warn">{f}</div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* GitHub Repository Audit Results */}
              {analysis.input_type === 'github' && analysis.testing_results?.github_scanner && (
                <div className="glass-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                    <h3 className="overview-title">Repository AI Scan</h3>
                    <span className="badge" style={{ background: 'rgba(167, 139, 250, 0.1)', color: 'var(--accent-purple)', border: '1px solid rgba(167, 139, 250, 0.2)' }}>
                      GitHub API
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                    <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-glass)', padding: '0.875rem', borderRadius: '10px' }}>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: '#9ca3af', fontWeight: 600 }}>AI Framework Architecture</span>
                      <strong style={{ display: 'block', fontSize: '1.1rem', color: '#fff', marginTop: '0.25rem' }}>
                        {analysis.testing_results.github_scanner.repo_info?.framework || 'Standard API'}
                      </strong>
                    </div>
                    <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-glass)', padding: '0.875rem', borderRadius: '10px' }}>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: '#9ca3af', fontWeight: 600 }}>AI Project Status</span>
                      <span className="badge" style={{ marginTop: '0.25rem', fontSize: '0.7rem', background: analysis.testing_results.github_scanner.repo_info?.isAiProject ? 'rgba(16, 185, 129, 0.1)' : 'rgba(244, 63, 94, 0.1)', color: analysis.testing_results.github_scanner.repo_info?.isAiProject ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
                        {analysis.testing_results.github_scanner.repo_info?.isAiProject ? 'AI dependencies confirmed' : 'No AI dependencies found'}
                      </span>
                    </div>
                  </div>

                  <div className="gauge-grid" style={{ marginBottom: '1.5rem' }}>
                    <div className="gauge-item">
                      <span className={`gauge-value ${getScoreColorClass(analysis.testing_results.github_scanner.analysis?.structureScore || 80)}`}>
                        {analysis.testing_results.github_scanner.analysis?.structureScore || 80}
                      </span>
                      <span className="gauge-label">Structure</span>
                    </div>
                    <div className="gauge-item">
                      <span className={`gauge-value ${getScoreColorClass(analysis.testing_results.github_scanner.analysis?.documentationScore || 80)}`}>
                        {analysis.testing_results.github_scanner.analysis?.documentationScore || 80}
                      </span>
                      <span className="gauge-label">Documentation</span>
                    </div>
                    <div className="gauge-item">
                      <span className={`gauge-value ${getScoreColorClass(analysis.testing_results.github_scanner.analysis?.dependencyScore || 80)}`}>
                        {analysis.testing_results.github_scanner.analysis?.dependencyScore || 80}
                      </span>
                      <span className="gauge-label">AI config</span>
                    </div>
                    <div className="gauge-item">
                      <span className={`gauge-value ${getScoreColorClass(analysis.testing_results.github_scanner.analysis?.securityScore || 80)}`}>
                        {analysis.testing_results.github_scanner.analysis?.securityScore || 80}
                      </span>
                      <span className="gauge-label">Key Security</span>
                    </div>
                  </div>

                  {analysis.testing_results.github_scanner.findings?.length > 0 && (
                    <div style={{ marginBottom: '1rem' }}>
                      <h4 style={{ fontSize: '0.85rem', color: '#e5e7eb', marginBottom: '0.5rem', fontWeight: 700 }}>Scanned Findings</h4>
                      <div className="bullet-list">
                        {analysis.testing_results.github_scanner.findings.map((f: string, idx: number) => (
                          <div key={idx} className="bullet-item item-warn">{f}</div>
                        ))}
                      </div>
                    </div>
                  )}

                  {analysis.testing_results.github_scanner.securityRisks?.length > 0 && (
                    <div>
                      <h4 style={{ fontSize: '0.85rem', color: '#f43f5e', marginBottom: '0.5rem', fontWeight: 700 }}>Security Risks</h4>
                      <div className="bullet-list">
                        {analysis.testing_results.github_scanner.securityRisks.map((f: string, idx: number) => (
                          <div key={idx} className="bullet-item" style={{ paddingLeft: '1.75rem', color: 'var(--accent-rose)', position: 'relative' }}>
                            <span style={{ position: 'absolute', left: 0 }}>🛡️</span>
                            {f}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Card 4: Solutions checklist */}
              <div className="glass-card">
                <h3 className="overview-title" style={{ marginBottom: '1.25rem' }}>AI Actionable Solutions</h3>
                
                <div className="solutions-tabs">
                  <button 
                    className={`sol-tab-btn ${solutionsTimeframe === 'immediate' ? 'active' : ''}`}
                    onClick={() => setSolutionsTimeframe('immediate')}
                  >
                    Immediate Fixes
                  </button>
                  <button 
                    className={`sol-tab-btn ${solutionsTimeframe === 'short_term' ? 'active' : ''}`}
                    onClick={() => setSolutionsTimeframe('short_term')}
                  >
                    Short-Term Actions
                  </button>
                  <button 
                    className={`sol-tab-btn ${solutionsTimeframe === 'long_term' ? 'active' : ''}`}
                    onClick={() => setSolutionsTimeframe('long_term')}
                  >
                    Long-Term Strategy
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {analysis.solutions && analysis.solutions[solutionsTimeframe] && analysis.solutions[solutionsTimeframe].map((sol: string, idx: number) => (
                    <div 
                      key={idx} 
                      onClick={() => toggleSolutionCheck(sol)}
                      style={{ 
                        display: 'flex', 
                        alignItems: 'flex-start', 
                        gap: '0.75rem', 
                        background: checkedSolutions[sol] ? 'rgba(16, 185, 129, 0.05)' : 'rgba(255,255,255,0.01)', 
                        border: '1px solid',
                        borderColor: checkedSolutions[sol] ? 'rgba(16, 185, 129, 0.25)' : 'var(--border-glass)',
                        padding: '0.875rem', 
                        borderRadius: '8px', 
                        cursor: 'pointer',
                        transition: 'var(--transition-smooth)'
                      }}
                    >
                      <CheckSquare 
                        size={18} 
                        style={{ 
                          color: checkedSolutions[sol] ? 'var(--accent-emerald)' : '#9ca3af', 
                          flexShrink: 0, 
                          marginTop: '2px',
                          transition: 'var(--transition-smooth)'
                        }} 
                      />
                      <span style={{ 
                        fontSize: '0.9rem', 
                        color: checkedSolutions[sol] ? '#9ca3af' : '#e5e7eb',
                        textDecoration: checkedSolutions[sol] ? 'line-through' : 'none',
                        transition: 'var(--transition-smooth)'
                      }}>
                        {sol}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card 5: Reduction Roadmap */}
              <div className="glass-card">
                <h3 className="overview-title" style={{ marginBottom: '1.5rem' }}>Action Reduction Roadmap</h3>
                
                <div className="roadmap-container">
                  {analysis.reduction_plan && analysis.reduction_plan.map((step: any, idx: number) => (
                    <div key={idx} className="roadmap-step">
                      <div className="step-number">{step.step}</div>
                      <div className="step-content">
                        <div className="step-title-row">
                          <span className="step-title">{step.action}</span>
                          <span className="step-effort">{step.estimated_effort}</span>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                          <span className={`badge ${step.priority === 'High' ? 'badge-critical' : step.priority === 'Medium' ? 'badge-high' : 'badge-low'}`} style={{ fontSize: '0.6rem', padding: '1px 6px' }}>
                            {step.priority} Priority
                          </span>
                          <span className="step-impact">{step.impact}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        )}

        {/* ========================================================
            TAB 3: API DOCUMENTATION
           ======================================================== */}
        {activeTab === 'api' && (
          <div className="glass-card" style={{ maxWidth: '850px', margin: '0 auto', animation: 'slideUp 0.5s ease-out' }}>
            <h2 className="hero-title" style={{ fontSize: '2rem', textAlign: 'left', marginBottom: '0.75rem' }}>
              Developer API References
            </h2>
            <p className="hero-subtitle" style={{ textAlign: 'left', margin: '0 0 2rem 0' }}>
              Integrate AI Doc's multi-agent problem solver and validation audits into your own AI LLMOps workflows, pipeline monitoring tools, or static validation scripts.
            </p>

            <div style={{ borderBottom: '1px solid var(--border-glass)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="badge" style={{ background: '#1e3a8a', color: '#60a5fa', fontSize: '0.85rem' }}>POST</span>
                <span style={{ fontFamily: 'monospace', fontSize: '1.1rem', fontWeight: 700 }}>/api/analyze</span>
              </div>
            </div>

            <h4 style={{ marginBottom: '0.75rem', color: '#fff', fontSize: '1rem' }}>Request Body Parameters</h4>
            <table className="api-param-table">
              <thead>
                <tr>
                  <th>Field</th>
                  <th>Type</th>
                  <th>Required</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="api-param-name">input_type</td>
                  <td className="api-param-type">string</td>
                  <td>Yes</td>
                  <td>The type of target source. Must be one of: <code style={{color:'#60a5fa'}}>problem</code>, <code style={{color:'#60a5fa'}}>website</code>, or <code style={{color:'#60a5fa'}}>github</code>.</td>
                </tr>
                <tr>
                  <td className="api-param-name">value</td>
                  <td className="api-param-type">string</td>
                  <td>Yes</td>
                  <td>The AI problem text description, live chatbot site, or LLM code repo URL.</td>
                </tr>
              </tbody>
            </table>

            <h4 style={{ marginBottom: '0.75rem', color: '#fff', fontSize: '1rem' }}>cURL Implementation Example</h4>
            <pre className="code-block" style={{ marginBottom: '2rem' }}>
              {curlSnippet}
            </pre>

            <h4 style={{ marginBottom: '0.75rem', color: '#fff', fontSize: '1rem' }}>Node.js / JavaScript Fetch Code Snippet</h4>
            <pre className="code-block" style={{ marginBottom: '2rem' }}>
              {fetchSnippet}
            </pre>

            <h4 style={{ marginBottom: '0.75rem', color: '#fff', fontSize: '1rem' }}>JSON Response Structure Payload</h4>
            <pre className="code-block">
              {jsonSnippet}
            </pre>
          </div>
        )}

      </div>
    </div>
  );
}

export default App;
