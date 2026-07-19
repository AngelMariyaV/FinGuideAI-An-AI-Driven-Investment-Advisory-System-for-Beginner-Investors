import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, BrainCircuit, Smartphone, Database, Lock } from 'lucide-react';
import Header from '../components/Header';

const Landing = ({ isAuthenticated, onLogout }) => {
  return (
    <div className="saas-container animate-fade-in">
      <Header isAuthenticated={isAuthenticated} onLogout={onLogout} />

      {/* Hero Section */}
      <section className="hero-section">
        <h1 className="hero-title">Book Your Financial Future Easily</h1>
        <p className="hero-subtitle">
          FinGuide enables beginners to search for top stocks, analyze AI-driven market trends, and secure their financial portfolio—all in one place.
        </p>
        <div className="flex gap-4">
          {isAuthenticated ? (
            <>
              <Link to="/dashboard" className="btn btn-primary" style={{ padding: '16px 32px', fontSize: '1.2rem' }}>Go to Dashboard</Link>
              <button onClick={onLogout} className="btn btn-secondary" style={{ padding: '16px 32px', fontSize: '1.2rem', cursor: 'pointer' }}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/register" className="btn btn-primary" style={{ padding: '16px 32px', fontSize: '1.2rem' }}>Start Free Trial</Link>
              <Link to="/login" className="btn btn-secondary" style={{ padding: '16px 32px', fontSize: '1.2rem' }}>Login to Dashboard</Link>
            </>
          )}
        </div>
      </section>

      {/* Feature 1 */}
      <section id="features" className="feature-section">
        <div className="feature-content">
          <h2>Consult with AI Online</h2>
          <p>
            Whether it is a second opinion on a stock or a follow-up question on basic finance, why risk guessing when you can consult our AI assistant online instantly?
          </p>
          <Link to={isAuthenticated ? "/dashboard" : "/register"} className="btn btn-secondary">Try FinGuide Assistant</Link>
        </div>
        <div className="feature-image-placeholder">
          <div className="text-center">
            <BrainCircuit size={60} className="text-primary mb-3 mx-auto" />
            <h3 className="text-muted">AI Chatbot Integration</h3>
          </div>
        </div>
      </section>

      {/* Feature 2 (Alternate) */}
      <section className="feature-section alternate">
        <div className="feature-content">
          <h2>Manage Your Financial Records</h2>
          <p>
            All your financial goals, risk assessments, and portfolio predictions are securely kept in your account. Just login to our dashboard, and all records will be in one organized place.
          </p>
          <Link to={isAuthenticated ? "/dashboard" : "/register"} className="btn btn-secondary">Go to Dashboard</Link>
        </div>
        <div className="feature-image-placeholder">
          <div className="text-center">
            <Database size={60} className="text-accent mb-3 mx-auto" />
            <h3 className="text-muted">Secure Data Management</h3>
          </div>
        </div>
      </section>

      {/* Feature 3 */}
      <section className="feature-section">
        <div className="feature-content">
          <h2>Download Our FinGuide App</h2>
          <p>
            Track your stocks, book your financial milestones, and access your risk profile using our upcoming mobile app. Access anytime, anywhere.
          </p>
          <div className="flex gap-3 mt-4">
            <button className="btn btn-primary" disabled>Play Store</button>
            <button className="btn btn-secondary" disabled>App Store</button>
          </div>
        </div>
        <div className="feature-image-placeholder">
          <div className="text-center">
            <Smartphone size={60} className="text-primary mb-3 mx-auto" />
            <h3 className="text-muted">Mobile App Coming Soon</h3>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="testimonials-section">
        <h2>What Our Users Say</h2>
        <div className="testimonials-grid">
          <div className="glass-panel testimonial-card">
            <p>"FinGuide's dashboard is simple and easy to use. When I ask the AI chatbot a question, the beginner-friendly answers help a lot. The platform is very responsive, and I highly recommend it."</p>
            <h4 className="text-primary">- Sarah J.</h4>
          </div>
          <div className="glass-panel testimonial-card">
            <p>"After looking at various apps, I finally zeroed down to FinGuide. The risk assessment questionnaire and AI trend predictions are highly appreciated. I highly recommend FinGuide."</p>
            <h4 className="text-accent">- Mark T.</h4>
          </div>
          <div className="glass-panel testimonial-card">
            <p>"My entire portfolio is easily tracked with FinGuide. The software is very easy to use and the whole workflow is seamless for fetching stock insights. We are very happy with their AI quality."</p>
            <h4 className="text-primary">- Emily R.</h4>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="security" className="saas-footer">
        <div className="footer-grid">
          <div className="footer-column">
            <h4>Quick Links</h4>
            <ul>
              <li><a href="#">Home</a></li>
              <li><a href="#">About Us</a></li>
              <li><a href="#">Pricing</a></li>
              <li><a href="#">FAQ</a></li>
            </ul>
          </div>
          <div className="footer-column">
            <h4>Products</h4>
            <ul>
              <li><a href="#">Dashboard Insights</a></li>
              <li><a href="#">Risk Profiler</a></li>
              <li><a href="#">AI Chatbot</a></li>
              <li><a href="#">Learn</a></li>
            </ul>
          </div>
          <div className="footer-column">
            <h4>Security</h4>
            <ul>
              <li><Lock size={14} className="inline mr-1" /> Bank-level Security</li>
              <li><Lock size={14} className="inline mr-1" /> SHA-256 Encryption</li>
              <li><Lock size={14} className="inline mr-1" /> Multi Geography Backup</li>
            </ul>
          </div>
          <div className="footer-column">
            <h4>Contact Us</h4>
            <ul>
              <li>support@finguide.com</li>
              <li>+1 (555) 123-4567</li>
              <li>123 Wall Street, NY</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p>Copyright © 2026 FinGuide - All Rights Reserved | Privacy Policy</p>
        </div>
      </footer>
      
    </div>
  );
};

export default Landing;
