import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Check, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(email, password);
      // Smart role-based routing: admin to admin control panel, customer to customer dashboard
      if (user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-split-page">
      {/* ----------------- LEFT SECTION: ShopEase Branding & Welcome ----------------- */}
      <div className="login-left-panel">
        {/* Subtle decorative background vector arcs */}
        <div className="login-bg-decoration" aria-hidden="true">
          <svg viewBox="0 0 600 700" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="520" cy="180" r="290" stroke="rgba(214, 164, 65, 0.12)" strokeWidth="1.5" />
            <circle cx="520" cy="180" r="410" stroke="rgba(214, 164, 65, 0.08)" strokeWidth="1.5" />
            <circle cx="120" cy="620" r="240" fill="rgba(214, 164, 65, 0.08)" />
          </svg>
        </div>

        {/* Top-Left: ShopEase Logo & Name */}
        <div className="login-left-header">
          <Link to="/" className="login-brand-link">
            <div className="login-brand-icon">
              <ShoppingBag size={18} />
            </div>
            <span className="login-brand-title">SHOPEASE</span>
          </Link>
        </div>

        {/* Middle: Welcome Headings & Supporting Text */}
        <div className="login-left-body">
          <div className="login-welcome-tag">WELCOME BACK</div>

          <h1 className="login-hero-heading">
            Your shopping journey <span className="login-highlight">starts here.</span>
          </h1>

          <p className="login-hero-description">
            Sign in to your ShopEase account to explore quality products, manage your shopping cart, and keep track of your orders with ease.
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

      {/* ----------------- RIGHT SECTION: Login Form (Warm Off-White) ----------------- */}
      <div className="login-right-panel">
        <div className="login-form-wrapper">
          {/* Section Header */}
          <div className="login-form-tag">SHOPEASE ACCOUNT</div>
          <h2 className="login-form-heading">Sign in.</h2>
          <p className="login-form-subtitle">Enter your account details to continue shopping.</p>

          {/* Error Alert */}
          {error && (
            <div className="login-error-alert" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate>
            {/* Email Address */}
            <div className="login-field-group">
              <label htmlFor="login-email" className="login-field-label">
                EMAIL ADDRESS
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="login-input-control"
                autoComplete="email"
              />
            </div>

            {/* Password */}
            <div className="login-field-group">
              <label htmlFor="login-password" className="login-field-label">
                PASSWORD
              </label>
              <div className="login-password-wrapper">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="login-input-control login-password-input"
                  autoComplete="current-password"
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

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="login-submit-btn"
            >
              {loading ? 'AUTHENTICATING...' : 'SIGN IN →'}
            </button>
          </form>

          {/* Registration Link */}
          <div className="login-footer-text">
            Don't have an account?{' '}
            <Link to="/register" className="login-create-account-link">
              Create one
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

export default Login;
