import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Leaf,
  Shield,
  Activity,
  Stethoscope,
  BookOpen,
  ClipboardList,
  LayoutDashboard,
  ChevronDown
} from 'lucide-react';

export default function Header() {
  const [healthDropdownOpen, setHealthDropdownOpen] = useState(false);

  return (
    <header className="header">
      <div className="header-inner container">
        <Link to="/" className="logo">
          <div className="logo-icon">
            <Leaf size={24} />
          </div>
          <span>Naturopath OS</span>
        </Link>

        <nav className="nav">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/search?q=" className="nav-link">Browse</Link>

          {/* Health Features Dropdown */}
          <div
            className="nav-dropdown"
            onMouseEnter={() => setHealthDropdownOpen(true)}
            onMouseLeave={() => setHealthDropdownOpen(false)}
          >
            <button className="nav-link dropdown-trigger">
              <Activity size={16} />
              Health Tools
              <ChevronDown size={14} className={healthDropdownOpen ? 'rotated' : ''} />
            </button>

            {healthDropdownOpen && (
              <div className="dropdown-menu">
                <Link to="/symptom-checker" className="dropdown-item">
                  <Stethoscope size={18} />
                  <div>
                    <span className="item-title">Symptom Checker</span>
                    <span className="item-desc">Find remedies for your symptoms</span>
                  </div>
                </Link>
                <Link to="/dashboard" className="dropdown-item">
                  <LayoutDashboard size={18} />
                  <div>
                    <span className="item-title">Health Dashboard</span>
                    <span className="item-desc">Track your health journey</span>
                  </div>
                </Link>
                <Link to="/protocols" className="dropdown-item">
                  <ClipboardList size={18} />
                  <div>
                    <span className="item-title">Protocol Generator</span>
                    <span className="item-desc">Personalized treatment plans</span>
                  </div>
                </Link>
                <Link to="/encyclopedia" className="dropdown-item">
                  <BookOpen size={18} />
                  <div>
                    <span className="item-title">Encyclopedia</span>
                    <span className="item-desc">Comprehensive condition guide</span>
                  </div>
                </Link>
              </div>
            )}
          </div>

          <Link to="/interactions" className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Shield size={16} />
            Interactions
          </Link>
        </nav>
      </div>

      <style>{`
        .nav-dropdown {
          position: relative;
        }
        
        .dropdown-trigger {
          display: flex;
          align-items: center;
          gap: 6px;
          background: none;
          border: none;
          font-size: inherit;
          font-family: inherit;
          color: inherit;
          cursor: pointer;
          padding: var(--space-2) var(--space-3);
        }
        
        .dropdown-trigger svg.rotated {
          transform: rotate(180deg);
        }
        
        .dropdown-trigger svg {
          transition: transform 0.2s ease;
        }
        
        .dropdown-menu {
          position: absolute;
          top: 100%;
          left: 0;
          min-width: 280px;
          background: white;
          border: 1px solid var(--color-gray-200);
          border-radius: var(--radius-xl);
          box-shadow: var(--shadow-xl);
          padding: var(--space-2);
          z-index: 100;
          animation: dropdownFadeIn 0.2s ease;
        }
        
        @keyframes dropdownFadeIn {
          from {
            opacity: 0;
            transform: translateY(-8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .dropdown-item {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          padding: var(--space-3) var(--space-4);
          text-decoration: none;
          color: var(--text-primary);
          border-radius: var(--radius-lg);
          transition: background 0.15s ease;
        }
        
        .dropdown-item:hover {
          background: var(--color-primary-50);
        }
        
        .dropdown-item svg {
          color: var(--color-primary-600);
          flex-shrink: 0;
        }
        
        .dropdown-item div {
          display: flex;
          flex-direction: column;
        }
        
        .item-title {
          font-weight: 500;
          font-size: var(--text-sm);
        }
        
        .item-desc {
          font-size: var(--text-xs);
          color: var(--text-tertiary);
        }
      `}</style>
    </header>
  );
}
