import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
    ArrowLeft, Activity, Users, Pill, AlertTriangle,
    BookOpen, Heart, ChevronRight, Stethoscope
} from 'lucide-react';
import api from '../api/client';

export default function ConditionDetailPage() {
    const { id } = useParams<{ id: string }>();

    const { data: condition, isLoading, error } = useQuery({
        queryKey: ['condition', id],
        queryFn: () => api.getCondition(Number(id)),
        enabled: !!id,
    });

    // Fetch remedies for this condition
    const { data: searchResults } = useQuery({
        queryKey: ['conditionRemedies', condition?.condition_name],
        queryFn: async () => {
            if (!condition?.condition_name) return null;
            return api.search({
                q: condition.condition_name,
                type: 'remedy',
                limit: 10
            });
        },
        enabled: !!condition?.condition_name
    });

    if (isLoading) {
        return (
            <div className="container" style={{ padding: 'var(--space-12) 0' }}>
                <div className="loading">
                    <div className="loading-spinner" />
                    <p>Loading condition details...</p>
                </div>
            </div>
        );
    }

    if (error || !condition) {
        return (
            <div className="container" style={{ padding: 'var(--space-12) 0' }}>
                <div className="empty-state">
                    <AlertTriangle size={48} />
                    <h3>Condition Not Found</h3>
                    <p>The condition you're looking for doesn't exist or couldn't be loaded.</p>
                    <Link to="/" className="search-button" style={{ marginTop: 'var(--space-4)' }}>
                        Back to Home
                    </Link>
                </div>
            </div>
        );
    }

    const remedies = searchResults?.results || [];

    return (
        <>
            {/* Header Section */}
            <section className="detail-header">
                <div className="container">
                    <Link to="/search?type=condition" className="back-link">
                        <ArrowLeft size={20} />
                        <span>Back to Conditions</span>
                    </Link>

                    <div className="detail-header-content">
                        <div className="detail-info">
                            <div className="detail-badges">
                                <span className="category-badge">{condition.disease_category || 'Uncategorized'}</span>
                                {condition.disease_subcategory && (
                                    <span className="subcategory-badge">{condition.disease_subcategory}</span>
                                )}
                            </div>

                            <h1 className="detail-title">{condition.condition_name}</h1>

                            {(condition.alternative_names?.length ?? 0) > 0 && (
                                <p className="detail-subtitle">
                                    Also known as: {condition.alternative_names?.join(', ')}
                                </p>
                            )}

                            {condition.description && (
                                <p className="detail-description">{condition.description}</p>
                            )}

                            {/* Quick Stats */}
                            <div className="detail-stats">
                                {condition.prevalence_per_100k_global && (
                                    <div className="stat-item">
                                        <Users size={18} />
                                        <span>
                                            <strong>{condition.prevalence_per_100k_global.toLocaleString()}</strong> per 100k
                                        </span>
                                    </div>
                                )}
                                {condition.icd_11_code && (
                                    <div className="stat-item">
                                        <Activity size={18} />
                                        <span>ICD-11: <strong>{condition.icd_11_code}</strong></span>
                                    </div>
                                )}
                                {condition.dsm_5_code && (
                                    <div className="stat-item">
                                        <Activity size={18} />
                                        <span>DSM-5: <strong>{condition.dsm_5_code}</strong></span>
                                    </div>
                                )}
                                {remedies.length > 0 && (
                                    <div className="stat-item">
                                        <Pill size={18} />
                                        <span><strong>{remedies.length}+</strong> Natural Remedies</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <div className="container" style={{ padding: 'var(--space-8) 0' }}>
                <div className="detail-grid">
                    {/* Main Content */}
                    <div className="detail-main">

                        {/* Symptoms Section */}
                        {((condition.primary_symptoms?.length ?? 0) > 0 || (condition.secondary_symptoms?.length ?? 0) > 0) && (
                            <section className="detail-section">
                                <h2><Stethoscope size={24} /> Symptoms</h2>

                                {(condition.primary_symptoms?.length ?? 0) > 0 && (
                                    <div className="symptom-group">
                                        <h3>Primary Symptoms</h3>
                                        <div className="symptom-list">
                                            {condition.primary_symptoms?.map((symptom: string, i: number) => (
                                                <span key={i} className="symptom-tag primary">{symptom}</span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {(condition.secondary_symptoms?.length ?? 0) > 0 && (
                                    <div className="symptom-group">
                                        <h3>Secondary Symptoms</h3>
                                        <div className="symptom-list">
                                            {condition.secondary_symptoms?.map((symptom: string, i: number) => (
                                                <span key={i} className="symptom-tag secondary">{symptom}</span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </section>
                        )}

                        {/* Natural Remedies Section */}
                        <section className="detail-section">
                            <h2><Heart size={24} /> Natural Remedies</h2>

                            {remedies.length > 0 ? (
                                <div className="remedy-list">
                                    {remedies.map((remedy: any) => (
                                        <Link
                                            key={remedy.id}
                                            to={`/remedy/${remedy.id}`}
                                            className="remedy-list-item"
                                        >
                                            <div className="remedy-list-info">
                                                <h4>{remedy.name}</h4>
                                                {remedy.scientific_name && (
                                                    <p className="scientific-name">{remedy.scientific_name}</p>
                                                )}
                                                {remedy.indications?.[0] && (
                                                    <p className="remedy-role">{remedy.indications[0].role || 'Supportive'}</p>
                                                )}
                                            </div>
                                            <div className="remedy-list-meta">
                                                {remedy.evidence_level && (
                                                    <span className={`evidence-badge level-${remedy.evidence_level}`}>
                                                        Level {remedy.evidence_level}
                                                    </span>
                                                )}
                                                <ChevronRight size={20} />
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            ) : (
                                <div className="empty-state small">
                                    <p>No natural remedies have been specifically documented for this condition yet.</p>
                                </div>
                            )}
                        </section>

                        {/* Conventional Treatment */}
                        {condition.standard_of_care_primary && (
                            <section className="detail-section">
                                <h2><Activity size={24} /> Conventional Treatment</h2>
                                <div className="info-card">
                                    <h3>Standard of Care</h3>
                                    <p>{condition.standard_of_care_primary}</p>

                                    {(condition.standard_of_care_secondary?.length ?? 0) > 0 && (
                                        <>
                                            <h4>Alternative Options</h4>
                                            <ul>
                                                {condition.standard_of_care_secondary?.map((treatment: string, i: number) => (
                                                    <li key={i}>{treatment}</li>
                                                ))}
                                            </ul>
                                        </>
                                    )}
                                </div>
                            </section>
                        )}
                    </div>

                    {/* Sidebar */}
                    <aside className="detail-sidebar">
                        {/* Body Systems */}
                        {(condition.body_system?.length ?? 0) > 0 && (
                            <div className="sidebar-card">
                                <h3>Affected Body Systems</h3>
                                <div className="tag-list">
                                    {condition.body_system?.map((system: string, i: number) => (
                                        <span key={i} className="system-tag">{system}</span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Epidemiology */}
                        <div className="sidebar-card">
                            <h3>Epidemiology</h3>
                            <dl className="stat-list">
                                {condition.prevalence_per_100k_global && (
                                    <>
                                        <dt>Global Prevalence</dt>
                                        <dd>{condition.prevalence_per_100k_global.toLocaleString()} per 100,000</dd>
                                    </>
                                )}
                                {condition.typical_age_of_onset && (
                                    <>
                                        <dt>Typical Age of Onset</dt>
                                        <dd>{condition.typical_age_of_onset}</dd>
                                    </>
                                )}
                                {condition.quality_of_life_impact && (
                                    <>
                                        <dt>Quality of Life Impact</dt>
                                        <dd className={`impact-${condition.quality_of_life_impact}`}>
                                            {condition.quality_of_life_impact}
                                        </dd>
                                    </>
                                )}
                            </dl>
                        </div>

                        {/* Medical Codes */}
                        <div className="sidebar-card">
                            <h3>Medical Codes</h3>
                            <dl className="stat-list">
                                {condition.icd_11_code && (
                                    <>
                                        <dt>ICD-11</dt>
                                        <dd>{condition.icd_11_code}</dd>
                                    </>
                                )}
                                {condition.snomed_ct_code && (
                                    <>
                                        <dt>SNOMED-CT</dt>
                                        <dd>{condition.snomed_ct_code}</dd>
                                    </>
                                )}
                                {condition.mesh_code && (
                                    <>
                                        <dt>MeSH</dt>
                                        <dd>{condition.mesh_code}</dd>
                                    </>
                                )}
                            </dl>
                        </div>

                        {/* Modifiable Factors */}
                        {((condition.dietary_factors?.length ?? 0) > 0 || (condition.lifestyle_factors?.length ?? 0) > 0) && (
                            <div className="sidebar-card">
                                <h3>Modifiable Risk Factors</h3>

                                {(condition.dietary_factors?.length ?? 0) > 0 && (
                                    <>
                                        <h4>Dietary</h4>
                                        <ul className="factor-list">
                                            {condition.dietary_factors?.map((factor: string, i: number) => (
                                                <li key={i}>{factor}</li>
                                            ))}
                                        </ul>
                                    </>
                                )}

                                {(condition.lifestyle_factors?.length ?? 0) > 0 && (
                                    <>
                                        <h4>Lifestyle</h4>
                                        <ul className="factor-list">
                                            {condition.lifestyle_factors?.map((factor: string, i: number) => (
                                                <li key={i}>{factor}</li>
                                            ))}
                                        </ul>
                                    </>
                                )}
                            </div>
                        )}

                        {/* Quick Actions */}
                        <div className="sidebar-card">
                            <h3>Quick Actions</h3>
                            <div className="action-buttons">
                                <Link
                                    to={`/interactions?condition=${condition.id}`}
                                    className="action-button"
                                >
                                    <AlertTriangle size={18} />
                                    Check Interactions
                                </Link>
                                <Link
                                    to={`/search?q=${encodeURIComponent(condition.condition_name)}`}
                                    className="action-button"
                                >
                                    <BookOpen size={18} />
                                    View Research
                                </Link>
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </>
    );
}
