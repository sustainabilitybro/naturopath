import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import {
  BookOpen,
  Search,
  Leaf,
  ShieldCheck,
  ChevronRight,
  ChevronDown,
  AlertTriangle,
  Loader2,
  ArrowLeft,
  Sparkles,
  Beaker,
  Heart,
  Brain,
  FlaskConical,
  Info
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

interface ConditionSummary {
  id: number;
  name: string;
  category: string;
  description?: string;
  remedy_count: number;
  has_protocols: boolean;
}

interface RemedyForCondition {
  id: number;
  organism_name: string;
  scientific_name?: string;
  evidence_level: number;
  mechanism?: string;
  active_compounds?: string[];
  dosage?: string;
  preparation?: string;
  safety_notes?: string[];
  contraindications?: string[];
}

interface ConditionDetail {
  id: number;
  name: string;
  category: string;
  description: string;
  pathophysiology?: string;
  conventional_approach?: string;
  holistic_approach: string;
  remedies: RemedyForCondition[];
  lifestyle_recommendations: string[];
  dietary_considerations: string[];
  monitoring_markers: string[];
  warning_signs: string[];
  protocol_count: number;
}

function EncyclopediaPage() {
  const { conditionId } = useParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [expandedRemedy, setExpandedRemedy] = useState<number | null>(null);

  // Fetch conditions list
  const conditionsQuery = useQuery({
    queryKey: ['encyclopedia-conditions', searchQuery, selectedCategory],
    queryFn: async (): Promise<{ conditions: ConditionSummary[]; total: number }> => {
      const params = new URLSearchParams();
      if (searchQuery) params.set('search', searchQuery);
      if (selectedCategory) params.set('category', selectedCategory);
      params.set('limit', '50');

      const response = await fetch(`${API_URL}/api/v1/encyclopedia/conditions?${params}`);
      if (!response.ok) throw new Error('Failed to fetch conditions');
      return response.json();
    },
    enabled: !conditionId
  });

  // Fetch condition detail
  const conditionDetailQuery = useQuery({
    queryKey: ['encyclopedia-condition', conditionId],
    queryFn: async (): Promise<ConditionDetail> => {
      const response = await fetch(`${API_URL}/api/v1/encyclopedia/conditions/${conditionId}`);
      if (!response.ok) throw new Error('Failed to fetch condition details');
      return response.json();
    },
    enabled: !!conditionId
  });

  const categories = [
    { id: 'psychiatric', label: 'Mental Health', icon: Brain, color: '#8b5cf6' },
    { id: 'autoimmune', label: 'Autoimmune', icon: ShieldCheck, color: '#f59e0b' },
    { id: 'digestive', label: 'Digestive', icon: FlaskConical, color: '#10b981' },
    { id: 'cardiovascular', label: 'Cardiovascular', icon: Heart, color: '#ef4444' },
    { id: 'metabolic', label: 'Metabolic', icon: Beaker, color: '#3b82f6' },
    { id: 'neurological', label: 'Neurological', icon: Sparkles, color: '#ec4899' },
  ];

  const getEvidenceInfo = (level: number) => {
    const evidenceMap: Record<number, { label: string; color: string; description: string }> = {
      1: { label: 'Strong', color: 'var(--color-evidence-1)', description: 'Multiple RCTs with consistent results' },
      2: { label: 'Moderate', color: 'var(--color-evidence-2)', description: 'Single RCT or multiple studies' },
      3: { label: 'Preliminary', color: 'var(--color-evidence-3)', description: 'Clinical observations and pilot studies' },
      4: { label: 'Traditional', color: 'var(--color-evidence-4)', description: 'Traditional use with limited studies' },
      5: { label: 'Emerging', color: 'var(--color-evidence-5)', description: 'Laboratory research, needs clinical trials' }
    };
    return evidenceMap[level] || evidenceMap[5];
  };

  const getCategoryIcon = (categoryId: string) => {
    const cat = categories.find(c => c.id === categoryId);
    return cat ? cat.icon : BookOpen;
  };

  const getCategoryColor = (categoryId: string) => {
    const cat = categories.find(c => c.id === categoryId);
    return cat ? cat.color : 'var(--color-primary-600)';
  };

  // Detail View
  if (conditionId) {
    return (
      <div className="encyclopedia-page">
        <div className="detail-view">
          {conditionDetailQuery.isLoading ? (
            <div className="loading-state">
              <Loader2 size={48} className="spin" />
              <p>Loading condition details...</p>
            </div>
          ) : conditionDetailQuery.data ? (
            <>
              {/* Header */}
              <header className="detail-header" style={{
                background: `linear-gradient(135deg, ${getCategoryColor(conditionDetailQuery.data.category)}cc, ${getCategoryColor(conditionDetailQuery.data.category)})`
              }}>
                <div className="header-content">
                  <Link to="/encyclopedia" className="back-link">
                    <ArrowLeft size={20} />
                    Back to Encyclopedia
                  </Link>
                  <div className="header-main">
                    <div className="category-badge">
                      {conditionDetailQuery.data.category.replace('_', ' ')}
                    </div>
                    <h1>{conditionDetailQuery.data.name}</h1>
                    <div className="header-stats">
                      <span><Leaf size={18} /> {conditionDetailQuery.data.remedies.length} Natural Interventions</span>
                      {conditionDetailQuery.data.protocol_count > 0 && (
                        <span><BookOpen size={18} /> {conditionDetailQuery.data.protocol_count} Protocols Available</span>
                      )}
                    </div>
                  </div>
                </div>
              </header>

              {/* Content */}
              <div className="detail-content">
                {/* Overview */}
                <section className="content-section glass-card">
                  <h2>Overview</h2>
                  <p className="description">{conditionDetailQuery.data.description}</p>

                  {conditionDetailQuery.data.pathophysiology && (
                    <div className="subsection">
                      <h3>Pathophysiology</h3>
                      <p>{conditionDetailQuery.data.pathophysiology}</p>
                    </div>
                  )}
                </section>

                {/* Holistic Approach */}
                <section className="content-section glass-card approach-section">
                  <h2><Sparkles size={24} /> Holistic Approach</h2>
                  <p>{conditionDetailQuery.data.holistic_approach}</p>

                  {conditionDetailQuery.data.conventional_approach && (
                    <div className="comparison-box">
                      <h4>Conventional Approach (for reference)</h4>
                      <p>{conditionDetailQuery.data.conventional_approach}</p>
                    </div>
                  )}
                </section>

                {/* Natural Remedies */}
                <section className="content-section glass-card remedies-section">
                  <h2><Leaf size={24} /> Natural Interventions</h2>
                  <p className="section-intro">
                    Evidence-graded natural remedies for managing this condition
                  </p>

                  <div className="remedies-list">
                    {conditionDetailQuery.data.remedies.map((remedy) => {
                      const evidence = getEvidenceInfo(remedy.evidence_level);
                      const isExpanded = expandedRemedy === remedy.id;

                      return (
                        <div
                          key={remedy.id}
                          className={`remedy-card ${isExpanded ? 'expanded' : ''}`}
                        >
                          <button
                            className="remedy-header"
                            onClick={() => setExpandedRemedy(isExpanded ? null : remedy.id)}
                          >
                            <div className="remedy-main">
                              <h3>{remedy.organism_name}</h3>
                              {remedy.scientific_name && (
                                <span className="scientific">{remedy.scientific_name}</span>
                              )}
                            </div>
                            <span
                              className="evidence-badge"
                              style={{
                                background: `${evidence.color}15`,
                                color: evidence.color
                              }}
                            >
                              Level {remedy.evidence_level} · {evidence.label}
                            </span>
                            <ChevronDown
                              size={20}
                              className={`expand-icon ${isExpanded ? 'rotated' : ''}`}
                            />
                          </button>

                          {isExpanded && (
                            <div className="remedy-details">
                              {remedy.mechanism && (
                                <div className="detail-block">
                                  <h4><Brain size={16} /> Mechanism of Action</h4>
                                  <p>{remedy.mechanism}</p>
                                </div>
                              )}

                              {remedy.active_compounds && remedy.active_compounds.length > 0 && (
                                <div className="detail-block">
                                  <h4><Beaker size={16} /> Active Compounds</h4>
                                  <div className="compound-tags">
                                    {remedy.active_compounds.map((compound, i) => (
                                      <span key={i} className="compound-tag">{compound}</span>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {remedy.dosage && (
                                <div className="detail-block dosage">
                                  <h4>Dosage</h4>
                                  <p>{remedy.dosage}</p>
                                  {remedy.preparation && (
                                    <p className="prep">Preparation: {remedy.preparation}</p>
                                  )}
                                </div>
                              )}

                              {remedy.safety_notes && remedy.safety_notes.length > 0 && (
                                <div className="detail-block safety">
                                  <h4><ShieldCheck size={16} /> Safety Notes</h4>
                                  <ul>
                                    {remedy.safety_notes.map((note, i) => (
                                      <li key={i}>{note}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              {remedy.contraindications && remedy.contraindications.length > 0 && (
                                <div className="detail-block warning">
                                  <h4><AlertTriangle size={16} /> Contraindications</h4>
                                  <ul>
                                    {remedy.contraindications.map((contra, i) => (
                                      <li key={i}>{contra}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              <div className="evidence-detail">
                                <Info size={14} />
                                <span>{evidence.description}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Lifestyle Grid */}
                <div className="lifestyle-grid">
                  {/* Lifestyle Recommendations */}
                  {conditionDetailQuery.data.lifestyle_recommendations.length > 0 && (
                    <section className="content-section glass-card">
                      <h2><Heart size={22} /> Lifestyle Modifications</h2>
                      <ul className="check-list">
                        {conditionDetailQuery.data.lifestyle_recommendations.map((rec, i) => (
                          <li key={i}>{rec}</li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {/* Dietary Considerations */}
                  {conditionDetailQuery.data.dietary_considerations.length > 0 && (
                    <section className="content-section glass-card">
                      <h2><FlaskConical size={22} /> Dietary Considerations</h2>
                      <ul className="check-list diet">
                        {conditionDetailQuery.data.dietary_considerations.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </section>
                  )}
                </div>

                {/* Monitoring & Warnings */}
                <div className="safety-grid">
                  {conditionDetailQuery.data.monitoring_markers.length > 0 && (
                    <section className="content-section glass-card monitor-card">
                      <h2>Monitoring Markers</h2>
                      <ul>
                        {conditionDetailQuery.data.monitoring_markers.map((marker, i) => (
                          <li key={i}>{marker}</li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {conditionDetailQuery.data.warning_signs.length > 0 && (
                    <section className="content-section glass-card warning-card">
                      <h2><AlertTriangle size={20} /> When to Seek Medical Help</h2>
                      <ul>
                        {conditionDetailQuery.data.warning_signs.map((sign, i) => (
                          <li key={i}>{sign}</li>
                        ))}
                      </ul>
                    </section>
                  )}
                </div>

                {/* Actions */}
                {conditionDetailQuery.data.protocol_count > 0 && (
                  <section className="actions-section">
                    <Link
                      to={`/protocols?condition=${conditionId}`}
                      className="action-btn primary"
                    >
                      <BookOpen size={20} />
                      View Treatment Protocols
                      <ChevronRight size={20} />
                    </Link>
                  </section>
                )}
              </div>
            </>
          ) : (
            <div className="error-state">
              <AlertTriangle size={48} />
              <h3>Condition Not Found</h3>
              <Link to="/encyclopedia" className="back-btn">
                Return to Encyclopedia
              </Link>
            </div>
          )}
        </div>

        <style>{detailStyles}</style>
      </div>
    );
  }

  // List View
  return (
    <div className="encyclopedia-page">
      {/* Hero */}
      <section className="encyclopedia-hero">
        <div className="hero-content">
          <div className="hero-badge">
            <BookOpen size={36} />
          </div>
          <h1>Condition Encyclopedia</h1>
          <p>
            Comprehensive, evidence-based information on health conditions
            and their natural treatment approaches
          </p>
        </div>
      </section>

      <div className="encyclopedia-container">
        {/* Search */}
        <section className="search-section">
          <div className="search-bar">
            <Search size={22} />
            <input
              type="text"
              placeholder="Search conditions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </section>

        {/* Categories */}
        <section className="categories-section">
          <div className="categories-grid">
            <button
              className={`category-card ${!selectedCategory ? 'active' : ''}`}
              onClick={() => setSelectedCategory('')}
            >
              <div className="cat-icon" style={{ background: 'var(--color-gray-200)' }}>
                <BookOpen size={24} />
              </div>
              <span>All Categories</span>
            </button>
            {categories.map(cat => {
              const IconComponent = cat.icon;
              return (
                <button
                  key={cat.id}
                  className={`category-card ${selectedCategory === cat.id ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat.id)}
                  style={{ '--cat-color': cat.color } as React.CSSProperties}
                >
                  <div className="cat-icon" style={{ background: `${cat.color}20`, color: cat.color }}>
                    <IconComponent size={24} />
                  </div>
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Conditions List */}
        <section className="conditions-section">
          {conditionsQuery.isLoading ? (
            <div className="loading-state">
              <Loader2 size={40} className="spin" />
              <p>Loading conditions...</p>
            </div>
          ) : conditionsQuery.data?.conditions && conditionsQuery.data.conditions.length > 0 ? (
            <>
              <div className="results-header">
                <span className="results-count">{conditionsQuery.data.total} conditions found</span>
              </div>
              <div className="conditions-grid">
                {conditionsQuery.data.conditions.map(condition => {
                  const IconComponent = getCategoryIcon(condition.category);
                  return (
                    <Link
                      key={condition.id}
                      to={`/encyclopedia/${condition.id}`}
                      className="condition-card"
                    >
                      <div
                        className="card-accent"
                        style={{ background: getCategoryColor(condition.category) }}
                      />
                      <div className="card-content">
                        <div className="card-icon">
                          <IconComponent size={20} />
                        </div>
                        <h3>{condition.name}</h3>
                        {condition.description && (
                          <p className="description">{condition.description.slice(0, 100)}...</p>
                        )}
                        <div className="card-footer">
                          <span className="category">{condition.category.replace('_', ' ')}</span>
                          <span className="remedies">
                            <Leaf size={14} /> {condition.remedy_count} remedies
                          </span>
                          {condition.has_protocols && (
                            <span className="protocols-badge">Protocols</span>
                          )}
                        </div>
                      </div>
                      <ChevronRight size={20} className="card-arrow" />
                    </Link>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="empty-state">
              <Search size={64} />
              <h3>No Conditions Found</h3>
              <p>Try adjusting your search or categories</p>
              <button onClick={() => { setSearchQuery(''); setSelectedCategory(''); }}>
                Clear Filters
              </button>
            </div>
          )}
        </section>
      </div>

      <style>{listStyles}</style>
    </div>
  );
}

const listStyles = `
  .encyclopedia-page {
    min-height: 100vh;
    background: linear-gradient(180deg, #f0fdf4 0%, var(--bg-primary) 25%);
  }

  .encyclopedia-hero {
    background: linear-gradient(135deg, #166534 0%, #14532d 100%);
    padding: var(--space-16) var(--space-6);
    text-align: center;
    color: white;
  }

  .hero-content {
    max-width: 700px;
    margin: 0 auto;
  }

  .hero-badge {
    display: inline-flex;
    padding: var(--space-4);
    background: rgba(255,255,255,0.15);
    border-radius: var(--radius-xl);
    margin-bottom: var(--space-5);
  }

  .encyclopedia-hero h1 {
    color: white;
    font-size: var(--text-4xl);
    margin-bottom: var(--space-3);
  }

  .encyclopedia-hero p {
    font-size: var(--text-lg);
    opacity: 0.9;
  }

  .encyclopedia-container {
    max-width: 1200px;
    margin: 0 auto;
    padding: var(--space-8) var(--space-6);
  }

  .search-section {
    margin-bottom: var(--space-6);
  }

  .search-bar {
    display: flex;
    align-items: center;
    gap: var(--space-4);
    padding: var(--space-4) var(--space-6);
    background: white;
    border: 2px solid var(--color-gray-200);
    border-radius: var(--radius-2xl);
    box-shadow: var(--shadow-md);
    transition: border-color var(--transition-base);
  }

  .search-bar:focus-within {
    border-color: var(--color-primary-400);
  }

  .search-bar svg {
    color: var(--color-gray-400);
  }

  .search-bar input {
    flex: 1;
    border: none;
    outline: none;
    font-size: var(--text-lg);
    background: transparent;
  }

  .categories-section {
    margin-bottom: var(--space-8);
  }

  .categories-grid {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
    justify-content: center;
  }

  .category-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-4);
    background: white;
    border: 2px solid var(--color-gray-200);
    border-radius: var(--radius-xl);
    min-width: 100px;
    cursor: pointer;
    transition: all var(--transition-base);
  }

  .category-card:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-md);
  }

  .category-card.active {
    border-color: var(--cat-color, var(--color-primary-500));
    background: linear-gradient(to bottom, white, var(--color-primary-50));
  }

  .cat-icon {
    width: 48px;
    height: 48px;
    border-radius: var(--radius-lg);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .category-card span {
    font-size: var(--text-sm);
    font-weight: 500;
    color: var(--text-secondary);
  }

  .category-card.active span {
    color: var(--text-primary);
  }

  .results-header {
    margin-bottom: var(--space-4);
  }

  .results-count {
    font-size: var(--text-sm);
    color: var(--text-tertiary);
  }

  .conditions-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
    gap: var(--space-5);
  }

  .condition-card {
    display: flex;
    align-items: center;
    gap: var(--space-4);
    padding: var(--space-5);
    background: white;
    border: 1px solid var(--color-gray-200);
    border-radius: var(--radius-xl);
    text-decoration: none;
    color: inherit;
    position: relative;
    overflow: hidden;
    transition: all var(--transition-base);
  }

  .condition-card:hover {
    border-color: var(--color-primary-300);
    box-shadow: var(--shadow-lg);
    transform: translateY(-2px);
  }

  .card-accent {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 4px;
  }

  .card-content {
    flex: 1;
    padding-left: var(--space-2);
  }

  .card-icon {
    width: 36px;
    height: 36px;
    background: var(--color-primary-100);
    color: var(--color-primary-600);
    border-radius: var(--radius-md);
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: var(--space-2);
  }

  .condition-card h3 {
    margin: 0 0 var(--space-2);
    font-size: var(--text-lg);
  }

  .condition-card .description {
    font-size: var(--text-sm);
    color: var(--text-tertiary);
    margin: 0 0 var(--space-3);
    line-height: 1.5;
  }

  .card-footer {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    font-size: var(--text-xs);
  }

  .card-footer .category {
    background: var(--color-gray-100);
    color: var(--text-secondary);
    padding: var(--space-1) var(--space-2);
    border-radius: var(--radius-sm);
    text-transform: capitalize;
  }

  .card-footer .remedies {
    display: flex;
    align-items: center;
    gap: var(--space-1);
    color: var(--color-primary-600);
    font-weight: 500;
  }

  .protocols-badge {
    background: var(--color-accent-100);
    color: var(--color-accent-500);
    padding: var(--space-1) var(--space-2);
    border-radius: var(--radius-sm);
    font-weight: 500;
  }

  .card-arrow {
    color: var(--color-gray-400);
    transition: transform var(--transition-fast);
  }

  .condition-card:hover .card-arrow {
    transform: translateX(4px);
    color: var(--color-primary-600);
  }

  .loading-state, .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: var(--space-16);
    text-align: center;
    color: var(--text-tertiary);
  }

  .empty-state svg {
    opacity: 0.3;
    margin-bottom: var(--space-4);
  }

  .empty-state h3 {
    color: var(--text-secondary);
    margin-bottom: var(--space-2);
  }

  .empty-state button {
    margin-top: var(--space-4);
    padding: var(--space-3) var(--space-5);
    background: var(--color-primary-600);
    color: white;
    border: none;
    border-radius: var(--radius-lg);
    cursor: pointer;
  }

  .spin {
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  @media (max-width: 768px) {
    .encyclopedia-hero h1 {
      font-size: var(--text-3xl);
    }

    .categories-grid {
      justify-content: flex-start;
      overflow-x: auto;
      flex-wrap: nowrap;
      padding-bottom: var(--space-3);
    }

    .category-card {
      flex-shrink: 0;
    }

    .conditions-grid {
      grid-template-columns: 1fr;
    }
  }
`;

const detailStyles = `
  .detail-view {
    min-height: 100vh;
  }

  .detail-header {
    padding: var(--space-8) var(--space-6) var(--space-12);
    color: white;
  }

  .header-content {
    max-width: 1000px;
    margin: 0 auto;
  }

  .back-link {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    color: rgba(255,255,255,0.8);
    text-decoration: none;
    font-size: var(--text-sm);
    margin-bottom: var(--space-6);
    transition: color var(--transition-fast);
  }

  .back-link:hover {
    color: white;
  }

  .header-main {
    text-align: center;
  }

  .category-badge {
    display: inline-block;
    padding: var(--space-1) var(--space-4);
    background: rgba(255,255,255,0.2);
    border-radius: var(--radius-full);
    font-size: var(--text-sm);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: var(--space-3);
  }

  .detail-header h1 {
    color: white;
    font-size: var(--text-4xl);
    margin: 0 0 var(--space-4);
  }

  .header-stats {
    display: flex;
    gap: var(--space-6);
    justify-content: center;
  }

  .header-stats span {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    opacity: 0.9;
  }

  .detail-content {
    max-width: 1000px;
    margin: -var(--space-8) auto 0;
    padding: 0 var(--space-6) var(--space-10);
    position: relative;
  }

  .glass-card {
    background: rgba(255, 255, 255, 0.97);
    backdrop-filter: blur(20px);
    border: 1px solid rgba(255, 255, 255, 0.3);
    border-radius: var(--radius-2xl);
    padding: var(--space-8);
    box-shadow: var(--shadow-lg);
  }

  .content-section {
    margin-bottom: var(--space-6);
  }

  .content-section h2 {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    margin: 0 0 var(--space-5);
    color: var(--color-primary-800);
  }

  .description {
    font-size: var(--text-lg);
    color: var(--text-secondary);
    line-height: 1.8;
    margin: 0;
  }

  .subsection {
    margin-top: var(--space-6);
    padding-top: var(--space-6);
    border-top: 1px solid var(--color-gray-200);
  }

  .subsection h3 {
    font-size: var(--text-base);
    color: var(--text-tertiary);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin: 0 0 var(--space-3);
  }

  .approach-section p {
    color: var(--text-secondary);
    line-height: 1.8;
  }

  .comparison-box {
    margin-top: var(--space-5);
    padding: var(--space-5);
    background: var(--color-gray-50);
    border-radius: var(--radius-lg);
    border-left: 4px solid var(--color-gray-400);
  }

  .comparison-box h4 {
    margin: 0 0 var(--space-2);
    color: var(--text-tertiary);
    font-size: var(--text-sm);
  }

  .comparison-box p {
    margin: 0;
    font-size: var(--text-sm);
  }

  .section-intro {
    color: var(--text-secondary);
    margin: 0 0 var(--space-5);
  }

  .remedies-list {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .remedy-card {
    border: 1px solid var(--color-gray-200);
    border-radius: var(--radius-xl);
    overflow: hidden;
    transition: box-shadow var(--transition-base);
  }

  .remedy-card:hover {
    box-shadow: var(--shadow-md);
  }

  .remedy-header {
    display: flex;
    align-items: center;
    gap: var(--space-4);
    width: 100%;
    padding: var(--space-5);
    background: var(--color-gray-50);
    border: none;
    cursor: pointer;
    text-align: left;
    transition: background var(--transition-fast);
  }

  .remedy-header:hover {
    background: var(--color-gray-100);
  }

  .remedy-main {
    flex: 1;
  }

  .remedy-main h3 {
    margin: 0;
    font-size: var(--text-lg);
  }

  .remedy-main .scientific {
    font-style: italic;
    color: var(--text-tertiary);
    font-size: var(--text-sm);
  }

  .evidence-badge {
    padding: var(--space-1) var(--space-3);
    border-radius: var(--radius-full);
    font-size: var(--text-sm);
    font-weight: 500;
  }

  .expand-icon {
    color: var(--color-gray-400);
    transition: transform var(--transition-base);
  }

  .expand-icon.rotated {
    transform: rotate(180deg);
  }

  .remedy-details {
    padding: var(--space-5);
    display: grid;
    gap: var(--space-4);
    animation: slideDown 0.2s ease-out;
  }

  @keyframes slideDown {
    from { opacity: 0; transform: translateY(-10px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .detail-block {
    padding: var(--space-4);
    background: var(--color-gray-50);
    border-radius: var(--radius-lg);
  }

  .detail-block h4 {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    margin: 0 0 var(--space-2);
    font-size: var(--text-sm);
    color: var(--color-primary-700);
  }

  .detail-block p {
    margin: 0;
    color: var(--text-secondary);
  }

  .detail-block.dosage {
    background: var(--color-primary-50);
    border-left: 4px solid var(--color-primary-500);
  }

  .detail-block .prep {
    margin-top: var(--space-2);
    font-size: var(--text-sm);
    color: var(--text-tertiary);
  }

  .compound-tags {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  .compound-tag {
    padding: var(--space-1) var(--space-3);
    background: white;
    border: 1px solid var(--color-gray-200);
    border-radius: var(--radius-full);
    font-size: var(--text-sm);
  }

  .detail-block.safety {
    background: #ecfdf5;
    border-left: 4px solid #10b981;
  }

  .detail-block.warning {
    background: #fef2f2;
    border-left: 4px solid #ef4444;
  }

  .detail-block.warning h4 {
    color: #dc2626;
  }

  .detail-block ul {
    list-style: none;
    padding: 0;
    margin: 0;
  }

  .detail-block ul li {
    padding: var(--space-1) 0;
    font-size: var(--text-sm);
    color: var(--text-secondary);
  }

  .evidence-detail {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    font-size: var(--text-sm);
    color: var(--text-tertiary);
    padding: var(--space-3);
    background: #f0f9ff;
    border-radius: var(--radius-md);
  }

  .lifestyle-grid, .safety-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--space-6);
    margin-bottom: var(--space-6);
  }

  @media (max-width: 768px) {
    .lifestyle-grid, .safety-grid {
      grid-template-columns: 1fr;
    }
  }

  .check-list {
    list-style: none;
    padding: 0;
    margin: 0;
  }

  .check-list li {
    padding: var(--space-3) 0;
    padding-left: var(--space-8);
    position: relative;
    color: var(--text-secondary);
    border-bottom: 1px solid var(--color-gray-100);
  }

  .check-list li:last-child {
    border-bottom: none;
  }

  .check-list li::before {
    content: '✓';
    position: absolute;
    left: 0;
    color: var(--color-primary-600);
    font-weight: 600;
  }

  .check-list.diet li::before {
    content: '🥗';
  }

  .monitor-card {
    background: linear-gradient(to bottom, #eff6ff, white);
    border-color: #3b82f6;
  }

  .monitor-card h2 {
    color: #2563eb;
  }

  .warning-card {
    background: linear-gradient(to bottom, #fef2f2, white);
    border-color: #ef4444;
  }

  .warning-card h2 {
    color: #dc2626;
  }

  .monitor-card ul, .warning-card ul {
    list-style: none;
    padding: 0;
    margin: 0;
  }

  .monitor-card ul li, .warning-card ul li {
    padding: var(--space-2) 0;
    font-size: var(--text-sm);
    border-bottom: 1px solid rgba(0,0,0,0.05);
  }

  .actions-section {
    display: flex;
    justify-content: center;
    padding: var(--space-8) 0;
  }

  .action-btn {
    display: inline-flex;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-4) var(--space-8);
    border-radius: var(--radius-xl);
    font-weight: 600;
    text-decoration: none;
    transition: all var(--transition-base);
  }

  .action-btn.primary {
    background: linear-gradient(135deg, var(--color-primary-600), var(--color-primary-700));
    color: white;
    box-shadow: 0 4px 15px rgba(34, 197, 94, 0.3);
  }

  .action-btn.primary:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(34, 197, 94, 0.4);
  }

  .error-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 60vh;
    text-align: center;
    color: var(--text-tertiary);
  }

  .error-state svg {
    color: var(--color-warning);
    margin-bottom: var(--space-4);
  }

  .error-state h3 {
    color: var(--text-primary);
  }

  .back-btn {
    margin-top: var(--space-4);
    padding: var(--space-3) var(--space-5);
    background: var(--color-primary-600);
    color: white;
    border: none;
    border-radius: var(--radius-lg);
    text-decoration: none;
  }

  .loading-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 60vh;
    color: var(--color-primary-600);
  }

  .spin {
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  @media (max-width: 768px) {
    .detail-header h1 {
      font-size: var(--text-3xl);
    }

    .header-stats {
      flex-direction: column;
      gap: var(--space-2);
    }

    .glass-card {
      padding: var(--space-5);
    }
  }
`;

export default EncyclopediaPage;
