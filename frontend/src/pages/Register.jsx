import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Check, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }

    if (!formData.email.trim()) {
      setError('Please enter a valid email address.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match. Please verify.');
      return;
    }

    setLoading(true);
    try {
      await register(formData.fullName, formData.email, formData.password, formData.confirmPassword);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed. Try a different email address.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-split-page">
      {/* ----------------- LEFT SECTION: Branding & Welcome (Dark) ----------------- */}
      <div className="login-left-panel">
        {/* Subtle decorative background vector arcs */}
        <div className="login-bg-decoration" aria-hidden="true">
          <svg viewBox="0 0 600 700" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="520" cy="180" r="290" stroke="rgba(214, 164, 65, 0.12)" strokeWidth="1.5" />
            <circle cx="520" cy="180" r="410" stroke="rgba(214, 164, 65, 0.08)" strokeWidth="1.5" />
            <circle cx="120" cy="620" r="240" fill="rgba(214, 164, 65, 0.08)" />
          </svg>
        </div>

        {/* Top-Left: ShopEase Logo & Name (No back-arrow button) */}
        <div className="login-left-header">
          <Link to="/" className="login-brand-link">
            <div className="login-brand-icon">
              <ShoppingBag size={18} />
            </div>
            <span className="login-brand-title">SHOPEASE</span>
          </Link>
        </div>

        {/* Middle: Registration Welcome Headings & Supporting Text */}
        <div className="login-left-body">
          <div className="login-welcome-tag">JOIN SHOPEASE</div>

          <h1 className="login-hero-heading">
            Your shopping journey <span className="login-highlight">starts here.</span>
          </h1>

          <p className="login-hero-description">
            Create your ShopEase account to explore quality products, discover your favorites, and enjoy a simple and convenient shopping experience.
          </p>
        </div>

        {/* Bottom: 3 Benefits with Check Icons */}
        <div className="login-benefits-list">
          <div className="login-benefit-item">
            <div className="login-check-box">
              <Check size={12} strokeWidth={3} />
            </div>
            <span>Discover Quality Products</span>
          </div>

          <div className="login-benefit-item">
            <div className="login-check-box">
              <Check size={12} strokeWidth={3} />
            </div>
            <span>Easy Shopping Experience</span>
          </div>

          <div className="login-benefit-item">
            <div className="login-check-box">
              <Check size={12} strokeWidth={3} />
            </div>
            <span>Track Your Orders</span>
          </div>
        </div>
      </div>

      {/* ----------------- RIGHT SECTION: Registration Form (Warm Off-White) ----------------- */}
      <div className="login-right-panel">
        <div className="login-form-wrapper">
          {/* Section Header */}
          <div className="login-form-tag">SHOPEASE ACCOUNT</div>
          <h2 className="login-form-heading">Create Account</h2>
          <p className="login-form-subtitle">Sign up to get started with ShopEase.</p>

          {/* Error Alert */}
          {error && (
            <div className="login-error-alert" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate>
            {/* Full Name */}
            <div className="login-field-group">
              <label htmlFor="reg-name" className="login-field-label">
                FULL NAME
              </label>
              <input
                id="reg-name"
                type="text"
                name="fullName"
                required
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Enter your full name"
                className="login-input-control"
                autoComplete="name"
              />
            </div>

            {/* Email Address */}
            <div className="login-field-group">
              <label htmlFor="reg-email" className="login-field-label">
                EMAIL ADDRESS
              </label>
              <input
                id="reg-email"
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email address"
                className="login-input-control"
                autoComplete="email"
              />
            </div>

            {/* Password with Eye Toggle */}
            <div className="login-field-group">
              <label htmlFor="reg-password" className="login-field-label">
                PASSWORD
              </label>
              <div className="login-password-wrapper">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create a password (min 6 characters)"
                  className="login-input-control login-password-input"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="login-eye-btn"
                  title={showPassword ? 'Hide password' : 'Show password'}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Confirm Password with Eye Toggle */}
            <div className="login-field-group">
              <label htmlFor="reg-confirm-password" className="login-field-label">
                CONFIRM PASSWORD
              </label>
              <div className="login-password-wrapper">
                <input
                  id="reg-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm your password"
                  className="login-input-control login-password-input"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="login-eye-btn"
                  title={showConfirmPassword ? 'Hide password' : 'Show password'}
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="login-submit-btn"
            >
              {loading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT →'}
            </button>
          </form>

          {/* Sign In Link */}
          <div className="login-footer-text">
            Already have an account?{' '}
            <Link to="/login" className="login-create-account-link">
              Sign in
            </Link>
          </div>

          {/* Back to Homepage Link */}
          <div className="login-back-home-wrap">
            <Link to="/" className="login-back-home-link">
              ← Back to ShopEase
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
