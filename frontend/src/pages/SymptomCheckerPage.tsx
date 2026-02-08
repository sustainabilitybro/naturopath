import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
    Activity,
    AlertTriangle,
    Sparkles,
    ChevronRight,
    Search,
    Stethoscope,
    Leaf,
    ShieldCheck,
    Info,
    X,
    Plus,
    Loader2
} from 'lucide-react';

// API base URL
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

interface SymptomInput {
    symptoms: string[];
    severity?: number;
    duration_hours?: number;
    body_area?: string;
    additional_context?: string;
}

interface ConditionMatch {
    condition_id: number;
    condition_name: string;
    category: string;
    match_score: number;
    matching_symptoms: string[];
    confidence: string;
    is_red_flag: boolean;
    recommended_action: string;
}

interface SymptomCheckResult {
    input_symptoms: string[];
    potential_conditions: ConditionMatch[];
    general_recommendations: string[];
    when_to_seek_care: string[];
    disclaimer: string;
}

interface RemedyRecommendation {
    remedy_id: number;
    remedy_name: string;
    scientific_name?: string;
    evidence_level: number;
    evidence_description: string;
    dosage?: string;
    mechanism?: string;
    safety_notes?: string;
    match_reason: string;
}

const BODY_AREAS = [
    'Head',
    'Chest',
    'Abdomen',
    'Back',
    'Arms',
    'Legs',
    'Skin',
    'General/Whole Body'
];

const COMMON_SYMPTOMS = [
    'Fatigue',
    'Headache',
    'Anxiety',
    'Sleep issues',
    'Muscle pain',
    'Joint pain',
    'Digestive issues',
    'Low mood',
    'Brain fog',
    'Inflammation'
];

function SymptomCheckerPage() {
    const [symptoms, setSymptoms] = useState<string[]>([]);
    const [currentSymptom, setCurrentSymptom] = useState('');
    const [severity, setSeverity] = useState<number>(5);
    const [bodyArea, setBodyArea] = useState<string>('');
    const [selectedCondition, setSelectedCondition] = useState<ConditionMatch | null>(null);

    // Symptom check mutation
    const symptomCheck = useMutation({
        mutationFn: async (input: SymptomInput): Promise<SymptomCheckResult> => {
            const response = await fetch(`${API_URL}/api/v1/symptom-checker`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(input)
            });
            if (!response.ok) throw new Error('Failed to check symptoms');
            return response.json();
        }
    });

    // Get remedies for selected condition
    const remediesQuery = useQuery({
        queryKey: ['condition-remedies', selectedCondition?.condition_id],
        queryFn: async (): Promise<RemedyRecommendation[]> => {
            if (!selectedCondition) return [];
            const response = await fetch(
                `${API_URL}/api/v1/symptom-checker/remedies/${selectedCondition.condition_id}`
            );
            if (!response.ok) throw new Error('Failed to fetch remedies');
            return response.json();
        },
        enabled: !!selectedCondition
    });

    const addSymptom = () => {
        if (currentSymptom.trim() && !symptoms.includes(currentSymptom.trim())) {
            setSymptoms([...symptoms, currentSymptom.trim()]);
            setCurrentSymptom('');
        }
    };

    const removeSymptom = (symptom: string) => {
        setSymptoms(symptoms.filter(s => s !== symptom));
    };

    const addQuickSymptom = (symptom: string) => {
        if (!symptoms.includes(symptom)) {
            setSymptoms([...symptoms, symptom]);
        }
    };

    const handleCheck = () => {
        if (symptoms.length === 0) return;

        symptomCheck.mutate({
            symptoms,
            severity,
            body_area: bodyArea || undefined
        });
    };

    const getConfidenceColor = (confidence: string) => {
        switch (confidence) {
            case 'high': return 'var(--color-evidence-1)';
            case 'moderate': return 'var(--color-evidence-3)';
            default: return 'var(--color-evidence-4)';
        }
    };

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

    return (
        <div className="symptom-checker-page">
            {/* Hero Section */}
            <section className="symptom-hero">
                <div className="symptom-hero-content">
                    <div className="hero-sparkle">
                        <Sparkles size={48} />
                    </div>
                    <h1>AI-Powered Symptom Checker</h1>
                    <p className="hero-subtitle">
                        Describe your symptoms and discover evidence-based natural remedies.
                        Our intelligent system matches your symptoms to conditions and provides
                        personalized recommendations.
                    </p>
                </div>
            </section>

            <div className="symptom-checker-container">
                {/* Input Section */}
                <section className="symptom-input-section">
                    <div className="glass-card input-card">
                        <div className="card-header">
                            <Stethoscope size={24} />
                            <h2>Describe Your Symptoms</h2>
                        </div>

                        {/* Symptom Input */}
                        <div className="symptom-input-group">
                            <div className="symptom-input-wrapper">
                                <input
                                    type="text"
                                    value={currentSymptom}
                                    onChange={(e) => setCurrentSymptom(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && addSymptom()}
                                    placeholder="Type a symptom (e.g., fatigue, headache, anxiety)..."
                                    className="symptom-input"
                                />
                                <button onClick={addSymptom} className="add-symptom-btn">
                                    <Plus size={20} />
                                </button>
                            </div>

                            {/* Quick Add */}
                            <div className="quick-symptoms">
                                <span className="quick-label">Quick add:</span>
                                {COMMON_SYMPTOMS.map(symptom => (
                                    <button
                                        key={symptom}
                                        onClick={() => addQuickSymptom(symptom)}
                                        className={`quick-symptom-tag ${symptoms.includes(symptom) ? 'active' : ''}`}
                                        disabled={symptoms.includes(symptom)}
                                    >
                                        {symptom}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Added Symptoms */}
                        {symptoms.length > 0 && (
                            <div className="added-symptoms">
                                <h3>Your Symptoms ({symptoms.length})</h3>
                                <div className="symptom-tags">
                                    {symptoms.map(symptom => (
                                        <span key={symptom} className="symptom-tag">
                                            {symptom}
                                            <button onClick={() => removeSymptom(symptom)} className="remove-tag">
                                                <X size={14} />
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Additional Options */}
                        <div className="additional-options">
                            <div className="option-group">
                                <label>Severity (1-10)</label>
                                <div className="severity-slider">
                                    <input
                                        type="range"
                                        min="1"
                                        max="10"
                                        value={severity}
                                        onChange={(e) => setSeverity(Number(e.target.value))}
                                        className="slider"
                                    />
                                    <span className="severity-value">{severity}</span>
                                </div>
                            </div>

                            <div className="option-group">
                                <label>Body Area (Optional)</label>
                                <select
                                    value={bodyArea}
                                    onChange={(e) => setBodyArea(e.target.value)}
                                    className="body-area-select"
                                >
                                    <option value="">Select area...</option>
                                    {BODY_AREAS.map(area => (
                                        <option key={area} value={area}>{area}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Check Button */}
                        <button
                            onClick={handleCheck}
                            disabled={symptoms.length === 0 || symptomCheck.isPending}
                            className="check-symptoms-btn"
                        >
                            {symptomCheck.isPending ? (
                                <>
                                    <Loader2 size={20} className="spin" />
                                    Analyzing...
                                </>
                            ) : (
                                <>
                                    <Search size={20} />
                                    Analyze Symptoms
                                </>
                            )}
                        </button>
                    </div>
                </section>

                {/* Results Section */}
                {symptomCheck.data && (
                    <section className="symptom-results-section">
                        {/* Potential Conditions */}
                        <div className="results-grid">
                            <div className="conditions-column">
                                <div className="glass-card">
                                    <div className="card-header">
                                        <Activity size={24} />
                                        <h2>Potential Conditions</h2>
                                    </div>

                                    {symptomCheck.data.potential_conditions.length === 0 ? (
                                        <div className="no-results">
                                            <Info size={48} />
                                            <p>No specific conditions matched your symptoms. Try adding more details or different symptom descriptions.</p>
                                        </div>
                                    ) : (
                                        <div className="conditions-list">
                                            {symptomCheck.data.potential_conditions.map((condition) => (
                                                <button
                                                    key={condition.condition_id}
                                                    onClick={() => setSelectedCondition(condition)}
                                                    className={`condition-card ${selectedCondition?.condition_id === condition.condition_id ? 'selected' : ''
                                                        } ${condition.is_red_flag ? 'red-flag' : ''}`}
                                                >
                                                    <div className="condition-header">
                                                        <h3>{condition.condition_name}</h3>
                                                        {condition.is_red_flag && (
                                                            <span className="red-flag-badge">
                                                                <AlertTriangle size={14} />
                                                                Seek Care
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div className="condition-meta">
                                                        <span
                                                            className="confidence-badge"
                                                            style={{
                                                                backgroundColor: `${getConfidenceColor(condition.confidence)}20`,
                                                                color: getConfidenceColor(condition.confidence)
                                                            }}
                                                        >
                                                            {Math.round(condition.match_score * 100)}% Match
                                                        </span>
                                                        <span className="category-badge">{condition.category}</span>
                                                    </div>

                                                    <div className="matching-symptoms">
                                                        <span>Matching: </span>
                                                        {condition.matching_symptoms.slice(0, 3).join(', ')}
                                                        {condition.matching_symptoms.length > 3 && `... +${condition.matching_symptoms.length - 3} more`}
                                                    </div>

                                                    <ChevronRight size={20} className="chevron" />
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Recommendations */}
                                <div className="glass-card recommendations-card">
                                    <div className="card-header">
                                        <ShieldCheck size={24} />
                                        <h3>General Recommendations</h3>
                                    </div>
                                    <ul className="recommendations-list">
                                        {symptomCheck.data.general_recommendations.map((rec, i) => (
                                            <li key={i}>{rec}</li>
                                        ))}
                                    </ul>
                                </div>

                                {/* When to Seek Care */}
                                <div className="glass-card warning-card">
                                    <div className="card-header">
                                        <AlertTriangle size={24} />
                                        <h3>When to Seek Professional Care</h3>
                                    </div>
                                    <ul className="warning-list">
                                        {symptomCheck.data.when_to_seek_care.map((warning, i) => (
                                            <li key={i}>{warning}</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>

                            {/* Remedies Panel */}
                            <div className="remedies-column">
                                {selectedCondition ? (
                                    <div className="glass-card remedies-card">
                                        <div className="card-header">
                                            <Leaf size={24} />
                                            <div>
                                                <h2>Natural Remedies</h2>
                                                <p className="header-subtitle">For {selectedCondition.condition_name}</p>
                                            </div>
                                        </div>

                                        {remediesQuery.isLoading ? (
                                            <div className="loading-state">
                                                <Loader2 size={32} className="spin" />
                                                <p>Loading remedies...</p>
                                            </div>
                                        ) : remediesQuery.data && remediesQuery.data.length > 0 ? (
                                            <div className="remedies-list">
                                                {remediesQuery.data.map((remedy) => (
                                                    <div key={remedy.remedy_id} className="remedy-card">
                                                        <div className="remedy-header">
                                                            <div>
                                                                <h4>{remedy.remedy_name}</h4>
                                                                {remedy.scientific_name && (
                                                                    <span className="scientific-name">{remedy.scientific_name}</span>
                                                                )}
                                                            </div>
                                                            <span
                                                                className="evidence-badge"
                                                                style={{
                                                                    backgroundColor: `${getEvidenceColor(remedy.evidence_level)}20`,
                                                                    color: getEvidenceColor(remedy.evidence_level)
                                                                }}
                                                            >
                                                                Level {remedy.evidence_level}
                                                            </span>
                                                        </div>

                                                        <p className="evidence-desc">{remedy.evidence_description}</p>

                                                        {remedy.dosage && (
                                                            <div className="remedy-detail">
                                                                <strong>Dosage:</strong> {remedy.dosage}
                                                            </div>
                                                        )}

                                                        {remedy.mechanism && (
                                                            <div className="remedy-detail">
                                                                <strong>How it works:</strong> {remedy.mechanism}
                                                            </div>
                                                        )}

                                                        {remedy.safety_notes && (
                                                            <div className="remedy-safety">
                                                                <ShieldCheck size={14} />
                                                                {remedy.safety_notes}
                                                            </div>
                                                        )}

                                                        <a
                                                            href={`/remedy/${remedy.remedy_id}`}
                                                            className="view-remedy-link"
                                                        >
                                                            View Full Details <ChevronRight size={16} />
                                                        </a>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="no-results">
                                                <Leaf size={48} />
                                                <p>No specific remedies found for this condition. Try browsing our encyclopedia.</p>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="glass-card select-condition-prompt">
                                        <Leaf size={64} className="prompt-icon" />
                                        <h3>Select a Condition</h3>
                                        <p>Click on a condition from the list to see recommended natural remedies.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Disclaimer */}
                        <div className="disclaimer-banner">
                            <Info size={20} />
                            <p>{symptomCheck.data.disclaimer}</p>
                        </div>
                    </section>
                )}
            </div>

            <style>{`
        .symptom-checker-page {
          min-height: 100vh;
          background: linear-gradient(135deg, var(--bg-primary) 0%, var(--color-primary-50) 100%);
        }

        .symptom-hero {
          background: linear-gradient(135deg, var(--color-primary-700) 0%, var(--color-primary-900) 100%);
          padding: var(--space-16) var(--space-6);
          text-align: center;
          position: relative;
          overflow: hidden;
        }

        .symptom-hero::before {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at 30% 70%, rgba(255,255,255,0.1) 0%, transparent 50%);
        }

        .symptom-hero-content {
          max-width: 800px;
          margin: 0 auto;
          position: relative;
          z-index: 1;
        }

        .hero-sparkle {
          display: inline-flex;
          padding: var(--space-4);
          background: rgba(255,255,255,0.15);
          border-radius: var(--radius-full);
          margin-bottom: var(--space-6);
          color: var(--color-accent-400);
          animation: pulse 2s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.05); opacity: 0.9; }
        }

        .symptom-hero h1 {
          color: white;
          font-size: var(--text-4xl);
          margin-bottom: var(--space-4);
        }

        .hero-subtitle {
          color: rgba(255,255,255,0.85);
          font-size: var(--text-lg);
          max-width: 600px;
          margin: 0 auto;
          line-height: 1.7;
        }

        .symptom-checker-container {
          max-width: 1400px;
          margin: 0 auto;
          padding: var(--space-8) var(--space-6);
        }

        .glass-card {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.3);
          border-radius: var(--radius-xl);
          padding: var(--space-6);
          box-shadow: var(--shadow-lg);
        }

        .card-header {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          margin-bottom: var(--space-6);
          color: var(--color-primary-700);
        }

        .card-header h2, .card-header h3 {
          margin: 0;
          font-size: var(--text-xl);
        }

        .header-subtitle {
          font-size: var(--text-sm);
          color: var(--text-secondary);
          margin: 0;
        }

        .symptom-input-section {
          margin-bottom: var(--space-8);
        }

        .input-card {
          max-width: 900px;
          margin: 0 auto;
        }

        .symptom-input-group {
          margin-bottom: var(--space-6);
        }

        .symptom-input-wrapper {
          display: flex;
          gap: var(--space-2);
        }

        .symptom-input {
          flex: 1;
          padding: var(--space-4) var(--space-5);
          border: 2px solid var(--color-gray-200);
          border-radius: var(--radius-lg);
          font-size: var(--text-base);
          transition: all var(--transition-base);
        }

        .symptom-input:focus {
          outline: none;
          border-color: var(--color-primary-500);
          box-shadow: 0 0 0 4px rgba(34, 197, 94, 0.1);
        }

        .add-symptom-btn {
          padding: var(--space-4);
          background: var(--color-primary-600);
          color: white;
          border: none;
          border-radius: var(--radius-lg);
          cursor: pointer;
          transition: all var(--transition-base);
        }

        .add-symptom-btn:hover {
          background: var(--color-primary-700);
          transform: scale(1.05);
        }

        .quick-symptoms {
          display: flex;
          flex-wrap: wrap;
          gap: var(--space-2);
          margin-top: var(--space-4);
          align-items: center;
        }

        .quick-label {
          font-size: var(--text-sm);
          color: var(--text-secondary);
        }

        .quick-symptom-tag {
          padding: var(--space-1) var(--space-3);
          background: var(--color-gray-100);
          border: 1px solid var(--color-gray-200);
          border-radius: var(--radius-full);
          font-size: var(--text-sm);
          cursor: pointer;
          transition: all var(--transition-base);
        }

        .quick-symptom-tag:hover:not(:disabled) {
          background: var(--color-primary-100);
          border-color: var(--color-primary-300);
        }

        .quick-symptom-tag.active,
        .quick-symptom-tag:disabled {
          background: var(--color-primary-100);
          border-color: var(--color-primary-300);
          color: var(--color-primary-700);
          opacity: 0.6;
        }

        .added-symptoms {
          margin-bottom: var(--space-6);
        }

        .added-symptoms h3 {
          font-size: var(--text-base);
          color: var(--text-secondary);
          margin-bottom: var(--space-3);
        }

        .symptom-tags {
          display: flex;
          flex-wrap: wrap;
          gap: var(--space-2);
        }

        .symptom-tag {
          display: inline-flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-2) var(--space-4);
          background: linear-gradient(135deg, var(--color-primary-500), var(--color-primary-600));
          color: white;
          border-radius: var(--radius-full);
          font-size: var(--text-sm);
          animation: slideIn 0.3s ease-out;
        }

        @keyframes slideIn {
          from { transform: scale(0.8); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }

        .remove-tag {
          background: rgba(255,255,255,0.2);
          border: none;
          border-radius: 50%;
          width: 20px;
          height: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: white;
          transition: background var(--transition-fast);
        }

        .remove-tag:hover {
          background: rgba(255,255,255,0.4);
        }

        .additional-options {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: var(--space-6);
          margin-bottom: var(--space-6);
        }

        .option-group label {
          display: block;
          font-size: var(--text-sm);
          font-weight: 500;
          color: var(--text-secondary);
          margin-bottom: var(--space-2);
        }

        .severity-slider {
          display: flex;
          align-items: center;
          gap: var(--space-4);
        }

        .slider {
          flex: 1;
          height: 6px;
          -webkit-appearance: none;
          background: var(--color-gray-200);
          border-radius: var(--radius-full);
          outline: none;
        }

        .slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 20px;
          height: 20px;
          background: var(--color-primary-600);
          border-radius: 50%;
          cursor: pointer;
          box-shadow: var(--shadow-md);
        }

        .severity-value {
          font-weight: 600;
          min-width: 30px;
          text-align: center;
        }

        .body-area-select {
          width: 100%;
          padding: var(--space-3) var(--space-4);
          border: 2px solid var(--color-gray-200);
          border-radius: var(--radius-lg);
          font-size: var(--text-base);
          background: white;
        }

        .check-symptoms-btn {
          width: 100%;
          padding: var(--space-4) var(--space-6);
          background: linear-gradient(135deg, var(--color-primary-600), var(--color-primary-700));
          color: white;
          border: none;
          border-radius: var(--radius-lg);
          font-size: var(--text-lg);
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: var(--space-3);
          transition: all var(--transition-base);
        }

        .check-symptoms-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(34, 197, 94, 0.3);
        }

        .check-symptoms-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .spin {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        /* Results Section */
        .symptom-results-section {
          margin-top: var(--space-8);
        }

        .results-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: var(--space-6);
        }

        @media (max-width: 1024px) {
          .results-grid {
            grid-template-columns: 1fr;
          }
        }

        .conditions-column {
          display: flex;
          flex-direction: column;
          gap: var(--space-6);
        }

        .conditions-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }

        .condition-card {
          display: block;
          width: 100%;
          text-align: left;
          padding: var(--space-4);
          background: var(--color-gray-50);
          border: 2px solid transparent;
          border-radius: var(--radius-lg);
          cursor: pointer;
          transition: all var(--transition-base);
          position: relative;
        }

        .condition-card:hover {
          background: var(--color-primary-50);
          border-color: var(--color-primary-200);
        }

        .condition-card.selected {
          background: var(--color-primary-50);
          border-color: var(--color-primary-500);
        }

        .condition-card.red-flag {
          background: #fef2f2;
        }

        .condition-card.red-flag:hover {
          border-color: #fca5a5;
        }

        .condition-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: var(--space-2);
        }

        .condition-header h3 {
          font-size: var(--text-base);
          margin: 0;
        }

        .red-flag-badge {
          display: inline-flex;
          align-items: center;
          gap: var(--space-1);
          padding: var(--space-1) var(--space-2);
          background: #fee2e2;
          color: #dc2626;
          border-radius: var(--radius-sm);
          font-size: var(--text-xs);
          font-weight: 600;
        }

        .condition-meta {
          display: flex;
          gap: var(--space-2);
          margin-bottom: var(--space-2);
        }

        .confidence-badge,
        .category-badge {
          padding: var(--space-1) var(--space-2);
          border-radius: var(--radius-sm);
          font-size: var(--text-xs);
          font-weight: 500;
        }

        .category-badge {
          background: var(--color-gray-100);
          color: var(--text-secondary);
        }

        .matching-symptoms {
          font-size: var(--text-sm);
          color: var(--text-secondary);
        }

        .chevron {
          position: absolute;
          right: var(--space-4);
          top: 50%;
          transform: translateY(-50%);
          color: var(--color-gray-400);
          transition: transform var(--transition-fast);
        }

        .condition-card:hover .chevron,
        .condition-card.selected .chevron {
          transform: translateY(-50%) translateX(4px);
          color: var(--color-primary-600);
        }

        .recommendations-card ul,
        .warning-card ul {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .recommendations-list li {
          padding: var(--space-2) 0;
          padding-left: var(--space-6);
          position: relative;
          border-bottom: 1px solid var(--color-gray-100);
        }

        .recommendations-list li:last-child {
          border-bottom: none;
        }

        .recommendations-list li::before {
          content: '✓';
          position: absolute;
          left: 0;
          color: var(--color-primary-600);
        }

        .warning-card {
          background: rgba(254, 243, 199, 0.5);
          border-color: var(--color-accent-400);
        }

        .warning-card .card-header {
          color: var(--color-accent-500);
        }

        .warning-list li {
          padding: var(--space-2) 0;
          padding-left: var(--space-6);
          position: relative;
        }

        .warning-list li::before {
          content: '⚠';
          position: absolute;
          left: 0;
        }

        /* Remedies Panel */
        .remedies-card {
          position: sticky;
          top: var(--space-6);
        }

        .select-condition-prompt {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          min-height: 400px;
        }

        .prompt-icon {
          color: var(--color-gray-300);
          margin-bottom: var(--space-4);
        }

        .select-condition-prompt h3 {
          color: var(--text-secondary);
          margin-bottom: var(--space-2);
        }

        .select-condition-prompt p {
          color: var(--text-tertiary);
        }

        .loading-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: var(--space-8);
          color: var(--color-primary-600);
        }

        .loading-state p {
          margin-top: var(--space-3);
          color: var(--text-secondary);
        }

        .no-results {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: var(--space-8);
          text-align: center;
          color: var(--text-tertiary);
        }

        .no-results svg {
          margin-bottom: var(--space-4);
          opacity: 0.5;
        }

        .remedies-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }

        .remedy-card {
          padding: var(--space-4);
          background: var(--color-gray-50);
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-gray-100);
          transition: all var(--transition-base);
        }

        .remedy-card:hover {
          border-color: var(--color-primary-200);
          box-shadow: var(--shadow-md);
        }

        .remedy-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: var(--space-3);
        }

        .remedy-header h4 {
          font-size: var(--text-base);
          margin: 0;
        }

        .scientific-name {
          display: block;
          font-size: var(--text-sm);
          color: var(--text-tertiary);
          font-style: italic;
        }

        .evidence-badge {
          padding: var(--space-1) var(--space-2);
          border-radius: var(--radius-sm);
          font-size: var(--text-xs);
          font-weight: 600;
        }

        .evidence-desc {
          font-size: var(--text-sm);
          color: var(--text-secondary);
          margin-bottom: var(--space-3);
        }

        .remedy-detail {
          font-size: var(--text-sm);
          margin-bottom: var(--space-2);
        }

        .remedy-detail strong {
          color: var(--text-primary);
        }

        .remedy-safety {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          font-size: var(--text-sm);
          color: var(--color-primary-700);
          background: var(--color-primary-50);
          padding: var(--space-2) var(--space-3);
          border-radius: var(--radius-md);
          margin: var(--space-3) 0;
        }

        .view-remedy-link {
          display: inline-flex;
          align-items: center;
          gap: var(--space-1);
          color: var(--color-primary-600);
          font-size: var(--text-sm);
          font-weight: 500;
          text-decoration: none;
          transition: gap var(--transition-fast);
        }

        .view-remedy-link:hover {
          gap: var(--space-2);
        }

        /* Disclaimer */
        .disclaimer-banner {
          display: flex;
          align-items: flex-start;
          gap: var(--space-3);
          margin-top: var(--space-8);
          padding: var(--space-4) var(--space-5);
          background: var(--color-gray-100);
          border-radius: var(--radius-lg);
          border-left: 4px solid var(--color-gray-400);
        }

        .disclaimer-banner svg {
          color: var(--color-gray-500);
          flex-shrink: 0;
        }

        .disclaimer-banner p {
          font-size: var(--text-sm);
          color: var(--text-secondary);
          margin: 0;
          line-height: 1.6;
        }

        @media (max-width: 768px) {
          .symptom-hero h1 {
            font-size: var(--text-3xl);
          }

          .additional-options {
            grid-template-columns: 1fr;
          }

          .results-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
        </div>
    );
}

export default SymptomCheckerPage;
