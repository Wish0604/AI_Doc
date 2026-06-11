import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  Globe, 
  GitBranch, 
  AlertTriangle, 
  Terminal, 
  Cpu, 
  CheckSquare, 
  Layers,
  BookOpen,
  Mic,
  Plus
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

const detectInputType = (val: string): 'problem' | 'website' | 'github' => {
  const cleanVal = val.trim();
  const isUrl = /^(https?:\/\/)?(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/i.test(cleanVal);
  if (isUrl || cleanVal.includes('github.com')) {
    if (cleanVal.includes('github.com')) {
      return 'github';
    }
    return 'website';
  }
  return 'problem';
};

function App() {
  const vantaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let effect: any = null;
    if (vantaRef.current && (window as any).VANTA) {
      effect = (window as any).VANTA.NET({
        el: vantaRef.current,
        mouseControls: true,
        touchControls: true,
        gyroControls: false,
        minHeight: 200.00,
        minWidth: 200.00,
        scale: 1.00,
        scaleMobile: 1.00,
        color: 0xfccf,
        backgroundColor: 0x0,
        backgroundAlpha: 0.0,
        points: 8.00,
        maxDistance: 23.00,
        spacing: 14.00
      });
    }
    return () => {
      if (effect) effect.destroy();
    };
  }, []);

  // Tabs
  const [activeTab, setActiveTab] = useState<string>('intro');
  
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

  // Annotations state for screenshot visual feedback
  const [annotations, setAnnotations] = useState<{ x: number; y: number; text: string }[]>([]);
  const [pendingClick, setPendingClick] = useState<{ x: number; y: number } | null>(null);
  const [noteText, setNoteText] = useState('');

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

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement | HTMLInputElement>) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      if (inputValue.trim() && !loading) {
        const form = e.currentTarget.form;
        if (form) {
          form.requestSubmit();
        }
      }
    }
  };

  const handleAnalyze = async (e: React.FormEvent, customFeedback?: any[]) => {
    if (e) e.preventDefault();
    if (!inputValue.trim()) return;

    const detectedType = detectInputType(inputValue);
    setInputType(detectedType);

    setLoading(true);
    setError(null);
    setCheckedSolutions({});

    if (!customFeedback) {
      setAnnotations([]);
    }

    try {
      const response = await fetch(`${apiHost}/api/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          input_type: detectedType,
          value: inputValue.trim(),
          feedback: customFeedback || []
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
      {/* Vanta Background */}
      <div 
        ref={vantaRef} 
        style={{ 
          position: 'fixed', 
          top: 0, 
          left: 0, 
          width: '100%', 
          height: '100%', 
          zIndex: 0 
        }} 
      />
      {/* Glow Blobs */}
      <div className="bg-blob blob-blue" style={{ zIndex: 1 }}></div>
      <div className="bg-blob blob-purple" style={{ zIndex: 1 }}></div>

      {/* Sticky Header */}
      {activeTab !== 'intro' && (
        <header className="app-header" style={{ position: 'sticky', top: 0, zIndex: 100 }}>
          <div className="header-inner">
            <div className="logo-container" onClick={() => setActiveTab('intro')} style={{ cursor: 'pointer' }}>
              <div className="logo-icon-wrapper">
                <Layers className="logo-icon" size={24} />
              </div>
              <div className="logo-text-group">
                <h1 className="logo-text">AI Doc</h1>
                <span className="logo-badge">
                  <span className="badge-dot"></span>
                  AI Diagnostic
                </span>
              </div>
            </div>

            <nav className="nav-tabs">
              <button 
                className={`tab-btn ${activeTab === 'intro' ? 'active' : ''}`}
                onClick={() => setActiveTab('intro')}
              >
                <Sparkles size={15} />
                <span>Overview</span>
              </button>

              <button 
                className={`tab-btn ${activeTab === 'analyze' || activeTab === 'dashboard' ? 'active' : ''}`}
                onClick={() => setActiveTab('analyze')}
              >
                <Cpu size={15} />
                <span>Auditor</span>
              </button>

              <button 
                className={`tab-btn ${activeTab === 'api' ? 'active' : ''}`}
                onClick={() => setActiveTab('api')}
              >
                <Terminal size={15} />
                <span>Developer API</span>
              </button>
            </nav>

            <div className="header-actions">
              <div className="status-indicator">
                <span className="status-dot"></span>
                <span className="status-text">System Active</span>
              </div>
              <a 
                href="https://github.com/developer/ai-doc" 
                target="_blank" 
                rel="noreferrer" 
                className="header-action-btn github-btn"
                title="View Codebase"
              >
                <svg 
                  viewBox="0 0 24 24" 
                  width="16" 
                  height="16" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  fill="none" 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  className="lucide lucide-github"
                >
                  <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                  <path d="M9 18c-4.51 2-5-2-7-2" />
                </svg>
              </a>
              <a 
                href="#docs" 
                className="header-action-btn docs-btn"
                title="Read Documentation"
              >
                <BookOpen size={16} />
              </a>
            </div>
          </div>
        </header>
      )}

      <div className="glass-container" style={{ position: 'relative', zIndex: 2 }}>

        {/* ========================================================
            TAB 0: INTRO / OVERVIEW PAGE
           ======================================================== */}
        {activeTab === 'intro' && (
          <div style={{ animation: 'fadeIn 0.5s ease-out', maxWidth: '1000px', margin: '0 auto' }}>
            
            {/* Hero Section */}
            <div style={{ textAlign: 'center', marginTop: '2.5rem', marginBottom: '4rem' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(59, 130, 246, 0.08)', border: '1px solid rgba(59, 130, 246, 0.25)', padding: '6px 14px', borderRadius: '99px', fontSize: '0.8rem', color: '#60a5fa', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem' }}>
                <span className="badge-dot" style={{ backgroundColor: 'var(--accent-blue)', boxShadow: '0 0 10px var(--accent-blue)' }}></span>
                Problem Intelligence Engine
              </div>
              <h2 style={{ fontFamily: 'Outfit, sans-serif', fontSize: '3.5rem', fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.03em', marginBottom: '1.25rem', color: '#fff' }}>
                Diagnose, Debug, and <span>Solve</span> <br/>AI Application Failures
              </h2>
              <p style={{ color: '#9ca3af', fontSize: '1.2rem', maxWidth: '750px', margin: '0 auto 2.5rem auto', lineHeight: '1.6' }}>
                AI Doc is a state-of-the-art diagnostics platform built specifically for AI and LLM workloads. Identify hallucinations, token over-costing, response latency lags, prompt vulnerability leaks, and vector store drift automatically.
              </p>
              
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                <button 
                  className="re-audit-btn" 
                  style={{ width: 'auto', padding: '0.875rem 2rem', fontSize: '0.95rem', background: 'linear-gradient(135deg, var(--accent-blue) 0%, #1d4ed8 100%)' }}
                  onClick={() => setActiveTab('analyze')}
                >
                  <Cpu size={18} style={{ marginRight: '8px' }} />
                  Launch Diagnostic Auditor
                </button>
                <button 
                  className="tab-btn" 
                  style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-glass)', padding: '0.875rem 2rem', borderRadius: '8px', color: '#fff', fontSize: '0.95rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                  onClick={() => setActiveTab('api')}
                >
                  <Terminal size={16} />
                  Developer API
                </button>
              </div>
            </div>

            {/* Core Pillars Grid */}
            <div style={{ marginBottom: '5rem' }}>
              <h3 style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.75rem', fontWeight: 800, textAlign: 'center', marginBottom: '2.5rem', color: '#fff' }}>
                The AI Doc Core Pillars
              </h3>
              
              <div className="options-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.5rem' }}>
                
                {/* Pillar 1 */}
                <div className="glass-card" style={{ padding: '1.75rem', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{ background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.25)', padding: '10px', borderRadius: '10px', color: 'var(--accent-blue)', flexShrink: 0 }}>
                    <Cpu size={24} />
                  </div>
                  <div>
                    <h4 style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Browser-in-the-Loop Testing</h4>
                    <p style={{ color: '#9ca3af', fontSize: '0.875rem', lineHeight: '1.5' }}>
                      Our engine launches an isolated Chromium instance to test your agent. It clicks buttons, fills forms, asks prompts, and records telemetry exactly like a human reviewer.
                    </p>
                  </div>
                </div>

                {/* Pillar 2 */}
                <div className="glass-card" style={{ padding: '1.75rem', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.25)', padding: '10px', borderRadius: '10px', color: 'var(--accent-emerald)', flexShrink: 0 }}>
                    <Layers size={24} />
                  </div>
                  <div>
                    <h4 style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Verifiable Artifacts</h4>
                    <p style={{ color: '#9ca3af', fontSize: '0.875rem', lineHeight: '1.5' }}>
                      Get solid visual proof of page audits. Review dynamic high-fidelity viewport screenshots, timing latency records, and console findings instead of standard textual logs.
                    </p>
                  </div>
                </div>

                {/* Pillar 3 */}
                <div className="glass-card" style={{ padding: '1.75rem', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{ background: 'rgba(244, 63, 94, 0.1)', border: '1px solid rgba(244, 63, 94, 0.25)', padding: '10px', borderRadius: '10px', color: 'var(--accent-rose)', flexShrink: 0 }}>
                    <Sparkles size={24} />
                  </div>
                  <div>
                    <h4 style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Intuitive Visual Feedback</h4>
                    <p style={{ color: '#9ca3af', fontSize: '0.875rem', lineHeight: '1.5' }}>
                      Point out anomalies visually. Click directly on captured elements to drop pulsing annotations, write instructions, and re-run targeted diagnostic sweeps.
                    </p>
                  </div>
                </div>

                {/* Pillar 4 */}
                <div className="glass-card" style={{ padding: '1.75rem', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{ background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.25)', padding: '10px', borderRadius: '10px', color: 'var(--accent-amber)', flexShrink: 0 }}>
                    <AlertTriangle size={24} />
                  </div>
                  <div>
                    <h4 style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Privacy & Security Sandboxing</h4>
                    <p style={{ color: '#9ca3af', fontSize: '0.875rem', lineHeight: '1.5' }}>
                      Run audits securely. Features strict routing intercepts, IP range filters, loopback connection blocking, and completely clean browser profiling for zero leak risk.
                    </p>
                  </div>
                </div>

              </div>
            </div>

            {/* Target AI Problems Section */}
            <div className="glass-card" style={{ padding: '2.5rem', marginBottom: '4rem', background: 'radial-gradient(circle at 100% 100%, rgba(139, 92, 246, 0.08) 0%, rgba(17, 24, 39, 0.7) 100%)' }}>
              <h3 style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.5rem', fontWeight: 800, marginBottom: '1.5rem', color: '#fff', textAlign: 'center' }}>
                AI Failure Scenarios We Resolve
              </h3>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem', textAlign: 'center' }}>
                
                <div style={{ background: 'rgba(0,0,0,0.25)', padding: '1.25rem 0.5rem', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
                  <div style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>🧠</div>
                  <h5 style={{ color: '#fff', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.25rem' }}>Hallucinations</h5>
                  <p style={{ color: '#9ca3af', fontSize: '0.7rem', lineHeight: '1.3' }}>Strict factual relevance evaluations.</p>
                </div>

                <div style={{ background: 'rgba(0,0,0,0.25)', padding: '1.25rem 0.5rem', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
                  <div style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>⏳</div>
                  <h5 style={{ color: '#fff', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.25rem' }}>Latency Lags</h5>
                  <p style={{ color: '#9ca3af', fontSize: '0.7rem', lineHeight: '1.3' }}>Token streaming & chain response timing audits.</p>
                </div>

                <div style={{ background: 'rgba(0,0,0,0.25)', padding: '1.25rem 0.5rem', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
                  <div style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>💸</div>
                  <h5 style={{ color: '#fff', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.25rem' }}>Token Over-Cost</h5>
                  <p style={{ color: '#9ca3af', fontSize: '0.7rem', lineHeight: '1.3' }}>Context compression & redundant prompt checks.</p>
                </div>

                <div style={{ background: 'rgba(0,0,0,0.25)', padding: '1.25rem 0.5rem', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
                  <div style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>🛡️</div>
                  <h5 style={{ color: '#fff', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.25rem' }}>Prompt Leaks</h5>
                  <p style={{ color: '#9ca3af', fontSize: '0.7rem', lineHeight: '1.3' }}>Jailbreak scanning & prompt delimiters validation.</p>
                </div>

                <div style={{ background: 'rgba(0,0,0,0.25)', padding: '1.25rem 0.5rem', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
                  <div style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>🔄</div>
                  <h5 style={{ color: '#fff', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.25rem' }}>Vector Drift</h5>
                  <p style={{ color: '#9ca3af', fontSize: '0.7rem', lineHeight: '1.3' }}>Semantic query metrics & indexing accuracy.</p>
                </div>

              </div>
            </div>

          </div>
        )}

        {/* ========================================================
            TAB 1: ANALYZE PAGE
           ======================================================== */}
        {activeTab === 'analyze' && (
          <div className="hero-section">
            <h2 className="hero-title">
              Diagnose, Debug, and <span>Solve</span> AI Project Failures
            </h2>


            <div style={{ maxWidth: '680px', margin: '2.5rem auto 0 auto', textAlign: 'left' }}>
              <form onSubmit={handleAnalyze}>
                {error && (
                  <div style={{ display: 'flex', gap: '0.5rem', color: '#f43f5e', fontSize: '0.875rem', marginBottom: '1.25rem', background: 'rgba(244, 63, 94, 0.1)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(244, 63, 94, 0.2)' }}>
                    <AlertTriangle size={18} style={{ flexShrink: 0 }} />
                    <span>{error}</span>
                  </div>
                )}

                <div className="studio-input-container">
                  <div className="card__border"></div>
                  <div className="studio-input-body">
                    <textarea 
                      className="studio-textarea"
                      placeholder="Enter AI problem description, chatbot live web URL, or public AI GitHub repository link..."
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyDown={handleKeyDown}
                      required
                      disabled={loading}
                    />
                  </div>

                  <div className="studio-input-footer">
                    <div className="studio-footer-left">
                      <button type="button" className="studio-icon-btn" title="Voice Input">
                        <Mic size={15} />
                      </button>
                      <button type="button" className="studio-icon-btn" title="Attach Context">
                        <Plus size={15} />
                      </button>
                      {inputValue.trim() && (
                        <div className="detected-badge">
                          {detectInputType(inputValue) === 'github' && (
                            <>
                              <GitBranch size={13} style={{ color: 'var(--accent-purple)' }} />
                              <span>GitHub Repository</span>
                            </>
                          )}
                          {detectInputType(inputValue) === 'website' && (
                            <>
                              <Globe size={13} style={{ color: 'var(--accent-blue)' }} />
                              <span>Live Web URL</span>
                            </>
                          )}
                          {detectInputType(inputValue) === 'problem' && (
                            <>
                              <Sparkles size={13} style={{ color: 'var(--accent-amber)' }} />
                              <span>Problem Description</span>
                            </>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="studio-footer-right">
                      <button type="submit" className="studio-submit-btn" disabled={loading || !inputValue}>
                        {loading ? (
                          <>
                            <div className="spinner-studio"></div>
                            <span>Auditing...</span>
                          </>
                        ) : (
                          <>
                            <span>Analyze</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </form>

              {loading && (
                <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                  <p style={{ fontSize: '0.85rem', color: '#9ca3af', fontWeight: 600, animation: 'pulse 1.5s infinite' }}>
                    {loadingStep}
                  </p>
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

                      {/* Diagnostics Engine Telemetry Grid */}
                      <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border-glass)', paddingTop: '1.25rem' }}>
                        <h4 style={{ fontSize: '0.9rem', color: '#e5e7eb', marginBottom: '0.85rem', fontWeight: 700 }}>Diagnostics Engine Telemetry</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.875rem', marginBottom: '1.5rem' }}>
                          
                          {/* 1. Browser-in-the-Loop */}
                          <div style={{ background: 'rgba(59, 130, 246, 0.03)', border: '1px solid rgba(59, 130, 246, 0.15)', padding: '0.875rem', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: 'var(--accent-blue)' }}>
                              <Cpu size={14} />
                              <span style={{ fontSize: '0.725rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Browser-in-the-Loop</span>
                            </div>
                            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff' }}>Chromium Headless Crawl</span>
                            <span style={{ fontSize: '0.7rem', color: '#9ca3af', lineHeight: '1.3' }}>
                              Simulated user interaction. Crawl completed in {analysis.testing_results.lighthouse.details?.estimatedLatencyMs}ms.
                            </span>
                          </div>

                          {/* 2. Verifiable Artifacts */}
                          <div style={{ background: 'rgba(16, 185, 129, 0.03)', border: '1px solid rgba(16, 185, 129, 0.15)', padding: '0.875rem', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: 'var(--accent-emerald)' }}>
                              <Layers size={14} />
                              <span style={{ fontSize: '0.725rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Verifiable Artifacts</span>
                            </div>
                            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff' }}>Viewport Screenshot Captured</span>
                            <span style={{ fontSize: '0.7rem', color: '#9ca3af', lineHeight: '1.3' }}>
                              Recorded view saved: <code style={{ fontSize: '0.65rem', color: 'var(--accent-emerald)', fontFamily: 'monospace' }}>{analysis.testing_results.playwright.screenshotFile}</code>
                            </span>
                          </div>

                          {/* 3. Intuitive Feedback */}
                          <div style={{ background: 'rgba(244, 63, 94, 0.03)', border: '1px solid rgba(244, 63, 94, 0.15)', padding: '0.875rem', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: 'var(--accent-rose)' }}>
                              <Sparkles size={14} />
                              <span style={{ fontSize: '0.725rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Intuitive Feedback</span>
                            </div>
                            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff' }}>{annotations.length} Annotation Pins Placed</span>
                            <span style={{ fontSize: '0.7rem', color: '#9ca3af', lineHeight: '1.3' }}>
                              Interact with screenshot below to pinpoint element flaws.
                            </span>
                          </div>

                          {/* 4. Privacy & Security */}
                          <div style={{ background: 'rgba(245, 158, 11, 0.03)', border: '1px solid rgba(245, 158, 11, 0.15)', padding: '0.875rem', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: 'var(--accent-amber)' }}>
                              <AlertTriangle size={14} />
                              <span style={{ fontSize: '0.725rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Privacy & Security</span>
                            </div>
                            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff' }}>Isolated Sandbox Enforced</span>
                            <span style={{ fontSize: '0.7rem', color: '#9ca3af', lineHeight: '1.3' }}>
                              No shared sessions. Private network request blocks active.
                            </span>
                          </div>

                        </div>
                      </div>

                      {analysis.testing_results.playwright.screenshotFile && (
                        <div className="visual-audit-panel">
                          <h4 style={{ fontSize: '0.95rem', color: '#e5e7eb', marginTop: '1.75rem', marginBottom: '0.25rem', fontWeight: 700 }}>
                            Interactive Viewport Capture
                          </h4>
                          <p style={{ fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.875rem' }}>
                            Click on the screenshot below to place annotation feedback markers directly on UI components, then click "Re-Audit with Feedback".
                          </p>
                          <div className="screenshot-annotation-container" style={{ position: 'relative', overflow: 'hidden', borderRadius: '12px', border: '1px solid var(--border-glass)', cursor: 'crosshair' }}>
                            <img 
                              src={`http://localhost:5000/audits/${analysis.testing_results.playwright.screenshotFile}`} 
                              alt="Audited Site Viewport Screenshot"
                              style={{ width: '100%', display: 'block' }}
                              onClick={(e) => {
                                const rect = e.currentTarget.getBoundingClientRect();
                                const x = Math.round(((e.clientX - rect.left) / rect.width) * 1000) / 10;
                                const y = Math.round(((e.clientY - rect.top) / rect.height) * 1000) / 10;
                                setPendingClick({ x, y });
                              }}
                            />
                            
                            {/* Pulsing Hotspot Pins */}
                            {annotations.map((ann, idx) => (
                              <div 
                                key={idx} 
                                className="annotation-pin-wrapper"
                                style={{ 
                                  position: 'absolute', 
                                  left: `${ann.x}%`, 
                                  top: `${ann.y}%`,
                                  transform: 'translate(-50%, -50%)',
                                  pointerEvents: 'auto'
                                }}
                              >
                                <span className="annotation-pin-pulse"></span>
                                <span className="annotation-pin-number">{idx + 1}</span>
                                <div className="annotation-pin-tooltip">{ann.text}</div>
                              </div>
                            ))}

                            {/* Click Annotation Input Popup */}
                            {pendingClick && (
                              <div 
                                className="annotation-popup" 
                                style={{ 
                                  position: 'absolute', 
                                  left: `${pendingClick.x}%`, 
                                  top: `${pendingClick.y}%`, 
                                  transform: 'translate(-50%, -105%)',
                                  zIndex: 50
                                }}
                              >
                                <input 
                                  type="text" 
                                  value={noteText} 
                                  onChange={(e) => setNoteText(e.target.value)} 
                                  placeholder="Describe the issue..."
                                  className="annotation-popup-input"
                                  autoFocus
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' && noteText.trim()) {
                                      setAnnotations([...annotations, { x: pendingClick.x, y: pendingClick.y, text: noteText.trim() }]);
                                      setNoteText('');
                                      setPendingClick(null);
                                    } else if (e.key === 'Escape') {
                                      setPendingClick(null);
                                      setNoteText('');
                                    }
                                  }}
                                />
                                <div className="annotation-popup-actions">
                                  <button 
                                    type="button" 
                                    className="annotation-btn-add"
                                    onClick={() => {
                                      if (noteText.trim()) {
                                        setAnnotations([...annotations, { x: pendingClick.x, y: pendingClick.y, text: noteText.trim() }]);
                                        setNoteText('');
                                        setPendingClick(null);
                                      }
                                    }}
                                  >
                                    Add
                                  </button>
                                  <button 
                                    type="button" 
                                    className="annotation-btn-cancel"
                                    onClick={() => { setPendingClick(null); setNoteText(''); }}
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Annotation list and trigger button */}
                          <div className="annotations-list-container">
                            {annotations.length > 0 ? (
                              <>
                                <h5 className="annotations-list-title">Targeted Iteration Comments:</h5>
                                <div className="annotations-list">
                                  {annotations.map((ann, idx) => (
                                    <div key={idx} className="annotation-list-item">
                                      <span className="annotation-list-badge">#{idx + 1}</span>
                                      <span className="annotation-list-text">{ann.text} (x: {ann.x}%, y: {ann.y}%)</span>
                                      <button 
                                        type="button" 
                                        className="delete-note-btn"
                                        onClick={() => setAnnotations(annotations.filter((_, i) => i !== idx))}
                                        title="Remove annotation"
                                      >
                                        &times;
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              </>
                            ) : (
                              <p className="no-annotations-tip">No diagnostic notes placed yet. Click the image above to target visual testing checks.</p>
                            )}

                            <button 
                              type="button" 
                              className="re-audit-btn"
                              onClick={(e) => handleAnalyze(e, annotations)}
                              disabled={loading || annotations.length === 0}
                            >
                              {loading ? (
                                <>
                                  <div className="spinner-studio" style={{ display: 'inline-block', marginRight: '6px', border: '2px solid rgba(255, 255, 255, 0.2)', borderTop: '2px solid #fff', borderRadius: '50%', width: '12px', height: '12px', animation: 'spin 1s linear infinite' }}></div>
                                  <span>Re-Auditing...</span>
                                </>
                              ) : (
                                <span>Re-Audit with Feedback ({annotations.length})</span>
                              )}
                            </button>
                          </div>
                        </div>
                      )}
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

            {/* API Integration Steps */}
            <div style={{ marginBottom: '2.5rem' }}>
              <h3 className="overview-title" style={{ fontSize: '1.25rem', marginBottom: '1.25rem', color: '#fff' }}>
                Developer API Integration Steps
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                
                <div style={{ display: 'flex', gap: '1rem', background: 'rgba(255, 255, 255, 0.02)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.3)', color: '#3b82f6', fontWeight: 800, flexShrink: 0, fontSize: '0.95rem', fontFamily: 'Outfit' }}>
                    1
                  </div>
                  <div>
                    <h4 style={{ color: '#fff', fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.25rem' }}>Deploy the AI Doc Service</h4>
                    <p style={{ color: '#9ca3af', fontSize: '0.85rem', lineHeight: '1.4' }}>
                      Ensure your API server is running on <code style={{ color: '#60a5fa', fontFamily: 'monospace' }}>http://localhost:5000</code>. Verify that your root <code style={{ color: '#60a5fa', fontFamily: 'monospace' }}>.env</code> contains a valid <code style={{ color: '#60a5fa', fontFamily: 'monospace' }}>GEMINI_API_KEY</code> so that agent pipelines are connected to the live model.
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', background: 'rgba(255, 255, 255, 0.02)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#10b981', fontWeight: 800, flexShrink: 0, fontSize: '0.95rem', fontFamily: 'Outfit' }}>
                    2
                  </div>
                  <div>
                    <h4 style={{ color: '#fff', fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.25rem' }}>Post Diagnostic Payloads</h4>
                    <p style={{ color: '#9ca3af', fontSize: '0.85rem', lineHeight: '1.4' }}>
                      From your external agent workspace, CI scripts, or LLM proxy gateways, execute a POST query to <code style={{ color: '#10b981', fontFamily: 'monospace' }}>/api/analyze</code> passing the required <code style={{ color: '#10b981', fontFamily: 'monospace' }}>input_type</code> and target <code style={{ color: '#10b981', fontFamily: 'monospace' }}>value</code> properties.
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', background: 'rgba(255, 255, 255, 0.02)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(139, 92, 246, 0.1)', border: '1px solid rgba(139, 92, 246, 0.3)', color: '#8b5cf6', fontWeight: 800, flexShrink: 0, fontSize: '0.95rem', fontFamily: 'Outfit' }}>
                    3
                  </div>
                  <div>
                    <h4 style={{ color: '#fff', fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.25rem' }}>Ingest & Execute Remediation</h4>
                    <p style={{ color: '#9ca3af', fontSize: '0.85rem', lineHeight: '1.4' }}>
                      Read the JSON payload returned by the multi-agent engine. Retrieve the categorized <code style={{ color: '#a78bfa', fontFamily: 'monospace' }}>solutions</code> and step-by-step <code style={{ color: '#a78bfa', fontFamily: 'monospace' }}>reduction_plan</code> instructions to programmatically optimize system instructions, lower model temperatures, or trigger database re-indexing.
                    </p>
                  </div>
                </div>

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
