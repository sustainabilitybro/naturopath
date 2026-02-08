import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, BookOpen, Shield, FlaskConical, AlertTriangle, Pill, Clock } from 'lucide-react';
import api from '../api/client';

const EVIDENCE_LABELS: Record<number, string> = {
  1: 'Strong Evidence (Meta-analyses/Multiple RCTs)',
  2: 'Good Evidence (Large RCT/Multiple Moderate RCTs)',
  3: 'Moderate Evidence (Small RCTs/Observational)',
  4: 'Limited Evidence (Case Reports/Expert Opinion)',
  5: 'Traditional Use (Preclinical/Historical)',
};

export default function RemedyDetailPage() {
  const { id } = useParams<{ id: string }>();

  const { data: remedy, isLoading, error } = useQuery({
    queryKey: ['remedy', id],
    queryFn: () => api.getRemedy(parseInt(id || '0')),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="loading" style={{ minHeight: '60vh' }}>
        <div className="loading-spinner" />
        <p>Loading remedy details...</p>
      </div>
    );
  }

  if (error || !remedy) {
    return (
      <div className="container" style={{ padding: 'var(--space-16) 0', textAlign: 'center' }}>
        <h2>Remedy not found</h2>
        <p>The remedy you're looking for doesn't exist or couldn't be loaded.</p>
        <Link to="/" className="filter-chip" style={{ marginTop: 'var(--space-4)' }}>
          Go Back Home
        </Link>
      </div>
    );
  }

  const bestEvidence = remedy.remedy_indications?.[0]?.evidence_level || 5;
  const safetyProfile = remedy.safety_profiles?.[0];

  return (
    <>
      {/* Header */}
      <div className="detail-header">
        <div className="container">
          <Link to="/search?q=" className="back-link">
            <ArrowLeft size={16} />
            Back to Search
          </Link>
          
          <h1 className="detail-title">{remedy.common_name_en}</h1>
          
          {remedy.scientific_name && (
            <p className="detail-scientific">{remedy.scientific_name}</p>
          )}
          
          <div className="detail-badges">
            <span className={`evidence-badge level-${bestEvidence}`}>
              Level {bestEvidence} Evidence
            </span>
            {remedy.organism_type && (
              <span className="filter-chip">{remedy.organism_type}</span>
            )}
            {remedy.traditional_systems?.map(sys => (
              <span key={sys} className="filter-chip">{sys}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container detail-page">
        <div className="detail-content">
          {/* Main Content */}
          <div className="detail-main">
            {/* Description */}
            {remedy.description && (
              <section className="detail-section">
                <h2 className="section-title">
                  <BookOpen size={20} />
                  Overview
                </h2>
                <p style={{ margin: 0 }}>{remedy.description}</p>
              </section>
            )}

            {/* Indications */}
            {remedy.remedy_indications && remedy.remedy_indications.length > 0 && (
              <section className="detail-section">
                <h2 className="section-title">
                  <FlaskConical size={20} />
                  Evidence for Conditions
                </h2>
                <table className="evidence-table">
                  <thead>
                    <tr>
                      <th>Condition</th>
                      <th>Evidence</th>
                      <th>Role</th>
                      <th>Dosage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {remedy.remedy_indications.map((ri) => (
                      <tr key={ri.id}>
                        <td>
                          <strong>{ri.indication_name}</strong>
                        </td>
                        <td>
                          <span className={`evidence-badge level-${ri.evidence_level}`}>
                            Level {ri.evidence_level}
                          </span>
                        </td>
                        <td>{ri.remedy_role || 'N/A'}</td>
                        <td>
                          {ri.typical_dose_min_mg && ri.typical_dose_max_mg
                            ? `${ri.typical_dose_min_mg}-${ri.typical_dose_max_mg}mg ${ri.typical_dose_frequency || ''}`
                            : 'See literature'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )}

            {/* Safety Profile */}
            {safetyProfile && (
              <section className="detail-section">
                <h2 className="section-title">
                  <Shield size={20} />
                  Safety Profile
                </h2>
                
                {/* Adverse Events */}
                {safetyProfile.adverse_events && safetyProfile.adverse_events.length > 0 && (
                  <div style={{ marginBottom: 'var(--space-6)' }}>
                    <h3 style={{ fontSize: 'var(--text-base)', marginBottom: 'var(--space-3)' }}>
                      Possible Side Effects
                    </h3>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                      {safetyProfile.adverse_events.map((ae, idx) => (
                        <span key={idx} className="indication-tag">
                          {ae.event} ({ae.frequency}, {ae.severity})
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Contraindications */}
                {safetyProfile.absolute_contraindications && safetyProfile.absolute_contraindications.length > 0 && (
                  <div style={{ marginBottom: 'var(--space-6)' }}>
                    <h3 style={{ 
                      fontSize: 'var(--text-base)', 
                      marginBottom: 'var(--space-3)',
                      color: 'var(--color-warning)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--space-2)'
                    }}>
                      <AlertTriangle size={16} />
                      Contraindications
                    </h3>
                    <ul style={{ margin: 0, paddingLeft: 'var(--space-5)' }}>
                      {safetyProfile.absolute_contraindications.map((c, idx) => (
                        <li key={idx}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Drug Interactions */}
                {safetyProfile.herb_drug_interactions && safetyProfile.herb_drug_interactions.length > 0 && (
                  <div>
                    <h3 style={{ 
                      fontSize: 'var(--text-base)', 
                      marginBottom: 'var(--space-3)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--space-2)'
                    }}>
                      <Pill size={16} />
                      Drug Interactions
                    </h3>
                    <table className="evidence-table">
                      <thead>
                        <tr>
                          <th>Drug</th>
                          <th>Mechanism</th>
                          <th>Severity</th>
                        </tr>
                      </thead>
                      <tbody>
                        {safetyProfile.herb_drug_interactions.map((int, idx) => (
                          <tr key={idx}>
                            <td><strong>{int.drug_name}</strong></td>
                            <td>{int.mechanism || 'Unknown'}</td>
                            <td>
                              <span className={`evidence-badge level-${int.severity === 'high' ? 4 : int.severity === 'moderate' ? 3 : 2}`}>
                                {int.severity || 'Unknown'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Pregnancy */}
                {safetyProfile.pregnancy_safety && (
                  <div style={{ 
                    marginTop: 'var(--space-6)',
                    padding: 'var(--space-4)',
                    background: 'var(--color-accent-50)',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--color-accent-200)'
                  }}>
                    <strong>Pregnancy & Lactation:</strong> {safetyProfile.pregnancy_safety}
                  </div>
                )}
              </section>
            )}

            {/* Compounds */}
            {remedy.known_compounds && remedy.known_compounds.length > 0 && (
              <section className="detail-section">
                <h2 className="section-title">
                  <FlaskConical size={20} />
                  Active Compounds
                </h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
                  {remedy.known_compounds.map((compound, idx) => (
                    <div key={idx} style={{
                      padding: 'var(--space-3) var(--space-4)',
                      background: 'var(--bg-secondary)',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid var(--color-gray-200)'
                    }}>
                      <strong>{compound.name}</strong>
                      {compound.concentration_range && (
                        <span style={{ color: 'var(--text-secondary)', marginLeft: 'var(--space-2)' }}>
                          ({compound.concentration_range})
                        </span>
                      )}
                      {compound.source && (
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>
                          Source: {compound.source}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <aside className="detail-sidebar">
            {/* Quick Facts */}
            <div className="sidebar-card">
              <h3 className="sidebar-title">Quick Facts</h3>
              <dl style={{ margin: 0 }}>
                {remedy.taxonomy_family && (
                  <>
                    <dt style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>Family</dt>
                    <dd style={{ margin: '0 0 var(--space-3)', color: 'var(--text-secondary)' }}>
                      {remedy.taxonomy_family}
                    </dd>
                  </>
                )}
                {remedy.parts_used && remedy.parts_used.length > 0 && (
                  <>
                    <dt style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>Parts Used</dt>
                    <dd style={{ margin: '0 0 var(--space-3)', color: 'var(--text-secondary)' }}>
                      {remedy.parts_used.join(', ')}
                    </dd>
                  </>
                )}
                {remedy.iucn_conservation_status && (
                  <>
                    <dt style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>Conservation</dt>
                    <dd style={{ margin: '0 0 var(--space-3)', color: 'var(--text-secondary)' }}>
                      {remedy.iucn_conservation_status}
                    </dd>
                  </>
                )}
              </dl>
            </div>

            {/* Evidence Summary */}
            <div className="sidebar-card">
              <h3 className="sidebar-title">Evidence Level</h3>
              <div style={{ 
                padding: 'var(--space-4)',
                background: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-lg)',
                textAlign: 'center'
              }}>
                <span className={`evidence-badge level-${bestEvidence}`} style={{ fontSize: 'var(--text-base)', padding: 'var(--space-2) var(--space-4)' }}>
                  Level {bestEvidence}
                </span>
                <p style={{ margin: 'var(--space-3) 0 0', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                  {EVIDENCE_LABELS[bestEvidence]}
                </p>
              </div>
            </div>

            {/* Synonyms */}
            {remedy.synonyms && remedy.synonyms.length > 0 && (
              <div className="sidebar-card">
                <h3 className="sidebar-title">Also Known As</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                  {remedy.synonyms.map((syn, idx) => (
                    <span key={idx} className="indication-tag">{syn}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Disclaimer */}
            <div className="sidebar-card" style={{ 
              background: 'var(--color-accent-50)',
              borderColor: 'var(--color-accent-200)'
            }}>
              <h3 className="sidebar-title" style={{ color: 'var(--color-accent-700)' }}>
                <Clock size={14} style={{ marginRight: 'var(--space-1)' }} />
                Disclaimer
              </h3>
              <p style={{ fontSize: 'var(--text-xs)', margin: 0, color: 'var(--text-secondary)' }}>
                This information is for educational purposes only and is not intended as medical advice. 
                Always consult with a qualified healthcare provider before using any herbal remedy.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
