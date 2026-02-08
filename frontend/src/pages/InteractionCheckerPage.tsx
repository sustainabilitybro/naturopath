import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  AlertTriangle, 
  Plus, 
  X, 
  Search, 
  Shield, 
  Pill, 
  Leaf,
  ChevronDown,
  ChevronUp,
  Info,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import api from '../api/client';

interface SelectedRemedy {
  id: number;
  name: string;
}

export default function InteractionCheckerPage() {
  const [selectedRemedies, setSelectedRemedies] = useState<SelectedRemedy[]>([]);
  const [drugs, setDrugs] = useState<string[]>([]);
  const [newDrug, setNewDrug] = useState('');
  const [remedySearch, setRemedySearch] = useState('');
  const [showRemedyDropdown, setShowRemedyDropdown] = useState(false);
  const [expandedInteraction, setExpandedInteraction] = useState<number | null>(null);

  // Search for remedies
  const { data: remedyResults } = useQuery({
    queryKey: ['remedySearch', remedySearch],
    queryFn: async () => {
      if (remedySearch.length < 2) return { results: [] };
      return api.search({ q: remedySearch, type: 'remedy', limit: 10 });
    },
    enabled: remedySearch.length >= 2,
  });

  // Check interactions
  const { data: interactionResult, isLoading: checkingInteractions, refetch: checkInteractions } = useQuery({
    queryKey: ['interactions', selectedRemedies.map(r => r.id), drugs],
    queryFn: async () => {
      return api.checkInteractions({
        remedies: selectedRemedies.map(r => r.id),
        drugs: drugs.length > 0 ? drugs : undefined,
      });
    },
    enabled: false, // Only run when manually triggered
  });

  const addRemedy = (id: number, name: string) => {
    if (!selectedRemedies.find(r => r.id === id)) {
      setSelectedRemedies([...selectedRemedies, { id, name }]);
    }
    setRemedySearch('');
    setShowRemedyDropdown(false);
  };

  const removeRemedy = (id: number) => {
    setSelectedRemedies(selectedRemedies.filter(r => r.id !== id));
  };

  const addDrug = () => {
    if (newDrug.trim() && !drugs.includes(newDrug.trim())) {
      setDrugs([...drugs, newDrug.trim()]);
      setNewDrug('');
    }
  };

  const removeDrug = (drug: string) => {
    setDrugs(drugs.filter(d => d !== drug));
  };

  const handleCheck = () => {
    if (selectedRemedies.length > 0 || drugs.length > 0) {
      checkInteractions();
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity?.toLowerCase()) {
      case 'critical':
      case 'high':
        return 'var(--color-error-500)';
      case 'moderate':
      case 'medium':
        return 'var(--color-warning-500)';
      case 'low':
      case 'minor':
        return 'var(--color-success-500)';
      default:
        return 'var(--color-gray-500)';
    }
  };

  const getSeverityBg = (severity: string) => {
    switch (severity?.toLowerCase()) {
      case 'critical':
      case 'high':
        return 'var(--color-error-50)';
      case 'moderate':
      case 'medium':
        return 'var(--color-warning-50)';
      case 'low':
      case 'minor':
        return 'var(--color-success-50)';
      default:
        return 'var(--color-gray-50)';
    }
  };

  return (
    <div className="container" style={{ padding: 'var(--space-8) 0', maxWidth: '1000px' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 'var(--space-12)' }}>
        <div style={{ 
          display: 'inline-flex', 
          alignItems: 'center', 
          gap: 'var(--space-2)',
          background: 'linear-gradient(135deg, var(--color-primary-500), var(--color-accent-500))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: 'var(--space-4)'
        }}>
          <Shield size={32} style={{ color: 'var(--color-primary-500)' }} />
          <h1 style={{ margin: 0, WebkitTextFillColor: 'initial', backgroundClip: 'initial', background: 'none' }}>
            Interaction Checker
          </h1>
        </div>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto' }}>
          Check for potential interactions between natural remedies and medications. 
          Always consult with a healthcare provider before starting any new supplement.
        </p>
      </div>

      {/* Input Section */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: 'var(--space-6)',
        marginBottom: 'var(--space-8)'
      }}>
        {/* Remedies Card */}
        <div className="card" style={{ padding: 'var(--space-6)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-4)' }}>
            <Leaf size={20} style={{ color: 'var(--color-primary-500)' }} />
            <h3 style={{ margin: 0 }}>Natural Remedies</h3>
          </div>
          
          {/* Search Input */}
          <div style={{ position: 'relative', marginBottom: 'var(--space-4)' }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center',
              border: '1px solid var(--color-gray-300)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-2) var(--space-3)',
              background: 'var(--bg-primary)'
            }}>
              <Search size={18} style={{ color: 'var(--text-tertiary)' }} />
              <input
                type="text"
                placeholder="Search remedies..."
                value={remedySearch}
                onChange={(e) => {
                  setRemedySearch(e.target.value);
                  setShowRemedyDropdown(true);
                }}
                onFocus={() => setShowRemedyDropdown(true)}
                style={{
                  flex: 1,
                  border: 'none',
                  outline: 'none',
                  padding: 'var(--space-2)',
                  background: 'transparent',
                  fontSize: 'var(--text-base)'
                }}
              />
            </div>
            
            {/* Dropdown */}
            {showRemedyDropdown && remedyResults?.results && remedyResults.results.length > 0 && (
              <div style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                background: 'var(--bg-primary)',
                border: '1px solid var(--color-gray-200)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-lg)',
                zIndex: 100,
                maxHeight: '200px',
                overflow: 'auto',
                marginTop: 'var(--space-1)'
              }}>
                {remedyResults.results.map((remedy) => (
                  <button
                    key={remedy.id}
                    onClick={() => addRemedy(remedy.id, remedy.name)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--space-2)',
                      width: '100%',
                      padding: 'var(--space-3)',
                      border: 'none',
                      background: 'transparent',
                      cursor: 'pointer',
                      textAlign: 'left',
                      borderBottom: '1px solid var(--color-gray-100)'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'var(--color-gray-50)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  >
                    <Leaf size={16} style={{ color: 'var(--color-primary-500)' }} />
                    <div>
                      <div style={{ fontWeight: 500 }}>{remedy.name}</div>
                      {remedy.scientific_name && (
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)', fontStyle: 'italic' }}>
                          {remedy.scientific_name}
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Selected Remedies */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
            {selectedRemedies.length === 0 ? (
              <span style={{ color: 'var(--text-tertiary)', fontSize: 'var(--text-sm)' }}>
                No remedies selected
              </span>
            ) : (
              selectedRemedies.map((remedy) => (
                <span
                  key={remedy.id}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 'var(--space-1)',
                    padding: 'var(--space-1) var(--space-3)',
                    background: 'var(--color-primary-50)',
                    color: 'var(--color-primary-700)',
                    borderRadius: 'var(--radius-full)',
                    fontSize: 'var(--text-sm)',
                    fontWeight: 500
                  }}
                >
                  <Leaf size={14} />
                  {remedy.name}
                  <button
                    onClick={() => removeRemedy(remedy.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '2px',
                      borderRadius: 'var(--radius-full)'
                    }}
                  >
                    <X size={14} />
                  </button>
                </span>
              ))
            )}
          </div>
        </div>

        {/* Medications Card */}
        <div className="card" style={{ padding: 'var(--space-6)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-4)' }}>
            <Pill size={20} style={{ color: 'var(--color-accent-500)' }} />
            <h3 style={{ margin: 0 }}>Medications</h3>
          </div>
          
          {/* Add Drug Input */}
          <div style={{ 
            display: 'flex', 
            gap: 'var(--space-2)',
            marginBottom: 'var(--space-4)'
          }}>
            <input
              type="text"
              placeholder="Enter medication name..."
              value={newDrug}
              onChange={(e) => setNewDrug(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addDrug()}
              style={{
                flex: 1,
                border: '1px solid var(--color-gray-300)',
                borderRadius: 'var(--radius-lg)',
                padding: 'var(--space-2) var(--space-3)',
                fontSize: 'var(--text-base)'
              }}
            />
            <button
              onClick={addDrug}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 'var(--space-2) var(--space-3)',
                background: 'var(--color-accent-500)',
                color: 'white',
                border: 'none',
                borderRadius: 'var(--radius-lg)',
                cursor: 'pointer'
              }}
            >
              <Plus size={20} />
            </button>
          </div>

          {/* Selected Drugs */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
            {drugs.length === 0 ? (
              <span style={{ color: 'var(--text-tertiary)', fontSize: 'var(--text-sm)' }}>
                No medications added
              </span>
            ) : (
              drugs.map((drug) => (
                <span
                  key={drug}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 'var(--space-1)',
                    padding: 'var(--space-1) var(--space-3)',
                    background: 'var(--color-accent-50)',
                    color: 'var(--color-accent-700)',
                    borderRadius: 'var(--radius-full)',
                    fontSize: 'var(--text-sm)',
                    fontWeight: 500
                  }}
                >
                  <Pill size={14} />
                  {drug}
                  <button
                    onClick={() => removeDrug(drug)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '2px',
                      borderRadius: 'var(--radius-full)'
                    }}
                  >
                    <X size={14} />
                  </button>
                </span>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Check Button */}
      <div style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
        <button
          onClick={handleCheck}
          disabled={selectedRemedies.length === 0 && drugs.length === 0}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 'var(--space-2)',
            padding: 'var(--space-3) var(--space-8)',
            background: (selectedRemedies.length === 0 && drugs.length === 0) 
              ? 'var(--color-gray-300)' 
              : 'linear-gradient(135deg, var(--color-primary-500), var(--color-accent-500))',
            color: 'white',
            border: 'none',
            borderRadius: 'var(--radius-full)',
            fontSize: 'var(--text-lg)',
            fontWeight: 600,
            cursor: (selectedRemedies.length === 0 && drugs.length === 0) ? 'not-allowed' : 'pointer',
            boxShadow: 'var(--shadow-lg)',
            transition: 'transform 0.2s, box-shadow 0.2s'
          }}
          onMouseEnter={(e) => {
            if (selectedRemedies.length > 0 || drugs.length > 0) {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = 'var(--shadow-xl)';
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
          }}
        >
          <Shield size={20} />
          {checkingInteractions ? 'Checking...' : 'Check Interactions'}
        </button>
      </div>

      {/* Results Section */}
      {interactionResult && (
        <div style={{ marginTop: 'var(--space-8)' }}>
          {/* Critical Warnings */}
          {interactionResult.critical_warnings && interactionResult.critical_warnings.length > 0 && (
            <div style={{
              background: 'var(--color-error-50)',
              border: '2px solid var(--color-error-500)',
              borderRadius: 'var(--radius-xl)',
              padding: 'var(--space-6)',
              marginBottom: 'var(--space-6)'
            }}>
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: 'var(--space-2)',
                marginBottom: 'var(--space-4)',
                color: 'var(--color-error-700)'
              }}>
                <AlertTriangle size={24} />
                <h3 style={{ margin: 0 }}>Critical Warnings</h3>
              </div>
              {interactionResult.critical_warnings.map((warning, idx) => (
                <div key={idx} style={{
                  padding: 'var(--space-3)',
                  background: 'white',
                  borderRadius: 'var(--radius-lg)',
                  marginBottom: idx < interactionResult.critical_warnings.length - 1 ? 'var(--space-3)' : 0,
                  color: 'var(--color-error-700)',
                  fontWeight: 500
                }}>
                  {warning}
                </div>
              ))}
            </div>
          )}

          {/* Summary */}
          <div className="card" style={{ 
            padding: 'var(--space-6)',
            marginBottom: 'var(--space-6)',
            borderLeft: `4px solid ${interactionResult.interactions_found ? 'var(--color-warning-500)' : 'var(--color-success-500)'}`
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
              {interactionResult.interactions_found ? (
                <XCircle size={28} style={{ color: 'var(--color-warning-500)' }} />
              ) : (
                <CheckCircle2 size={28} style={{ color: 'var(--color-success-500)' }} />
              )}
              <div>
                <h3 style={{ margin: 0 }}>
                  {interactionResult.interactions_found 
                    ? `${interactionResult.interaction_matrix.length} Interaction(s) Found`
                    : 'No Interactions Detected'
                  }
                </h3>
                <p style={{ margin: 0, color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>
                  {interactionResult.recommendations}
                </p>
              </div>
            </div>
          </div>

          {/* Interaction Details */}
          {interactionResult.interaction_matrix && interactionResult.interaction_matrix.length > 0 && (
            <div>
              <h3 style={{ marginBottom: 'var(--space-4)' }}>Interaction Details</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                {interactionResult.interaction_matrix.map((interaction, idx) => (
                  <div 
                    key={idx}
                    className="card"
                    style={{ 
                      padding: 0,
                      overflow: 'hidden',
                      border: `1px solid ${getSeverityColor(interaction.severity)}`
                    }}
                  >
                    {/* Header */}
                    <button
                      onClick={() => setExpandedInteraction(expandedInteraction === idx ? null : idx)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        width: '100%',
                        padding: 'var(--space-4)',
                        background: getSeverityBg(interaction.severity),
                        border: 'none',
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          padding: 'var(--space-1) var(--space-2)',
                          background: getSeverityColor(interaction.severity),
                          color: 'white',
                          borderRadius: 'var(--radius-md)',
                          fontSize: 'var(--text-xs)',
                          fontWeight: 600,
                          textTransform: 'uppercase'
                        }}>
                          {interaction.severity || 'Unknown'}
                        </span>
                        <div>
                          <div style={{ fontWeight: 600 }}>
                            {interaction.substance_1} + {interaction.substance_2}
                          </div>
                          <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                            {interaction.interaction_type === 'herb_drug' ? 'Herb-Drug Interaction' : 'Herb-Herb Interaction'}
                          </div>
                        </div>
                      </div>
                      {expandedInteraction === idx ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </button>

                    {/* Details */}
                    {expandedInteraction === idx && (
                      <div style={{ padding: 'var(--space-4)', background: 'var(--bg-primary)' }}>
                        {interaction.mechanism && (
                          <div style={{ marginBottom: 'var(--space-3)' }}>
                            <strong style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>Mechanism:</strong>
                            <p style={{ margin: 'var(--space-1) 0 0 0' }}>{interaction.mechanism}</p>
                          </div>
                        )}
                        {interaction.clinical_significance && (
                          <div style={{ marginBottom: 'var(--space-3)' }}>
                            <strong style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>Clinical Significance:</strong>
                            <p style={{ margin: 'var(--space-1) 0 0 0' }}>{interaction.clinical_significance}</p>
                          </div>
                        )}
                        {interaction.advice && (
                          <div style={{ 
                            padding: 'var(--space-3)',
                            background: 'var(--color-primary-50)',
                            borderRadius: 'var(--radius-lg)',
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: 'var(--space-2)'
                          }}>
                            <Info size={18} style={{ color: 'var(--color-primary-500)', flexShrink: 0, marginTop: '2px' }} />
                            <div>
                              <strong style={{ color: 'var(--color-primary-700)' }}>Advice:</strong>
                              <p style={{ margin: 'var(--space-1) 0 0 0', color: 'var(--color-primary-700)' }}>
                                {interaction.advice}
                              </p>
                            </div>
                          </div>
                        )}
                        {interaction.evidence_quality && (
                          <div style={{ marginTop: 'var(--space-3)', fontSize: 'var(--text-sm)', color: 'var(--text-tertiary)' }}>
                            Evidence Quality: <em>{interaction.evidence_quality}</em>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Disclaimer */}
          <div style={{
            marginTop: 'var(--space-8)',
            padding: 'var(--space-4)',
            background: 'var(--color-gray-50)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-gray-200)'
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)' }}>
              <Info size={20} style={{ color: 'var(--color-gray-500)', flexShrink: 0, marginTop: '2px' }} />
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                <strong>Disclaimer:</strong> This tool provides general information about potential interactions 
                based on available research. It is not a substitute for professional medical advice. 
                Always consult with a qualified healthcare provider before starting, stopping, or 
                changing any medication or supplement regimen.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* No Results Yet */}
      {!interactionResult && !checkingInteractions && (
        <div style={{
          textAlign: 'center',
          padding: 'var(--space-12)',
          background: 'var(--bg-secondary)',
          borderRadius: 'var(--radius-xl)'
        }}>
          <Shield size={48} style={{ color: 'var(--color-gray-300)', marginBottom: 'var(--space-4)' }} />
          <h3 style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-2)' }}>
            Add Remedies and Medications
          </h3>
          <p style={{ color: 'var(--text-tertiary)', maxWidth: '400px', margin: '0 auto' }}>
            Select natural remedies from our database and/or enter your current medications 
            to check for potential interactions.
          </p>
        </div>
      )}
    </div>
  );
}
