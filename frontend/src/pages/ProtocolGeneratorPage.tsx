import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import {
    ClipboardList,
    Leaf,
    Clock,
    ShieldCheck,
    AlertTriangle,
    ChevronRight,
    Search,
    BookOpen,
    Target,
    Zap,
    CheckCircle,
    Info,
    Loader2,
    ArrowRight,
    Heart
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

interface ProtocolStep {
    phase: number;
    phase_name: string;
    duration_weeks?: number;
    primary_remedies: Array<{
        name: string;
        scientific_name?: string;
        evidence_level?: number;
        dosage?: string;
        frequency?: string;
        duration_weeks?: number;
    }>;
    lifestyle_recommendations: string[];
    monitoring_notes?: string;
}

interface GeneratedProtocol {
    protocol_name: string;
    target_condition: string;
    overall_approach: string;
    evidence_summary: string;
    steps: ProtocolStep[];
    safety_warnings: string[];
    contraindications: string[];
    expected_timeline: string;
    monitoring_markers: string[];
}

interface ProtocolListItem {
    id: number;
    name: string;
    type: string;
    condition: string;
    evidence_level: number;
    duration_weeks?: number;
    has_lifestyle: boolean;
    source: string;
}

interface Condition {
    id: number;
    name: string;
    category: string;
    remedy_count: number;
}

function ProtocolGeneratorPage() {
    const { conditionId } = useParams();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('');
    const [severity, setSeverity] = useState<'mild' | 'moderate' | 'severe'>('moderate');
    const [includeLifestyle, setIncludeLifestyle] = useState(true);
    const [selectedConditionId, setSelectedConditionId] = useState<number | null>(
        conditionId ? parseInt(conditionId) : null
    );

    // Fetch conditions list
    const conditionsQuery = useQuery({
        queryKey: ['conditions-list', searchQuery, selectedCategory],
        queryFn: async (): Promise<{ conditions: Condition[] }> => {
            const params = new URLSearchParams();
            if (searchQuery) params.set('search', searchQuery);
            if (selectedCategory) params.set('category', selectedCategory);
            params.set('limit', '20');

            const response = await fetch(`${API_URL}/api/v1/encyclopedia/conditions?${params}`);
            if (!response.ok) throw new Error('Failed to fetch conditions');
            return response.json();
        },
        enabled: !selectedConditionId
    });

    // Fetch protocol catalog
    const catalogQuery = useQuery({
        queryKey: ['protocol-catalog', selectedCategory],
        queryFn: async (): Promise<ProtocolListItem[]> => {
            const params = new URLSearchParams();
            if (selectedCategory) params.set('category', selectedCategory);
            params.set('limit', '20');

            const response = await fetch(`${API_URL}/api/v1/protocols/catalog?${params}`);
            if (!response.ok) return [];
            return response.json();
        }
    });

    // Generate protocol for selected condition
    const protocolQuery = useQuery({
        queryKey: ['generated-protocol', selectedConditionId, severity, includeLifestyle],
        queryFn: async (): Promise<GeneratedProtocol> => {
            const params = new URLSearchParams({
                severity,
                include_lifestyle: String(includeLifestyle)
            });

            const response = await fetch(
                `${API_URL}/api/v1/protocols/condition/${selectedConditionId}?${params}`
            );
            if (!response.ok) throw new Error('Failed to generate protocol');
            return response.json();
        },
        enabled: !!selectedConditionId
    });

    const categories = [
        { id: 'psychiatric', label: 'Mental Health', icon: '🧠' },
        { id: 'chronic_disease', label: 'Chronic Disease', icon: '💪' },
        { id: 'autoimmune', label: 'Autoimmune', icon: '🛡️' },
        { id: 'digestive', label: 'Digestive', icon: '🍃' },
        { id: 'cardiovascular', label: 'Cardiovascular', icon: '❤️' },
        { id: 'respiratory', label: 'Respiratory', icon: '🌬️' },
        { id: 'metabolic', label: 'Metabolic', icon: '⚡' },
        { id: 'neurological', label: 'Neurological', icon: '🔮' },
    ];

    const getEvidenceColor = (level: number) => {
        const colors: { [key: number]: string } = {
            1: 'var(--color-evidence-1)',
            2: 'var(--color-evidence-2)',
            3: 'var(--color-evidence-3)',
            4: 'var(--color-evidence-4)',
            5: 'var(--color-evidence-5)'
        };
        return colors[level] || colors[5];
    };

    const getPhaseColor = (phase: number) => {
        const colors = ['#10b981', '#3b82f6', '#8b5cf6'];
        return colors[phase - 1] || colors[2];
    };

    return (
        <div className="protocol-generator-page">
            {/* Hero */}
            <section className="protocol-hero">
                <div className="hero-content">
                    <div className="hero-badge">
                        <ClipboardList size={32} />
                    </div>
                    <h1>Treatment Protocol Generator</h1>
                    <p>
                        Evidence-based, personalized treatment protocols combining natural remedies
                        with lifestyle modifications for optimal health outcomes.
                    </p>
                </div>
            </section>

            <div className="protocol-container">
                {!selectedConditionId ? (
                    // Selection View
                    <>
                        {/* Search & Filters */}
                        <section className="search-section">
                            <div className="search-bar">
                                <Search size={20} />
                                <input
                                    type="text"
                                    placeholder="Search conditions..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>

                            <div className="category-filters">
                                <button
                                    className={`filter-chip ${!selectedCategory ? 'active' : ''}`}
                                    onClick={() => setSelectedCategory('')}
                                >
                                    All Categories
                                </button>
                                {categories.map(cat => (
                                    <button
                                        key={cat.id}
                                        className={`filter-chip ${selectedCategory === cat.id ? 'active' : ''}`}
                                        onClick={() => setSelectedCategory(cat.id)}
                                    >
                                        <span>{cat.icon}</span> {cat.label}
                                    </button>
                                ))}
                            </div>
                        </section>

                        {/* Existing Protocols */}
                        {catalogQuery.data && catalogQuery.data.length > 0 && (
                            <section className="protocols-section">
                                <h2><BookOpen size={24} /> Available Protocols</h2>
                                <div className="protocols-grid">
                                    {catalogQuery.data.map(protocol => (
                                        <div key={protocol.id} className="protocol-card existing">
                                            <div className="protocol-header">
                                                <h3>{protocol.name}</h3>
                                                <span
                                                    className="evidence-badge"
                                                    style={{
                                                        background: `${getEvidenceColor(protocol.evidence_level)}20`,
                                                        color: getEvidenceColor(protocol.evidence_level)
                                                    }}
                                                >
                                                    Level {protocol.evidence_level}
                                                </span>
                                            </div>
                                            <p className="protocol-condition">{protocol.condition}</p>
                                            <div className="protocol-meta">
                                                <span><Clock size={14} /> {protocol.duration_weeks || '8-12'} weeks</span>
                                                <span><Leaf size={14} /> {protocol.type}</span>
                                                {protocol.has_lifestyle && (
                                                    <span><Heart size={14} /> Lifestyle included</span>
                                                )}
                                            </div>
                                            <Link to={`/protocols/${protocol.id}`} className="view-btn">
                                                View Protocol <ChevronRight size={16} />
                                            </Link>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Condition Selection */}
                        <section className="conditions-section">
                            <h2><Target size={24} /> Generate New Protocol</h2>
                            <p className="section-desc">Select a condition to generate a personalized treatment protocol</p>

                            {conditionsQuery.isLoading ? (
                                <div className="loading-state">
                                    <Loader2 size={32} className="spin" />
                                    <p>Loading conditions...</p>
                                </div>
                            ) : conditionsQuery.data?.conditions && conditionsQuery.data.conditions.length > 0 ? (
                                <div className="conditions-grid">
                                    {conditionsQuery.data.conditions.map(condition => (
                                        <button
                                            key={condition.id}
                                            className="condition-select-card"
                                            onClick={() => setSelectedConditionId(condition.id)}
                                        >
                                            <h3>{condition.name}</h3>
                                            <div className="condition-meta">
                                                <span className="category">{condition.category}</span>
                                                <span className="remedy-count">
                                                    <Leaf size={14} /> {condition.remedy_count} remedies
                                                </span>
                                            </div>
                                            <ArrowRight size={20} className="arrow" />
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <div className="empty-state">
                                    <Search size={48} />
                                    <p>No conditions found. Try a different search term.</p>
                                </div>
                            )}
                        </section>
                    </>
                ) : (
                    // Protocol View
                    <div className="protocol-view">
                        {/* Back Button */}
                        <button
                            className="back-btn"
                            onClick={() => setSelectedConditionId(null)}
                        >
                            ← Back to Condition Selection
                        </button>

                        {/* Protocol Options */}
                        <div className="protocol-options glass-card">
                            <h3>Customize Your Protocol</h3>
                            <div className="options-grid">
                                <div className="option-group">
                                    <label>Severity Level</label>
                                    <div className="severity-btns">
                                        {(['mild', 'moderate', 'severe'] as const).map(s => (
                                            <button
                                                key={s}
                                                className={`severity-btn ${severity === s ? 'active' : ''}`}
                                                onClick={() => setSeverity(s)}
                                            >
                                                {s.charAt(0).toUpperCase() + s.slice(1)}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="option-group">
                                    <label>Include Lifestyle Modifications</label>
                                    <button
                                        className={`toggle-btn ${includeLifestyle ? 'active' : ''}`}
                                        onClick={() => setIncludeLifestyle(!includeLifestyle)}
                                    >
                                        {includeLifestyle ? 'Included' : 'Excluded'}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Generated Protocol */}
                        {protocolQuery.isLoading ? (
                            <div className="loading-state large">
                                <Loader2 size={48} className="spin" />
                                <h3>Generating Your Protocol...</h3>
                                <p>Analyzing evidence-based remedies for optimal results</p>
                            </div>
                        ) : protocolQuery.data ? (
                            <div className="generated-protocol">
                                {/* Protocol Header */}
                                <div className="protocol-header-card glass-card">
                                    <div className="header-badge">
                                        <ClipboardList size={32} />
                                    </div>
                                    <div className="header-content">
                                        <h2>{protocolQuery.data.protocol_name}</h2>
                                        <p className="target">{protocolQuery.data.target_condition}</p>
                                        <div className="header-meta">
                                            <span className="timeline">
                                                <Clock size={16} /> {protocolQuery.data.expected_timeline}
                                            </span>
                                            <span className={`evidence ${protocolQuery.data.evidence_summary.includes('strong') ? 'strong' : ''}`}>
                                                <CheckCircle size={16} /> {protocolQuery.data.evidence_summary.slice(0, 60)}...
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Overall Approach */}
                                <div className="approach-card glass-card">
                                    <h3><Zap size={20} /> Overall Approach</h3>
                                    <p>{protocolQuery.data.overall_approach}</p>
                                </div>

                                {/* Protocol Steps */}
                                <div className="steps-container">
                                    <h3>Protocol Phases</h3>
                                    {protocolQuery.data.steps.map((step) => (
                                        <div
                                            key={step.phase}
                                            className="step-card glass-card"
                                            style={{ borderLeftColor: getPhaseColor(step.phase) }}
                                        >
                                            <div className="step-header">
                                                <div
                                                    className="phase-badge"
                                                    style={{ background: getPhaseColor(step.phase) }}
                                                >
                                                    Phase {step.phase}
                                                </div>
                                                <h4>{step.phase_name}</h4>
                                                {step.duration_weeks && (
                                                    <span className="duration">
                                                        <Clock size={14} /> {step.duration_weeks} weeks
                                                    </span>
                                                )}
                                            </div>

                                            {/* Remedies */}
                                            {step.primary_remedies.length > 0 && (
                                                <div className="step-section">
                                                    <h5><Leaf size={16} /> Primary Remedies</h5>
                                                    <div className="remedies-list">
                                                        {step.primary_remedies.map((remedy, i) => (
                                                            <div key={i} className="remedy-item">
                                                                <div className="remedy-name">
                                                                    <strong>{remedy.name}</strong>
                                                                    {remedy.scientific_name && (
                                                                        <span className="scientific">{remedy.scientific_name}</span>
                                                                    )}
                                                                </div>
                                                                <div className="remedy-details">
                                                                    {remedy.dosage && <span>📊 {remedy.dosage}</span>}
                                                                    {remedy.frequency && <span>⏰ {remedy.frequency}</span>}
                                                                    {remedy.evidence_level && (
                                                                        <span
                                                                            className="evidence-tag"
                                                                            style={{ color: getEvidenceColor(remedy.evidence_level) }}
                                                                        >
                                                                            Level {remedy.evidence_level}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Lifestyle */}
                                            {step.lifestyle_recommendations.length > 0 && (
                                                <div className="step-section">
                                                    <h5><Heart size={16} /> Lifestyle Modifications</h5>
                                                    <ul className="lifestyle-list">
                                                        {step.lifestyle_recommendations.map((rec, i) => (
                                                            <li key={i}>{rec}</li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}

                                            {/* Monitoring */}
                                            {step.monitoring_notes && (
                                                <div className="monitoring-note">
                                                    <Info size={14} />
                                                    {step.monitoring_notes}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                {/* Safety & Monitoring */}
                                <div className="safety-grid">
                                    {/* Safety Warnings */}
                                    {protocolQuery.data.safety_warnings.length > 0 && (
                                        <div className="safety-card warning glass-card">
                                            <h4><AlertTriangle size={18} /> Safety Warnings</h4>
                                            <ul>
                                                {protocolQuery.data.safety_warnings.map((warning, i) => (
                                                    <li key={i}>{warning}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {/* Contraindications */}
                                    {protocolQuery.data.contraindications.length > 0 && (
                                        <div className="safety-card danger glass-card">
                                            <h4><ShieldCheck size={18} /> Contraindications</h4>
                                            <ul>
                                                {protocolQuery.data.contraindications.map((contra, i) => (
                                                    <li key={i}>{contra}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {/* Monitoring Markers */}
                                    <div className="safety-card monitor glass-card">
                                        <h4><Target size={18} /> Monitoring Markers</h4>
                                        <ul>
                                            {protocolQuery.data.monitoring_markers.map((marker, i) => (
                                                <li key={i}>{marker}</li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="protocol-actions">
                                    <button className="action-btn primary">
                                        <CheckCircle size={18} />
                                        Start This Protocol
                                    </button>
                                    <button className="action-btn secondary">
                                        <BookOpen size={18} />
                                        Save to My Protocols
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="error-state glass-card">
                                <AlertTriangle size={48} />
                                <h3>Unable to Generate Protocol</h3>
                                <p>We couldn't generate a protocol for this condition. Please try another condition or check back later.</p>
                                <button
                                    className="retry-btn"
                                    onClick={() => setSelectedConditionId(null)}
                                >
                                    Choose Another Condition
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <style>{`
        .protocol-generator-page {
          min-height: 100vh;
          background: linear-gradient(180deg, var(--color-primary-50) 0%, var(--bg-primary) 20%);
        }

        .protocol-hero {
          background: linear-gradient(135deg, #0f766e 0%, #134e4a 100%);
          padding: var(--space-16) var(--space-6);
          text-align: center;
          color: white;
        }

        .hero-content {
          max-width: 800px;
          margin: 0 auto;
        }

        .hero-badge {
          display: inline-flex;
          padding: var(--space-4);
          background: rgba(255,255,255,0.15);
          border-radius: var(--radius-xl);
          margin-bottom: var(--space-5);
        }

        .protocol-hero h1 {
          color: white;
          font-size: var(--text-4xl);
          margin-bottom: var(--space-3);
        }

        .protocol-hero p {
          font-size: var(--text-lg);
          opacity: 0.9;
          max-width: 600px;
          margin: 0 auto;
        }

        .protocol-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: var(--space-8) var(--space-6);
        }

        .glass-card {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.3);
          border-radius: var(--radius-xl);
          padding: var(--space-6);
          box-shadow: var(--shadow-md);
        }

        /* Search Section */
        .search-section {
          margin-bottom: var(--space-8);
        }

        .search-bar {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          padding: var(--space-4) var(--space-5);
          background: white;
          border: 2px solid var(--color-gray-200);
          border-radius: var(--radius-xl);
          margin-bottom: var(--space-4);
        }

        .search-bar svg {
          color: var(--color-gray-400);
        }

        .search-bar input {
          flex: 1;
          border: none;
          outline: none;
          font-size: var(--text-lg);
        }

        .category-filters {
          display: flex;
          flex-wrap: wrap;
          gap: var(--space-2);
        }

        .filter-chip {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-2) var(--space-4);
          background: white;
          border: 2px solid var(--color-gray-200);
          border-radius: var(--radius-full);
          font-size: var(--text-sm);
          cursor: pointer;
          transition: all var(--transition-base);
        }

        .filter-chip:hover {
          border-color: var(--color-primary-300);
        }

        .filter-chip.active {
          background: var(--color-primary-600);
          border-color: var(--color-primary-600);
          color: white;
        }

        /* Protocols Section */
        .protocols-section, .conditions-section {
          margin-bottom: var(--space-10);
        }

        .protocols-section h2, .conditions-section h2 {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          margin-bottom: var(--space-4);
          color: var(--color-primary-800);
        }

        .section-desc {
          color: var(--text-secondary);
          margin-bottom: var(--space-6);
        }

        .protocols-grid, .conditions-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: var(--space-5);
        }

        .protocol-card {
          background: white;
          border-radius: var(--radius-xl);
          padding: var(--space-5);
          border: 1px solid var(--color-gray-200);
          transition: all var(--transition-base);
        }

        .protocol-card:hover {
          border-color: var(--color-primary-300);
          box-shadow: var(--shadow-lg);
          transform: translateY(-2px);
        }

        .protocol-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: var(--space-2);
        }

        .protocol-header h3 {
          margin: 0;
          font-size: var(--text-lg);
        }

        .evidence-badge {
          padding: var(--space-1) var(--space-2);
          border-radius: var(--radius-sm);
          font-size: var(--text-xs);
          font-weight: 600;
        }

        .protocol-condition {
          color: var(--text-secondary);
          font-size: var(--text-sm);
          margin: 0 0 var(--space-3);
        }

        .protocol-meta {
          display: flex;
          flex-wrap: wrap;
          gap: var(--space-3);
          margin-bottom: var(--space-4);
          font-size: var(--text-sm);
          color: var(--text-tertiary);
        }

        .protocol-meta span {
          display: flex;
          align-items: center;
          gap: var(--space-1);
        }

        .view-btn {
          display: inline-flex;
          align-items: center;
          gap: var(--space-1);
          color: var(--color-primary-600);
          font-weight: 500;
          font-size: var(--text-sm);
          text-decoration: none;
        }

        .view-btn:hover {
          gap: var(--space-2);
        }

        /* Condition Select Card */
        .condition-select-card {
          display: block;
          width: 100%;
          text-align: left;
          padding: var(--space-5);
          background: white;
          border: 2px solid var(--color-gray-200);
          border-radius: var(--radius-xl);
          cursor: pointer;
          transition: all var(--transition-base);
          position: relative;
        }

        .condition-select-card h3 {
          margin: 0 0 var(--space-2);
          padding-right: var(--space-8);
        }

        .condition-meta {
          display: flex;
          gap: var(--space-3);
          font-size: var(--text-sm);
        }

        .condition-meta .category {
          color: var(--text-tertiary);
          text-transform: capitalize;
        }

        .condition-meta .remedy-count {
          display: flex;
          align-items: center;
          gap: var(--space-1);
          color: var(--color-primary-600);
        }

        .condition-select-card .arrow {
          position: absolute;
          right: var(--space-5);
          top: 50%;
          transform: translateY(-50%);
          color: var(--color-gray-400);
          transition: all var(--transition-fast);
        }

        .condition-select-card:hover {
          border-color: var(--color-primary-400);
          box-shadow: var(--shadow-md);
        }

        .condition-select-card:hover .arrow {
          transform: translateY(-50%) translateX(4px);
          color: var(--color-primary-600);
        }

        /* Protocol View */
        .protocol-view {
          animation: fadeIn 0.3s ease-out;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .back-btn {
          background: none;
          border: none;
          color: var(--color-primary-600);
          font-weight: 500;
          cursor: pointer;
          margin-bottom: var(--space-6);
          font-size: var(--text-base);
        }

        .back-btn:hover {
          color: var(--color-primary-800);
        }

        .protocol-options {
          margin-bottom: var(--space-6);
        }

        .protocol-options h3 {
          margin: 0 0 var(--space-4);
        }

        .options-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: var(--space-6);
        }

        @media (max-width: 600px) {
          .options-grid {
            grid-template-columns: 1fr;
          }
        }

        .option-group label {
          display: block;
          font-size: var(--text-sm);
          font-weight: 500;
          color: var(--text-secondary);
          margin-bottom: var(--space-2);
        }

        .severity-btns {
          display: flex;
          gap: var(--space-2);
        }

        .severity-btn {
          flex: 1;
          padding: var(--space-3);
          background: var(--color-gray-100);
          border: 2px solid transparent;
          border-radius: var(--radius-lg);
          font-weight: 500;
          cursor: pointer;
          transition: all var(--transition-base);
        }

        .severity-btn:hover {
          background: var(--color-gray-200);
        }

        .severity-btn.active {
          background: var(--color-primary-100);
          border-color: var(--color-primary-500);
          color: var(--color-primary-700);
        }

        .toggle-btn {
          padding: var(--space-3) var(--space-5);
          background: var(--color-gray-100);
          border: 2px solid transparent;
          border-radius: var(--radius-lg);
          font-weight: 500;
          cursor: pointer;
          transition: all var(--transition-base);
        }

        .toggle-btn.active {
          background: var(--color-primary-100);
          border-color: var(--color-primary-500);
          color: var(--color-primary-700);
        }

        /* Generated Protocol */
        .protocol-header-card {
          display: flex;
          gap: var(--space-5);
          margin-bottom: var(--space-6);
        }

        .header-badge {
          width: 72px;
          height: 72px;
          background: linear-gradient(135deg, var(--color-primary-500), var(--color-primary-700));
          border-radius: var(--radius-xl);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          flex-shrink: 0;
        }

        .header-content {
          flex: 1;
        }

        .header-content h2 {
          margin: 0 0 var(--space-1);
          color: var(--color-primary-800);
        }

        .header-content .target {
          color: var(--text-secondary);
          margin: 0 0 var(--space-3);
        }

        .header-meta {
          display: flex;
          flex-wrap: wrap;
          gap: var(--space-4);
        }

        .header-meta span {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          font-size: var(--text-sm);
          color: var(--text-secondary);
        }

        .header-meta .evidence.strong {
          color: var(--color-evidence-1);
        }

        .approach-card {
          margin-bottom: var(--space-6);
        }

        .approach-card h3 {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          margin: 0 0 var(--space-3);
          color: var(--color-primary-700);
        }

        .approach-card p {
          margin: 0;
          color: var(--text-secondary);
          line-height: 1.7;
        }

        /* Steps */
        .steps-container h3 {
          margin-bottom: var(--space-4);
        }

        .step-card {
          margin-bottom: var(--space-5);
          border-left: 4px solid;
        }

        .step-header {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          margin-bottom: var(--space-4);
          flex-wrap: wrap;
        }

        .phase-badge {
          padding: var(--space-1) var(--space-3);
          border-radius: var(--radius-full);
          color: white;
          font-size: var(--text-sm);
          font-weight: 600;
        }

        .step-header h4 {
          flex: 1;
          margin: 0;
        }

        .step-header .duration {
          display: flex;
          align-items: center;
          gap: var(--space-1);
          font-size: var(--text-sm);
          color: var(--text-tertiary);
        }

        .step-section {
          margin-bottom: var(--space-4);
        }

        .step-section h5 {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          margin: 0 0 var(--space-3);
          font-size: var(--text-base);
          color: var(--color-primary-700);
        }

        .remedies-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }

        .remedy-item {
          padding: var(--space-3);
          background: var(--color-gray-50);
          border-radius: var(--radius-lg);
        }

        .remedy-name {
          margin-bottom: var(--space-2);
        }

        .remedy-name .scientific {
          font-style: italic;
          color: var(--text-tertiary);
          font-size: var(--text-sm);
          margin-left: var(--space-2);
        }

        .remedy-details {
          display: flex;
          flex-wrap: wrap;
          gap: var(--space-3);
          font-size: var(--text-sm);
          color: var(--text-secondary);
        }

        .evidence-tag {
          font-weight: 600;
        }

        .lifestyle-list {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .lifestyle-list li {
          padding: var(--space-2) 0;
          padding-left: var(--space-6);
          position: relative;
          color: var(--text-secondary);
        }

        .lifestyle-list li::before {
          content: '✓';
          position: absolute;
          left: 0;
          color: var(--color-primary-600);
        }

        .monitoring-note {
          display: flex;
          align-items: flex-start;
          gap: var(--space-2);
          padding: var(--space-3);
          background: #fef3c7;
          border-radius: var(--radius-lg);
          font-size: var(--text-sm);
          color: #92400e;
        }

        /* Safety Grid */
        .safety-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: var(--space-5);
          margin-bottom: var(--space-6);
        }

        .safety-card h4 {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          margin: 0 0 var(--space-3);
        }

        .safety-card.warning {
          background: #fffbeb;
          border-color: #f59e0b;
        }

        .safety-card.warning h4 {
          color: #b45309;
        }

        .safety-card.danger {
          background: #fef2f2;
          border-color: #ef4444;
        }

        .safety-card.danger h4 {
          color: #dc2626;
        }

        .safety-card.monitor {
          background: #eff6ff;
          border-color: #3b82f6;
        }

        .safety-card.monitor h4 {
          color: #2563eb;
        }

        .safety-card ul {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .safety-card ul li {
          padding: var(--space-2) 0;
          font-size: var(--text-sm);
          border-bottom: 1px solid rgba(0,0,0,0.05);
        }

        .safety-card ul li:last-child {
          border-bottom: none;
        }

        /* Actions */
        .protocol-actions {
          display: flex;
          gap: var(--space-4);
          justify-content: center;
        }

        .action-btn {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-4) var(--space-6);
          border-radius: var(--radius-lg);
          font-weight: 600;
          cursor: pointer;
          transition: all var(--transition-base);
        }

        .action-btn.primary {
          background: linear-gradient(135deg, var(--color-primary-600), var(--color-primary-700));
          color: white;
          border: none;
        }

        .action-btn.primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(34, 197, 94, 0.3);
        }

        .action-btn.secondary {
          background: white;
          color: var(--color-primary-700);
          border: 2px solid var(--color-primary-200);
        }

        .action-btn.secondary:hover {
          border-color: var(--color-primary-400);
          background: var(--color-primary-50);
        }

        /* States */
        .loading-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: var(--space-12);
          color: var(--color-primary-600);
        }

        .loading-state.large {
          padding: var(--space-16);
        }

        .loading-state h3 {
          margin: var(--space-4) 0 var(--space-2);
        }

        .loading-state p {
          color: var(--text-secondary);
        }

        .spin {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .empty-state, .error-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: var(--space-12);
          color: var(--text-tertiary);
        }

        .error-state {
          color: var(--color-warning);
        }

        .error-state h3 {
          color: var(--text-primary);
          margin: var(--space-4) 0 var(--space-2);
        }

        .retry-btn {
          margin-top: var(--space-4);
          padding: var(--space-3) var(--space-5);
          background: var(--color-primary-600);
          color: white;
          border: none;
          border-radius: var(--radius-lg);
          cursor: pointer;
        }

        @media (max-width: 768px) {
          .protocol-hero h1 {
            font-size: var(--text-3xl);
          }

          .protocol-header-card {
            flex-direction: column;
            text-align: center;
          }

          .header-badge {
            align-self: center;
          }

          .header-meta {
            justify-content: center;
          }

          .protocol-actions {
            flex-direction: column;
          }
        }
      `}</style>
        </div>
    );
}

export default ProtocolGeneratorPage;
