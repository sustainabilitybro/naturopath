import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, BookOpen, FlaskConical, Clock } from 'lucide-react';
import api from '../api/client';

export default function CompoundDetailPage() {
    const { id } = useParams<{ id: string }>();

    const { data: compound, isLoading, error } = useQuery({
        queryKey: ['compound', id],
        queryFn: () => api.getCompound(parseInt(id || '0')),
        enabled: !!id,
    });

    if (isLoading) {
        return (
            <div className="loading" style={{ minHeight: '60vh' }}>
                <div className="loading-spinner" />
                <p>Loading compound details...</p>
            </div>
        );
    }

    if (error || !compound) {
        return (
            <div className="container" style={{ padding: 'var(--space-16) 0', textAlign: 'center' }}>
                <h2>Compound not found</h2>
                <p>The compound you're looking for doesn't exist or couldn't be loaded.</p>
                <Link to="/" className="filter-chip" style={{ marginTop: 'var(--space-4)' }}>
                    Go Back Home
                </Link>
            </div>
        );
    }

    return (
        <>
            <div className="detail-header">
                <div className="container">
                    <Link to="/search?q=" className="back-link">
                        <ArrowLeft size={16} />
                        Back to Search
                    </Link>

                    <h1 className="detail-title">{compound.common_name}</h1>

                    {compound.iupac_name && (
                        <p className="detail-scientific">{compound.iupac_name}</p>
                    )}

                    <div className="detail-badges">
                        <span className="filter-chip">Compound</span>
                        {compound.pharmacology_class && (
                            <span className="filter-chip">{compound.pharmacology_class}</span>
                        )}
                        <span className={`evidence-badge level-verified`}>
                            {compound.verification_status || 'Verified'}
                        </span>
                    </div>
                </div>
            </div>

            <div className="container detail-page">
                <div className="detail-content">
                    <div className="detail-main">
                        {compound.description && (
                            <section className="detail-section">
                                <h2 className="section-title">
                                    <BookOpen size={20} />
                                    Overview
                                </h2>
                                <p style={{ margin: 0 }}>{compound.description}</p>
                            </section>
                        )}

                        {compound.remedy_indications && compound.remedy_indications.length > 0 && (
                            <section className="detail-section">
                                <h2 className="section-title">
                                    <FlaskConical size={20} />
                                    Bioactivity & Indications
                                </h2>
                                <table className="evidence-table">
                                    <thead>
                                        <tr>
                                            <th>Indication/Role</th>
                                            <th>Evidence</th>
                                            <th>Effect</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {compound.remedy_indications.map((ri) => (
                                            <tr key={ri.id}>
                                                <td>
                                                    <strong>{ri.indication_name}</strong>
                                                </td>
                                                <td>
                                                    <span className={`evidence-badge level-${ri.evidence_level}`}>
                                                        Level {ri.evidence_level}
                                                    </span>
                                                </td>
                                                <td>{ri.remedy_role || 'Primary active'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </section>
                        )}
                    </div>

                    <aside className="detail-sidebar">
                        <div className="sidebar-card">
                            <h3 className="sidebar-title">Chemical Properties</h3>
                            <dl style={{ margin: 0 }}>
                                {compound.molecular_formula && (
                                    <>
                                        <dt style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>Formula</dt>
                                        <dd style={{ margin: '0 0 var(--space-3)', color: 'var(--text-secondary)' }}>
                                            {compound.molecular_formula}
                                        </dd>
                                    </>
                                )}
                                {compound.molecular_weight && (
                                    <>
                                        <dt style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>Molecular Weight</dt>
                                        <dd style={{ margin: '0 0 var(--space-3)', color: 'var(--text-secondary)' }}>
                                            {compound.molecular_weight} g/mol
                                        </dd>
                                    </>
                                )}
                                {compound.solubility && (
                                    <>
                                        <dt style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>Solubility</dt>
                                        <dd style={{ margin: '0 0 var(--space-3)', color: 'var(--text-secondary)' }}>
                                            {compound.solubility}
                                        </dd>
                                    </>
                                )}
                            </dl>
                        </div>

                        <div className="sidebar-card" style={{
                            background: 'var(--color-accent-50)',
                            borderColor: 'var(--color-accent-200)'
                        }}>
                            <h3 className="sidebar-title" style={{ color: 'var(--color-accent-700)' }}>
                                <Clock size={14} style={{ marginRight: 'var(--space-1)' }} />
                                Research Note
                            </h3>
                            <p style={{ fontSize: 'var(--text-xs)', margin: 0, color: 'var(--text-secondary)' }}>
                                Individual compounds may behave differently when isolated versus in whole-plant matrices (entourage effect).
                            </p>
                        </div>
                    </aside>
                </div>
            </div>
        </>
    );
}
