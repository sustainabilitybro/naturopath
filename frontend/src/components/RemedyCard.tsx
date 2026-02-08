import { Link } from 'react-router-dom';
import type { SearchResult } from '../api/client';

interface RemedyCardProps {
  result: SearchResult;
}

const EVIDENCE_LABELS: Record<number, string> = {
  1: 'Strong Evidence',
  2: 'Good Evidence',
  3: 'Moderate Evidence',
  4: 'Limited Evidence',
  5: 'Traditional Use',
};

const SAFETY_LABELS: Record<string, { label: string; class: string }> = {
  well_tolerated: { label: 'Well Tolerated', class: 'safe' },
  minor_side_effects: { label: 'Minor Side Effects', class: 'caution' },
  significant_concerns: { label: 'Use With Caution', class: 'warning' },
  unknown: { label: 'Safety Unknown', class: 'caution' },
};

export default function RemedyCard({ result }: RemedyCardProps) {
  const evidenceLevel = result.evidence_level || 5;
  const safetyInfo = SAFETY_LABELS[result.safety_profile || 'unknown'];

  const destination = result.type === 'condition'
    ? `/condition/${result.id}`
    : result.type === 'compound'
      ? `/compound/${result.id}`
      : `/remedy/${result.id}`;

  return (
    <Link to={destination} className="remedy-card">
      <div className="remedy-card-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-1)' }}>
            <span className={`type-tag type-${result.type}`}>
              {result.type}
            </span>
          </div>
          <h3 className="remedy-name">{result.name}</h3>
          {result.scientific_name && (
            <p className="remedy-scientific">{result.scientific_name}</p>
          )}
        </div>
        {result.type === 'remedy' && (
          <span className={`evidence-badge level-${evidenceLevel}`}>
            Level {evidenceLevel}
          </span>
        )}
      </div>

      {result.summary && (
        <p className="remedy-description">{result.summary}</p>
      )}

      {result.indications && result.indications.length > 0 && (
        <div className="remedy-indications">
          {result.indications.slice(0, 3).map((ind, idx) => (
            <span key={idx} className="indication-tag">
              {ind.indication_name}
            </span>
          ))}
          {result.indications.length > 3 && (
            <span className="indication-tag">
              +{result.indications.length - 3} more
            </span>
          )}
        </div>
      )}

      {result.type === 'remedy' && (
        <div className="remedy-meta">
          <div className="meta-item">
            <span className={`safety-indicator ${safetyInfo.class}`} />
            <span>{safetyInfo.label}</span>
          </div>
          <div className="meta-item">
            <span>{EVIDENCE_LABELS[evidenceLevel]}</span>
          </div>
        </div>
      )}
    </Link>
  );
}
