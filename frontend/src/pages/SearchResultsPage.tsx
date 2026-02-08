import { useState, useEffect, type FormEvent } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, Filter } from 'lucide-react';
import api from '../api/client';
import RemedyCard from '../components/RemedyCard';

export default function SearchResultsPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialQuery = searchParams.get('q') || '';

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [evidenceFilter, setEvidenceFilter] = useState<number[]>([1, 2, 3, 4, 5]);
  const [typeFilter, setTypeFilter] = useState<'all' | 'remedy' | 'condition' | 'compound'>('all');

  // Update search when URL changes
  useEffect(() => {
    setSearchQuery(searchParams.get('q') || '');
  }, [searchParams]);

  // Fetch search results
  const { data: results, isLoading, error } = useQuery({
    queryKey: ['search', initialQuery, typeFilter, evidenceFilter],
    queryFn: async () => {
      return api.search({
        q: initialQuery || '',
        type: typeFilter,
        evidence_level_min: Math.min(...evidenceFilter),
        evidence_level_max: Math.max(...evidenceFilter),
        limit: 50,
      });
    },
    enabled: true,
  });

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const toggleEvidence = (level: number) => {
    setEvidenceFilter(prev =>
      prev.includes(level)
        ? prev.filter(l => l !== level)
        : [...prev, level].sort()
    );
  };

  return (
    <div className="container" style={{ padding: 'var(--space-8) 0' }}>
      {/* Search Bar */}
      <form onSubmit={handleSearch} className="search-container" style={{ marginBottom: 'var(--space-8)' }}>
        <div className="search-bar">
          <div className="search-icon">
            <Search size={24} />
          </div>
          <input
            type="text"
            className="search-input"
            placeholder="Search remedies, conditions, or compounds..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button type="submit" className="search-button">
            Search
          </button>
        </div>
      </form>

      {/* Filters */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 'var(--space-4)',
        marginBottom: 'var(--space-8)',
        padding: 'var(--space-4)',
        background: 'var(--bg-secondary)',
        borderRadius: 'var(--radius-xl)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          <Filter size={18} />
          <span style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>Filters:</span>
        </div>

        {/* Type Filter */}
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          {(['all', 'remedy', 'condition', 'compound'] as const).map(type => (
            <button
              key={type}
              type="button"
              className={`filter-chip ${typeFilter === type ? 'active' : ''}`}
              onClick={() => setTypeFilter(type)}
            >
              {type === 'all' ? 'All' : type === 'remedy' ? 'Remedies' : type === 'condition' ? 'Conditions' : 'Compounds'}
            </button>
          ))}
        </div>

        <div style={{ width: '1px', height: '24px', background: 'var(--color-gray-300)' }} />

        {/* Evidence Level Filter */}
        <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
          <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>Evidence:</span>
          {[1, 2, 3, 4, 5].map(level => (
            <button
              key={level}
              type="button"
              className={`filter-chip ${evidenceFilter.includes(level) ? 'active' : ''}`}
              onClick={() => toggleEvidence(level)}
            >
              Level {level}
            </button>
          ))}
        </div>
      </div>

      {/* Results Header */}
      <div className="results-header">
        <p className="results-count">
          {isLoading ? (
            'Searching...'
          ) : results ? (
            <>
              Found <strong>{results.total_results}</strong> results
              {initialQuery && <> for "<strong>{initialQuery}</strong>"</>}
            </>
          ) : (
            'Enter a search term'
          )}
        </p>
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="loading">
          <div className="loading-spinner" />
          <p>Searching database...</p>
        </div>
      ) : error ? (
        <div className="empty-state">
          <h3>Error loading results</h3>
          <p>Please make sure the backend server is running.</p>
        </div>
      ) : results && results.results.length > 0 ? (
        <div className="results-grid">
          {results.results.map((result) => (
            <RemedyCard key={`${result.type}-${result.id}`} result={result} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-icon">
            <Search size={32} />
          </div>
          <h3>No results found</h3>
          <p>Try adjusting your search or filters</p>
        </div>
      )}
    </div>
  );
}
