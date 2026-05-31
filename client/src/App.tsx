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
  -d '{"input_type": "website", "value": "https://myproject.com"}'`;

const fetchSnippet = `const response = await fetch("http://localhost:5000/api/analyze", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    input_type: "problem",
    value: "Users abandoning onboarding screen after clicking registration"
  })
});
const report = await response.json();
console.log(report.predicted_improvement); // Outputs predicted outcome improvement`;

const jsonSnippet = `{
  "input_type": "website",
  "value": "https://myproject.com",
  "category": "UX",
  "severity": "High",
  "summary": "Users are abandoning the registration workflow midway...",
  "confidence": 92,
  "predicted_improvement": "68%",
  "root_causes": [
    {
      "cause": "Excessive input fields and complex forms",
      "likelihood": 88,
      "explanation": "The user flow requests unnecessary data during initial onboarding..."
    }
  ],
  "solutions": {
    "immediate": ["Remove non-mandatory inputs"],
    "short_term": ["Implement visual progress indicators"],
    "long_term": ["Perform user session recordings"]
  },
  "reduction_plan": [
    {
      "step": 1,
      "action": "Remove non-mandatory inputs from the registration form",
      "priority": "High",
      "estimated_effort": "2 hours",
      "impact": "Lowers user onboarding dropouts by 15%."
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
      inputType === 'website' ? "Running simulated Lighthouse and Playwright crawls..." : 
      inputType === 'github' ? "Scanning repository file tree and package declarations..." : 
      "Analyzing problem statement heuristics...",
      "Activating Agent 1: Context Categorizer...",
      "Activating Agent 2: Root Cause Engine...",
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
      setInputValue('Users are abandoning onboarding after registration');
    } else if (type === 'website') {
      setInputValue('https://myproject.com');
    } else {
      setInputValue('https://github.com/developer/ai-doc-app');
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
            <span className="logo-badge">MVP</span>
          </div>

          <nav className="nav-tabs">
            <button 
              className={`tab-btn ${activeTab === 'analyze' ? 'active' : ''}`}
              onClick={() => setActiveTab('analyze')}
            >
              <Cpu size={16} />
              Analyze Project
            </button>
            <button 
              className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => {
                if (!analysis) {
                  setError("Please analyze a project problem first to populate the dashboard.");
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
              Discover, Validate, and <span>Reduce</span> Project Impediments
            </h2>
            <p className="hero-subtitle">
              AI Doc is a Problem Intelligence Engine that parses project statements, crawled sites, and GitHub repos. It runs automated test checks and orchestrates a multi-agent AI layout to build action plans.
            </p>

            <div className="glass-card" style={{ maxWidth: '680px', margin: '2.5rem auto 0 auto', textAlign: 'left' }}>
              <h3 style={{ marginBottom: '1.25rem', fontSize: '1.1rem', fontWeight: 700, color: '#e5e7eb' }}>
                Select Input Type
              </h3>

              <div className="options-grid">
                <div 
                  className={`option-selector ${inputType === 'problem' ? 'selected' : ''}`}
                  onClick={() => { setInputType('problem'); setInputValue(''); }}
                >
                  <div className="option-icon"><Sparkles size={20} /></div>
                  <span className="option-title">Problem Statement</span>
                </div>
                <div 
                  className={`option-selector ${inputType === 'website' ? 'selected' : ''}`}
                  onClick={() => { setInputType('website'); setInputValue(''); }}
                >
                  <div className="option-icon"><Globe size={20} /></div>
                  <span className="option-title">Website URL</span>
                </div>
                <div 
                  className={`option-selector ${inputType === 'github' ? 'selected' : ''}`}
                  onClick={() => { setInputType('github'); setInputValue(''); }}
                >
                  <div className="option-icon"><GitBranch size={20} /></div>
                  <span className="option-title">GitHub Repository</span>
                </div>
              </div>

              <form onSubmit={handleAnalyze}>
                <div className="form-group">
                  <label className="form-label">
                    {inputType === 'problem' && "Describe your problem statement"}
                    {inputType === 'website' && "Enter live website URL"}
                    {inputType === 'github' && "Enter public GitHub repository URL"}
                  </label>
                  
                  {inputType === 'problem' ? (
                    <textarea 
                      className="form-input form-textarea"
                      placeholder="Describe what's failing, e.g., Users are leaving after reaching the registration completion page. We see a 40% bounce rate..."
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      required
                      disabled={loading}
                    />
                  ) : (
                    <input 
                      type="url"
                      className="form-input"
                      placeholder={inputType === 'website' ? "https://myproject.com" : "https://github.com/user/repository"}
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
                      <span>Analyzing...</span>
                    </>
                  ) : (
                    <>
                      <span>Analyze Project</span>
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
                      Problem Demo
                    </button>
                    <button onClick={() => loadDemoData('website')} className="sol-tab-btn" style={{ fontSize: '0.75rem', padding: '6px 12px' }}>
                      Website Demo
                    </button>
                    <button onClick={() => loadDemoData('github')} className="sol-tab-btn" style={{ fontSize: '0.75rem', padding: '6px 12px' }}>
                      GitHub Demo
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
                    <span style={{ fontSize: '0.7rem', color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase' }}>Reduction Plan Outcome</span>
                    <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--accent-emerald)', fontFamily: 'Outfit' }}>
                      {analysis.predicted_improvement}
                    </span>
                  </div>
                </div>
                <p className="summary-text">{analysis.summary}</p>
                <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: '1.25rem', borderTop: '1px solid var(--border-glass)', paddingTop: '0.75rem' }}>
                  Audited: <span style={{ fontFamily: 'monospace', color: '#e5e7eb' }}>{analysis.value}</span>
                </div>
              </div>

              {/* Card 2: Root Causes */}
              <div className="glass-card">
                <h3 className="overview-title" style={{ marginBottom: '1rem' }}>Root Causes</h3>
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
                    <h3 className="overview-title">Lighthouse Audits</h3>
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
                      <h4 style={{ fontSize: '0.9rem', color: '#e5e7eb', marginBottom: '0.5rem', fontWeight: 700 }}>Playwright Core Audits</h4>
                      <div className="playwright-summary">
                        <div className="stat-box">
                          <div className="stat-num text-pass">{analysis.testing_results.playwright.tests_passed}</div>
                          <div className="stat-lbl">Flow Steps Checked</div>
                        </div>
                        <div className="stat-box">
                          <div className="stat-num text-fail">{analysis.testing_results.playwright.tests_failed}</div>
                          <div className="stat-lbl">Defects Triggered</div>
                        </div>
                        <div className="stat-box">
                          <div className="stat-num" style={{ color: 'var(--accent-blue)' }}>
                            {analysis.testing_results.playwright.interactive_elements?.buttons || 0}
                          </div>
                          <div className="stat-lbl">Buttons Evaluated</div>
                        </div>
                      </div>
                      
                      <div className="bullet-list">
                        {analysis.testing_results.playwright.findings && analysis.testing_results.playwright.findings.map((f: string, idx: number) => (
                          <div key={idx} className="bullet-item item-warn">{f}</div>
                        ))}
                        {analysis.testing_results.lighthouse.details && (
                          <div className="bullet-item item-check">
                            Layout payload size is {analysis.testing_results.lighthouse.details.pageSizeKb} KB; identified {analysis.testing_results.lighthouse.details.scriptsCount} Javascript blocks and {analysis.testing_results.lighthouse.details.stylesheetsCount} CSS resources.
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* GitHub Repository Audit Results */}
              {analysis.input_type === 'github' && analysis.testing_results?.github_scanner && (
                <div className="glass-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                    <h3 className="overview-title">Repository Scan</h3>
                    <span className="badge" style={{ background: 'rgba(167, 139, 250, 0.1)', color: 'var(--accent-purple)', border: '1px solid rgba(167, 139, 250, 0.2)' }}>
                      GitHub API
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                    <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-glass)', padding: '0.875rem', borderRadius: '10px' }}>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: '#9ca3af', fontWeight: 600 }}>Project Meta</span>
                      <strong style={{ display: 'block', fontSize: '1.1rem', color: '#fff', marginTop: '0.25rem' }}>
                        {analysis.testing_results.github_scanner.repo_info?.framework || 'React/Node'}
                      </strong>
                      <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                        Files Count: {analysis.testing_results.github_scanner.repo_info?.filesCount || 0}
                      </span>
                    </div>
                    <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-glass)', padding: '0.875rem', borderRadius: '10px' }}>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: '#9ca3af', fontWeight: 600 }}>Standard Audits</span>
                      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.25rem', flexWrap: 'wrap' }}>
                        <span className="badge" style={{ fontSize: '0.65rem', background: analysis.testing_results.github_scanner.repo_info?.hasReadme ? 'rgba(16, 185, 129, 0.1)' : 'rgba(244, 63, 94, 0.1)', color: analysis.testing_results.github_scanner.repo_info?.hasReadme ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
                          README
                        </span>
                        <span className="badge" style={{ fontSize: '0.65rem', background: analysis.testing_results.github_scanner.repo_info?.hasGitignore ? 'rgba(16, 185, 129, 0.1)' : 'rgba(244, 63, 94, 0.1)', color: analysis.testing_results.github_scanner.repo_info?.hasGitignore ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
                          GITIGNORE
                        </span>
                      </div>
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
                      <span className="gauge-label">Dependencies</span>
                    </div>
                    <div className="gauge-item">
                      <span className={`gauge-value ${getScoreColorClass(analysis.testing_results.github_scanner.analysis?.securityScore || 80)}`}>
                        {analysis.testing_results.github_scanner.analysis?.securityScore || 80}
                      </span>
                      <span className="gauge-label">Security</span>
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
              Integrate AI Doc's multi-agent problem solver and validation audits into your own CI/CD pipelines, DevOps tooling, or automated quality reporting services.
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
                  <td>The text description, web link, or repository URL to scan.</td>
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
