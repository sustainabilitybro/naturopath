import { Link } from 'react-router-dom';
import { Leaf } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-brand">
            <Link to="/" className="logo">
              <div className="logo-icon">
                <Leaf size={24} />
              </div>
              <span>Natural Remedies DB</span>
            </Link>
            <p>
              Comprehensive, evidence-graded database of natural remedies and holistic modalities.
              Built with rigorous scientific standards while respecting traditional knowledge.
            </p>
          </div>
          
          <div className="footer-column">
            <h4>Explore</h4>
            <ul className="footer-links">
              <li><Link to="/search?q=">Browse Remedies</Link></li>
              <li><Link to="/search?type=condition">Conditions</Link></li>
              <li><a href="#compounds">Compounds</a></li>
              <li><a href="#interactions">Interaction Checker</a></li>
            </ul>
          </div>
          
          <div className="footer-column">
            <h4>Resources</h4>
            <ul className="footer-links">
              <li><a href="#evidence">Evidence Grading</a></li>
              <li><a href="#research">For Researchers</a></li>
              <li><a href="#clinicians">For Clinicians</a></li>
              <li><a href="#api">API Documentation</a></li>
            </ul>
          </div>
          
          <div className="footer-column">
            <h4>About</h4>
            <ul className="footer-links">
              <li><a href="#mission">Our Mission</a></li>
              <li><a href="#team">Advisory Board</a></li>
              <li><a href="#methodology">Methodology</a></li>
              <li><a href="#contact">Contact</a></li>
            </ul>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>
            Natural Remedies Database. All evidence grades are for informational purposes only.
            Always consult healthcare providers before starting any treatment.
          </p>
        </div>
      </div>
    </footer>
  );
}
