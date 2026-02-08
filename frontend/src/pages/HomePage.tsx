import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, Sparkles, BookOpen, Shield, FlaskConical } from 'lucide-react';
import api from '../api/client';
import RemedyCard from '../components/RemedyCard';

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  // Fetch featured remedies
  const { data: featuredRemedies, isLoading } = useQuery({
    queryKey: ['featuredRemedies'],
    queryFn: async () => {
      const results = await api.search({ q: '', type: 'remedy', limit: 6 });
      return results.results;
    },
  });

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const quickSearches = [
    'Turmeric',
    'Ashwagandha',
    'Anxiety',
    'Inflammation',
    'Sleep',
    'Immune Support',
  ];

  return (
    <>
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <div className="hero-badge">
              <Sparkles size={16} />
              <span>Evidence-Based Natural Medicine Database</span>
            </div>
            
            <h1 className="hero-title">
              Discover Nature's Remedies,
              <br />
              Backed by Science
            </h1>
            
            <p className="hero-subtitle">
              Explore our comprehensive database of natural remedies with rigorous
              evidence grading, safety profiles, and clinical research.
            </p>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="search-container">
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

              {/* Quick Searches */}
              <div className="filters-bar">
                {quickSearches.map((term) => (
                  <button
                    key={term}
                    type="button"
                    className="filter-chip"
                    onClick={() => navigate(`/search?q=${encodeURIComponent(term)}`)}
                  >
                    {term}
                  </button>
                ))}
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section style={{ padding: 'var(--space-16) 0', background: 'var(--bg-secondary)' }}>
        <div className="container">
          <h2 style={{ textAlign: 'center', marginBottom: 'var(--space-12)' }}>
            Why Natural Remedies Database?
          </h2>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 'var(--space-8)'
          }}>
            <FeatureCard
              icon={<BookOpen size={32} />}
              title="Evidence-Graded"
              description="Every remedy is rated on a 5-level evidence scale, from meta-analyses to traditional use only."
            />
            <FeatureCard
              icon={<Shield size={32} />}
              title="Safety-First"
              description="Comprehensive safety profiles including adverse events, drug interactions, and contraindications."
            />
            <FeatureCard
              icon={<FlaskConical size={32} />}
              title="Research-Backed"
              description="Direct links to clinical trials, systematic reviews, and primary research sources."
            />
          </div>
        </div>
      </section>

      {/* Featured Remedies */}
      <section className="results-section">
        <div className="container">
          <div className="results-header">
            <h2>Featured Remedies</h2>
            <button
              className="filter-chip"
              onClick={() => navigate('/search?q=')}
            >
              View All
            </button>
          </div>

          {isLoading ? (
            <div className="loading">
              <div className="loading-spinner" />
              <p>Loading remedies...</p>
            </div>
          ) : featuredRemedies && featuredRemedies.length > 0 ? (
            <div className="results-grid">
              {featuredRemedies.map((remedy) => (
                <RemedyCard key={remedy.id} result={remedy} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">
                <Search size={32} />
              </div>
              <h3>No remedies found</h3>
              <p>Try starting the backend server to load data.</p>
            </div>
          )}
        </div>
      </section>

      {/* Evidence Levels Explanation */}
      <section style={{ padding: 'var(--space-16) 0', background: 'var(--bg-secondary)' }}>
        <div className="container" style={{ maxWidth: '900px' }}>
          <h2 style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
            Understanding Evidence Levels
          </h2>
          <p style={{ textAlign: 'center', marginBottom: 'var(--space-8)', color: 'var(--text-secondary)' }}>
            We grade evidence quality to help you make informed decisions
          </p>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <EvidenceLevelRow
              level={1}
              label="Strong Evidence"
              description="Multiple large RCTs or meta-analyses with consistent positive findings"
            />
            <EvidenceLevelRow
              level={2}
              label="Good Evidence"
              description="Large RCT or multiple moderate RCTs with positive findings"
            />
            <EvidenceLevelRow
              level={3}
              label="Moderate Evidence"
              description="Smaller RCTs, quasi-experimental, or observational studies"
            />
            <EvidenceLevelRow
              level={4}
              label="Limited Evidence"
              description="Case reports, expert opinion, or limited observational data"
            />
            <EvidenceLevelRow
              level={5}
              label="Traditional Use"
              description="Traditional use only, in vitro/animal studies, theoretical basis"
            />
          </div>
        </div>
      </section>
    </>
  );
}

function FeatureCard({ icon, title, description }: { 
  icon: React.ReactNode; 
  title: string; 
  description: string;
}) {
  return (
    <div style={{
      background: 'var(--bg-primary)',
      border: '1px solid var(--color-gray-200)',
      borderRadius: 'var(--radius-xl)',
      padding: 'var(--space-8)',
      textAlign: 'center'
    }}>
      <div style={{ 
        color: 'var(--color-primary-500)', 
        marginBottom: 'var(--space-4)',
        display: 'flex',
        justifyContent: 'center'
      }}>
        {icon}
      </div>
      <h3 style={{ fontSize: 'var(--text-xl)', marginBottom: 'var(--space-2)' }}>{title}</h3>
      <p style={{ color: 'var(--text-secondary)', margin: 0 }}>{description}</p>
    </div>
  );
}

function EvidenceLevelRow({ level, label, description }: {
  level: number;
  label: string;
  description: string;
}) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--space-4)',
      padding: 'var(--space-4)',
      background: 'var(--bg-primary)',
      borderRadius: 'var(--radius-lg)',
      border: '1px solid var(--color-gray-200)'
    }}>
      <span className={`evidence-badge level-${level}`} style={{ minWidth: '100px', justifyContent: 'center' }}>
        Level {level}
      </span>
      <div>
        <strong>{label}</strong>
        <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
          {description}
        </p>
      </div>
    </div>
  );
}
