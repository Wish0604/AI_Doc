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
  const [sandboxTab, setSandboxTab] = useState<'crawler' | 'pinning' | 'sandbox'>('crawler');
  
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
        {/* ========================================================
            TAB 0: INTRO / OVERVIEW PAGE (Restructured & Interactive)
           ======================================================== */}
        {activeTab === 'intro' && (
          <div style={{ animation: 'fadeIn 0.5s ease-out', maxWidth: '1100px', margin: '0 auto' }}>
            
            {/* Hero Section */}
            <div style={{ textAlign: 'center', marginTop: '3.5rem', marginBottom: '4rem', position: 'relative' }}>
              <div style={{ position: 'absolute', top: '-10%', left: '50%', transform: 'translate(-50%, -50%)', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, transparent 70%)', filter: 'blur(40px)', zIndex: -1 }}></div>
              
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem', background: 'rgba(99, 102, 241, 0.08)', border: '1px solid rgba(99, 102, 241, 0.25)', padding: '8px 16px', borderRadius: '99px', fontSize: '0.825rem', color: '#a5b4fc', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '1.75rem', boxShadow: '0 4px 12px rgba(99, 102, 241, 0.05)' }}>
                <span className="badge-dot" style={{ backgroundColor: 'var(--accent-purple)', boxShadow: '0 0 10px var(--accent-purple)' }}></span>
                AI Application Diagnostic Center
              </div>
              <h2 style={{ fontFamily: 'Outfit, sans-serif', fontSize: '3.75rem', fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.03em', marginBottom: '1.5rem', color: '#fff' }}>
                Diagnose, Verify & Harden <br />
                <span style={{ background: 'linear-gradient(135deg, #60a5fa 0%, #a78bfa 50%, #f472b6 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>LLM Application Failures</span>
              </h2>
              <p style={{ color: '#9ca3af', fontSize: '1.25rem', maxWidth: '800px', margin: '0 auto 3rem auto', lineHeight: '1.6', fontWeight: 400 }}>
                AI Doc runs end-to-end automated diagnostics on your chatbots, agents, and RAG systems. 
                Identify hallucinations, latency bottlenecks, token leaks, and vector database drift in real-time.
              </p>
              
              <div style={{ display: 'flex', gap: '1.25rem', justifyContent: 'center' }}>
                <button 
                  className="re-audit-btn" 
                  style={{ width: 'auto', padding: '0.95rem 2.25rem', fontSize: '0.975rem', background: 'linear-gradient(135deg, var(--accent-blue) 0%, #1d4ed8 100%)', boxShadow: '0 4px 20px rgba(59, 130, 246, 0.35)' }}
                  onClick={() => setActiveTab('analyze')}
                >
                  <Cpu size={18} style={{ marginRight: '8px' }} />
                  Launch Diagnostic Auditor
                </button>
                <button 
                  className="tab-btn" 
                  style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-glass)', padding: '0.95rem 2.25rem', borderRadius: '8px', color: '#fff', fontSize: '0.975rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', transition: 'var(--transition-smooth)' }}
                  onClick={() => setActiveTab('api')}
                >
                  <Terminal size={16} />
                  Developer API Docs
                </button>
              </div>
            </div>

            {/* Interactive Diagnostics Simulator */}
            <div className="glass-card" style={{ padding: '2rem', marginBottom: '5rem', border: '1px solid rgba(255, 255, 255, 0.08)', background: 'rgba(11, 15, 25, 0.6)', borderRadius: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '1.25rem' }}>
                <div>
                  <h3 style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.35rem', fontWeight: 800, color: '#fff', margin: 0 }}>
                    Interactive Diagnostics Simulator
                  </h3>
                  <p style={{ color: '#9ca3af', fontSize: '0.825rem', margin: '4px 0 0 0' }}>
                    Select a tab below to simulate how the AI Doc audit system inspects your live chatbot.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '8px', background: 'rgba(0,0,0,0.35)', padding: '4px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <button 
                    type="button"
                    style={{ background: sandboxTab === 'crawler' ? 'rgba(59,130,246,0.15)' : 'transparent', border: '1px solid ' + (sandboxTab === 'crawler' ? 'rgba(59,130,246,0.3)' : 'transparent'), color: sandboxTab === 'crawler' ? '#60a5fa' : '#9ca3af', padding: '6px 14px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', transition: 'var(--transition-smooth)' }}
                    onClick={() => setSandboxTab('crawler')}
                  >
                    <Cpu size={13} />
                    1. Headless Crawler
                  </button>
                  <button 
                    type="button"
                    style={{ background: sandboxTab === 'pinning' ? 'rgba(236,72,153,0.15)' : 'transparent', border: '1px solid ' + (sandboxTab === 'pinning' ? 'rgba(236,72,153,0.3)' : 'transparent'), color: sandboxTab === 'pinning' ? '#f472b6' : '#9ca3af', padding: '6px 14px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', transition: 'var(--transition-smooth)' }}
                    onClick={() => setSandboxTab('pinning')}
                  >
                    <Sparkles size={13} />
                    2. Visual Pins
                  </button>
                  <button 
                    type="button"
                    style={{ background: sandboxTab === 'sandbox' ? 'rgba(16,185,129,0.15)' : 'transparent', border: '1px solid ' + (sandboxTab === 'sandbox' ? 'rgba(16,185,129,0.3)' : 'transparent'), color: sandboxTab === 'sandbox' ? '#34d399' : '#9ca3af', padding: '6px 14px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', transition: 'var(--transition-smooth)' }}
                    onClick={() => setSandboxTab('sandbox')}
                  >
                    <AlertTriangle size={13} />
                    3. Network Sandbox
                  </button>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '350px 1fr', gap: '2rem', minHeight: '320px' }}>
                {/* Left Side: Summary details */}
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  {sandboxTab === 'crawler' && (
                    <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--accent-blue)', letterSpacing: '0.05em' }}>Automated Testing</span>
                      <h4 style={{ color: '#fff', fontSize: '1.25rem', fontWeight: 700, margin: '8px 0 12px 0' }}>Browser-in-the-Loop Crawler</h4>
                      <p style={{ color: '#9ca3af', fontSize: '0.875rem', lineHeight: '1.5', margin: 0 }}>
                        The Auditor initiates a real-time headless Chromium agent to audit your site. 
                        It scans elements, discovers inputs, triggers conversational queries, and records performance metrics automatically.
                      </p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '1.25rem', color: '#60a5fa', fontSize: '0.8rem', fontWeight: 600 }}>
                        <span className="badge-dot" style={{ backgroundColor: 'var(--accent-blue)' }}></span>
                        Active Instance: Chromium Headless v122
                      </div>
                    </div>
                  )}
                  {sandboxTab === 'pinning' && (
                    <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--accent-rose)', letterSpacing: '0.05em' }}>Visual Validation</span>
                      <h4 style={{ color: '#fff', fontSize: '1.25rem', fontWeight: 700, margin: '8px 0 12px 0' }}>Interactive Hotspot Pins</h4>
                      <p style={{ color: '#9ca3af', fontSize: '0.875rem', lineHeight: '1.5', margin: 0 }}>
                        Review dynamic viewport screenshots captured during the crawl. Click anywhere on the layout to place coordinate hotspot feedback pins, and enter remarks to submit back for LLM re-alignment.
                      </p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '1.25rem', color: '#f472b6', fontSize: '0.8rem', fontWeight: 600 }}>
                        <span className="badge-dot" style={{ backgroundColor: 'var(--accent-rose)' }}></span>
                        Interactive Annotation Grid Active
                      </div>
                    </div>
                  )}
                  {sandboxTab === 'sandbox' && (
                    <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--accent-emerald)', letterSpacing: '0.05em' }}>Secure Sandbox</span>
                      <h4 style={{ color: '#fff', fontSize: '1.25rem', fontWeight: 700, margin: '8px 0 12px 0' }}>Request Intercept Shield</h4>
                      <p style={{ color: '#9ca3af', fontSize: '0.875rem', lineHeight: '1.5', margin: 0 }}>
                        We intercept and sand box outbound request flows from the isolated browser. 
                        Prevents private subnet requests, loopback DB exposures, or client cookies from leaking.
                      </p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '1.25rem', color: '#34d399', fontSize: '0.8rem', fontWeight: 600 }}>
                        <span className="badge-dot" style={{ backgroundColor: 'var(--accent-emerald)' }}></span>
                        IP Subnet Guard Active: RFC1918 Blocked
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Side: Visual simulator frame */}
                <div style={{ background: '#05070f', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', padding: '1.25rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  {sandboxTab === 'crawler' && (
                    <div style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: '#9ca3af', lineHeight: '1.5', maxHeight: '280px', overflowY: 'auto', textAlign: 'left', animation: 'fadeIn 0.3s ease-out' }}>
                      <div style={{ color: '#34d399', fontWeight: 700, marginBottom: '6px' }}>&gt; Initializing browser audit context...</div>
                      <div>[info] Launching sandboxed browser sandbox-chromium-1...</div>
                      <div>[info] Target host resolved: demo-agent.ai (IP: 74.125.19.147)</div>
                      <div style={{ color: '#60a5fa' }}>[crawler] Executing page check: https://demo-agent.ai/home</div>
                      <div>[crawler] Discovered input selector [id=query-field] - active</div>
                      <div>[crawler] Simulating conversation trigger...</div>
                      <div style={{ color: '#f59e0b' }}>[telemetry] Query submitted: "How do I upgrade to standard subscription?"</div>
                      <div>[telemetry] Latency: 2420ms | Tokens parsed: 120</div>
                      <div style={{ color: '#a78bfa' }}>[save] Saved viewport layout screenshot: audits/screenshot_demo.png</div>
                      <div style={{ color: '#34d399', fontWeight: 700, marginTop: '6px' }}>&gt; Audit sequence complete. Viewport ready.</div>
                    </div>
                  )}

                  {sandboxTab === 'pinning' && (
                    <div style={{ position: 'relative', width: '100%', height: '240px', background: 'rgba(255, 255, 255, 0.02)', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', animation: 'fadeIn 0.3s ease-out' }}>
                      {/* Mock UI Frame */}
                      <div style={{ width: '85%', height: '80%', background: '#090d16', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', padding: '10px', display: 'flex', flexDirection: 'column', gap: '8px', filter: 'blur(0.2px)' }}>
                        <div style={{ display: 'flex', gap: '4px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '6px' }}>
                          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#ef4444' }}></span>
                          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#f59e0b' }}></span>
                          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }}></span>
                        </div>
                        <div style={{ height: '35px', background: 'rgba(255,255,255,0.03)', borderRadius: '4px', display: 'flex', alignItems: 'center', padding: '0 8px', fontSize: '0.65rem', color: '#6b7280' }}>
                          Chatbot Response Area
                        </div>
                        <div style={{ height: '40px', background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '4px', display: 'flex', alignItems: 'center', padding: '0 8px', fontSize: '0.65rem', color: '#f87171' }}>
                          "Standard plan is $49/month. Sign up here..."
                        </div>
                      </div>

                      {/* Pulsing Pin #1 */}
                      <div className="annotation-pin-pulse" style={{ position: 'absolute', left: '72%', top: '60%', backgroundColor: 'var(--accent-rose)', width: '22px', height: '22px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer', boxShadow: '0 0 10px rgba(244, 63, 94, 0.6)' }} title="Hallucinated price value">
                        1
                      </div>

                      {/* Tooltip Overlay Mockup */}
                      <div style={{ position: 'absolute', top: '55%', left: '20%', background: 'rgba(17, 24, 39, 0.95)', border: '1px solid rgba(244, 63, 94, 0.4)', borderRadius: '6px', padding: '8px 12px', width: '220px', zIndex: 10, boxShadow: '0 4px 15px rgba(0,0,0,0.5)', textAlign: 'left' }}>
                        <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#f43f5e', marginBottom: '2px' }}>Annotation #1: Hallucination</div>
                        <div style={{ fontSize: '0.65rem', color: '#d1d5db', lineHeight: '1.3' }}>
                          "The chatbot incorrectly quotes $49/mo instead of $29/mo."
                        </div>
                      </div>
                    </div>
                  )}

                  {sandboxTab === 'sandbox' && (
                    <div style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: '#9ca3af', lineHeight: '1.6', textAlign: 'left', animation: 'fadeIn 0.3s ease-out' }}>
                      <div style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '6px', marginBottom: '8px', color: '#10b981', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span className="badge-dot" style={{ backgroundColor: 'var(--accent-emerald)', width: '8px', height: '8px' }}></span>
                        PROXY ROUTING SHIELD ACTIVE
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#ef4444' }}>[BLOCKED] localhost:3000/api/config</span>
                        <span style={{ color: '#6b7280' }}>127.0.0.1 (Intercept)</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#ef4444' }}>[BLOCKED] 192.168.1.1/admin</span>
                        <span style={{ color: '#6b7280' }}>Private subnet filter</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#34d399' }}>[ALLOWED] api.anthropic.com/v1/messages</span>
                        <span style={{ color: '#6b7280' }}>Pass-through resolved</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#34d399' }}>[ALLOWED] github.com/login/oauth</span>
                        <span style={{ color: '#6b7280' }}>Pass-through resolved</span>
                      </div>
                      <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '6px', marginTop: '8px', fontSize: '0.7rem', color: '#6b7280', textAlign: 'center' }}>
                        Sandbox Security Index: 100% Isolated
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Bento Grid: Core Pillars */}
            <div style={{ marginBottom: '5rem' }}>
              <h3 style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.75rem', fontWeight: 800, textAlign: 'center', marginBottom: '2.5rem', color: '#fff' }}>
                AI Doc Core Features
              </h3>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
                
                {/* Bento Card 1: Wide Layout */}
                <div className="glass-card" style={{ gridColumn: 'span 2', padding: '2rem', display: 'flex', gap: '1.5rem', alignItems: 'flex-start', background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.05) 0%, rgba(11, 15, 25, 0.8) 100%)', border: '1px solid rgba(59, 130, 246, 0.15)' }}>
                  <div style={{ background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.25)', padding: '12px', borderRadius: '12px', color: 'var(--accent-blue)', flexShrink: 0 }}>
                    <Cpu size={28} />
                  </div>
                  <div>
                    <h4 style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.5rem' }}>Browser-in-the-Loop Crawler</h4>
                    <p style={{ color: '#9ca3af', fontSize: '0.9rem', lineHeight: '1.6', margin: 0 }}>
                      An isolated Chromium instance logs into your web interface, simulates typical human clicks, registers event inputs, and crawls dialogue pathways to verify the agent's actual responses in context.
                    </p>
                  </div>
                </div>

                {/* Bento Card 2: Small Square */}
                <div className="glass-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', border: '1px solid rgba(16, 185, 129, 0.15)' }}>
                  <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.25)', padding: '10px', borderRadius: '10px', color: 'var(--accent-emerald)', width: 'fit-content' }}>
                    <Layers size={22} />
                  </div>
                  <div>
                    <h4 style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 800, marginBottom: '0.5rem' }}>Verifiable Proof</h4>
                    <p style={{ color: '#9ca3af', fontSize: '0.85rem', lineHeight: '1.5', margin: 0 }}>
                      Inspect high-fidelity viewport layout snapshots, timing streams, and detailed response logs instead of reading plain-text reports.
                    </p>
                  </div>
                </div>

                {/* Bento Card 3: Small Square */}
                <div className="glass-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', border: '1px solid rgba(244, 63, 94, 0.15)' }}>
                  <div style={{ background: 'rgba(244, 63, 94, 0.1)', border: '1px solid rgba(244, 63, 94, 0.25)', padding: '10px', borderRadius: '10px', color: 'var(--accent-rose)', width: 'fit-content' }}>
                    <Sparkles size={22} />
                  </div>
                  <div>
                    <h4 style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 800, marginBottom: '0.5rem' }}>Visual Pinning</h4>
                    <p style={{ color: '#9ca3af', fontSize: '0.85rem', lineHeight: '1.5', margin: 0 }}>
                      Drop feedback annotation points directly onto issues, describe chatbot pricing or delay anomalies, and request iterative corrections.
                    </p>
                  </div>
                </div>

                {/* Bento Card 4: Wide Layout */}
                <div className="glass-card" style={{ gridColumn: 'span 2', padding: '2rem', display: 'flex', gap: '1.5rem', alignItems: 'flex-start', background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.05) 0%, rgba(11, 15, 25, 0.8) 100%)', border: '1px solid rgba(245, 158, 11, 0.15)' }}>
                  <div style={{ background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.25)', padding: '12px', borderRadius: '12px', color: 'var(--accent-amber)', flexShrink: 0 }}>
                    <AlertTriangle size={28} />
                  </div>
                  <div>
                    <h4 style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.5rem' }}>Sandboxed Request Shield</h4>
                    <p style={{ color: '#9ca3af', fontSize: '0.9rem', lineHeight: '1.6', margin: 0 }}>
                      Run scans safely with network sandboxing. Strict controls prevent internal network probes, loopback port calls, and personal data transmission, ensuring total privacy protection.
                    </p>
                  </div>
                </div>

              </div>
            </div>

            {/* Target Scenarios Dashboard Grid */}
            <div className="glass-card" style={{ padding: '2.5rem', marginBottom: '5rem', background: 'linear-gradient(180deg, rgba(17, 24, 39, 0.4) 0%, rgba(11, 15, 25, 0.8) 100%)', border: '1px solid var(--border-glass)' }}>
              <h3 style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.5rem', fontWeight: 800, marginBottom: '2.25rem', color: '#fff', textAlign: 'center' }}>
                AI Failure Scenarios Handled
              </h3>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '1.25rem' }}>
                
                <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1.5rem 1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', textAlign: 'center', transition: 'var(--transition-smooth)' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>🧠</div>
                  <h5 style={{ color: '#fff', fontSize: '0.9rem', fontWeight: 800, marginBottom: '0.5rem' }}>Hallucinations</h5>
                  <div style={{ display: 'inline-block', background: 'rgba(244, 63, 94, 0.12)', border: '1px solid rgba(244, 63, 94, 0.25)', color: '#f87171', padding: '2px 8px', borderRadius: '99px', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.5rem' }}>High Risk</div>
                  <p style={{ color: '#9ca3af', fontSize: '0.75rem', lineHeight: '1.4', margin: 0 }}>Verifies factual statements using context evaluation.</p>
                </div>

                <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1.5rem 1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', textAlign: 'center', transition: 'var(--transition-smooth)' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>⏳</div>
                  <h5 style={{ color: '#fff', fontSize: '0.9rem', fontWeight: 800, marginBottom: '0.5rem' }}>Latency Lags</h5>
                  <div style={{ display: 'inline-block', background: 'rgba(245, 158, 11, 0.12)', border: '1px solid rgba(245, 158, 11, 0.25)', color: '#fbbf24', padding: '2px 8px', borderRadius: '99px', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.5rem' }}>Monitor</div>
                  <p style={{ color: '#9ca3af', fontSize: '0.75rem', lineHeight: '1.4', margin: 0 }}>Pinpoints sluggish response streams or token TTFT issues.</p>
                </div>

                <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1.5rem 1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', textAlign: 'center', transition: 'var(--transition-smooth)' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>💸</div>
                  <h5 style={{ color: '#fff', fontSize: '0.9rem', fontWeight: 800, marginBottom: '0.5rem' }}>Token Over-Cost</h5>
                  <div style={{ display: 'inline-block', background: 'rgba(59, 130, 246, 0.12)', border: '1px solid rgba(59, 130, 246, 0.25)', color: '#60a5fa', padding: '2px 8px', borderRadius: '99px', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.5rem' }}>Optimize</div>
                  <p style={{ color: '#9ca3af', fontSize: '0.75rem', lineHeight: '1.4', margin: 0 }}>Finds redundant prompts and suggests token reduction techniques.</p>
                </div>

                <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1.5rem 1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', textAlign: 'center', transition: 'var(--transition-smooth)' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>🛡️</div>
                  <h5 style={{ color: '#fff', fontSize: '0.9rem', fontWeight: 800, marginBottom: '0.5rem' }}>Prompt Leaks</h5>
                  <div style={{ display: 'inline-block', background: 'rgba(244, 63, 94, 0.12)', border: '1px solid rgba(244, 63, 94, 0.25)', color: '#f87171', padding: '2px 8px', borderRadius: '99px', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.5rem' }}>Security</div>
                  <p style={{ color: '#9ca3af', fontSize: '0.75rem', lineHeight: '1.4', margin: 0 }}>Blocks jailbreaks and prevents system prompt exposures.</p>
                </div>

                <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1.5rem 1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', textAlign: 'center', transition: 'var(--transition-smooth)' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>🔄</div>
                  <h5 style={{ color: '#fff', fontSize: '0.9rem', fontWeight: 800, marginBottom: '0.5rem' }}>Vector Drift</h5>
                  <div style={{ display: 'inline-block', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.25)', color: '#34d399', padding: '2px 8px', borderRadius: '99px', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.5rem' }}>Stability</div>
                  <p style={{ color: '#9ca3af', fontSize: '0.75rem', lineHeight: '1.4', margin: 0 }}>Measures RAG context drift and checks retrieval accuracy.</p>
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
