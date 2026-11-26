import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Edit3, 
  Check, 
  X, 
  Shield, 
  ArrowLeft, 
  CheckCircle, 
  AlertCircle,
  Calendar,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';

const MyProfile = () => {
  const { user, updateUser } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    address: '',
  });

  const [validationErrors, setValidationErrors] = useState({});

  // Sync state with current user profile
  useEffect(() => {
    if (user) {
      setFormData({
        full_name: user.full_name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
      });
    }
  }, [user]);

  // Handle form change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear specific field validation error when user types
    if (validationErrors[name]) {
      setValidationErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  // Validate form
  const validate = () => {
    const errors = {};
    if (!formData.full_name.trim() || formData.full_name.trim().length < 2) {
      errors.full_name = 'Full name is required (minimum 2 characters).';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim() || !emailRegex.test(formData.email.trim())) {
      errors.email = 'Please provide a valid email address.';
    }

    if (formData.phone && formData.phone.trim().length > 0) {
      // Basic phone format sanity check: numbers, spaces, dashes, parentheses, plus
      const phoneRegex = /^[\d\s+\-()]{7,25}$/;
      if (!phoneRegex.test(formData.phone.trim())) {
        errors.phone = 'Please provide a valid phone number format.';
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Cancel edit mode
  const handleCancel = () => {
    if (user) {
      setFormData({
        full_name: user.full_name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
      });
    }
    setValidationErrors({});
    setErrorMsg('');
    setIsEditing(false);
  };

  // Submit profile updates
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!validate()) {
      return;
    }

    setLoading(true);
    try {
      const updatedUser = await authAPI.updateProfile({
        full_name: formData.full_name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim() || null,
        address: formData.address.trim() || null,
      });

      // Immediately update auth state so Navbar and Welcome section reflect new details
      updateUser(updatedUser);
      setSuccessMsg('Your profile has been successfully updated.');
      setIsEditing(false);

      // Auto-hide success notification after 5 seconds
      setTimeout(() => {
        setSuccessMsg('');
      }, 5000);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Format member since date
  const memberSince = user?.created_at 
    ? new Date(user.created_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    : 'Valued Customer';

  return (
    <div className="profile-page-luxury">
      <div className="container" style={{ maxWidth: '860px' }}>
        
        {/* Breadcrumb / Back Link */}
        <div className="profile-nav-back">
          <Link to="/dashboard" className="back-to-shop-link">
            <ArrowLeft size={16} />
            <span>Back to Shopping</span>
          </Link>
        </div>

        {/* Feedback Notifications */}
        {successMsg && (
          <div className="profile-alert success">
            <CheckCircle size={20} className="alert-icon" />
            <div>
              <strong>Profile Updated</strong>
              <p>{successMsg}</p>
            </div>
            <button onClick={() => setSuccessMsg('')} className="alert-close"><X size={16} /></button>
          </div>
        )}

        {errorMsg && (
          <div className="profile-alert error">
            <AlertCircle size={20} className="alert-icon" />
            <div>
              <strong>Update Error</strong>
              <p>{errorMsg}</p>
            </div>
            <button onClick={() => setErrorMsg('')} className="alert-close"><X size={16} /></button>
          </div>
        )}

        {/* Main Profile Card */}
        <div className="profile-main-card">
          
          {/* Card Header Banner with Avatar & Edit Action */}
          <div className="profile-card-header">
            <div className="profile-header-user-info">
              <div className="profile-avatar-large">
                <User size={36} color="#171613" />
              </div>
              <div className="profile-header-text">
                <div className="profile-name-badge-row">
                  <h1 className="profile-header-name">{user?.full_name || 'Customer Profile'}</h1>
                  <span className="profile-role-pill">
                    <Sparkles size={12} color="#D6A441" />
                    <span>{user?.role === 'admin' ? 'Administrator' : 'Customer'}</span>
                  </span>
                </div>
                <p className="profile-header-email">{user?.email}</p>
                <div className="profile-member-date">
                  <Calendar size={13} color="#756D62" />
                  <span>Member since {memberSince}</span>
                </div>
              </div>
            </div>

            {!isEditing && (
              <button 
                type="button" 
                onClick={() => setIsEditing(true)}
                className="btn-edit-profile-luxury"
              >
                <Edit3 size={16} />
                <span>Edit Profile</span>
              </button>
            )}
          </div>

          {/* Card Body: View Mode or Edit Form */}
          <div className="profile-card-body">
            {!isEditing ? (
              /* ================= VIEW MODE ================= */
              <div className="profile-view-grid">
                
                {/* 1. Full Name */}
                <div className="profile-field-item">
                  <div className="field-icon-box">
                    <User size={18} color="#D6A441" />
                  </div>
                  <div className="field-content">
                    <span className="field-label">Full Name</span>
                    <span className="field-value">{user?.full_name || 'Not provided'}</span>
                  </div>
                </div>

                {/* 2. Email Address */}
                <div className="profile-field-item">
                  <div className="field-icon-box">
                    <Mail size={18} color="#D6A441" />
                  </div>
                  <div className="field-content">
                    <span className="field-label">Email Address</span>
                    <span className="field-value">{user?.email || 'Not provided'}</span>
                  </div>
                </div>

                {/* 3. Phone Number */}
                <div className="profile-field-item">
                  <div className="field-icon-box">
                    <Phone size={18} color="#D6A441" />
                  </div>
                  <div className="field-content">
                    <span className="field-label">Phone Number</span>
                    <span className="field-value">{user?.phone || 'Not provided yet'}</span>
                  </div>
                </div>

                {/* 4. Delivery Address */}
                <div className="profile-field-item profile-field-full">
                  <div className="field-icon-box">
                    <MapPin size={18} color="#D6A441" />
                  </div>
                  <div className="field-content">
                    <span className="field-label">Default Delivery Address</span>
                    <span className="field-value">
                      {user?.address || 'No delivery address saved. Click "Edit Profile" to add your address.'}
                    </span>
                  </div>
                </div>

              </div>
            ) : (
              /* ================= EDIT MODE ================= */
              <form onSubmit={handleSubmit} className="profile-edit-form">
                <div className="form-grid-2col">
                  
                  {/* Full Name Input */}
                  <div className="form-group">
                    <label className="form-label" htmlFor="full_name">
                      Full Name <span className="text-danger">*</span>
                    </label>
                    <div className="input-with-icon">
                      <User size={18} className="input-icon" />
                      <input
                        type="text"
                        id="full_name"
                        name="full_name"
                        value={formData.full_name}
                        onChange={handleChange}
                        className={`form-input ${validationErrors.full_name ? 'is-invalid' : ''}`}
                        placeholder="e.g. Keerthi Sreeja"
                        disabled={loading}
                      />
                    </div>
                    {validationErrors.full_name && (
                      <span className="field-error-text">{validationErrors.full_name}</span>
                    )}
                  </div>

                  {/* Email Address Input */}
                  <div className="form-group">
                    <label className="form-label" htmlFor="email">
                      Email Address <span className="text-danger">*</span>
                    </label>
                    <div className="input-with-icon">
                      <Mail size={18} className="input-icon" />
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className={`form-input ${validationErrors.email ? 'is-invalid' : ''}`}
                        placeholder="name@example.com"
                        disabled={loading}
                      />
                    </div>
                    {validationErrors.email && (
                      <span className="field-error-text">{validationErrors.email}</span>
                    )}
                  </div>

                  {/* Phone Number Input */}
                  <div className="form-group">
                    <label className="form-label" htmlFor="phone">
                      Phone Number
                    </label>
                    <div className="input-with-icon">
                      <Phone size={18} className="input-icon" />
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className={`form-input ${validationErrors.phone ? 'is-invalid' : ''}`}
                        placeholder="+1 (555) 000-0000"
                        disabled={loading}
                      />
                    </div>
                    {validationErrors.phone && (
                      <span className="field-error-text">{validationErrors.phone}</span>
                    )}
                  </div>

                  {/* Empty cell for grid balance */}
                  <div className="form-group-note">
                    <span className="text-muted-tip">
                      Used for order delivery confirmations and SMS status tracking.
                    </span>
                  </div>

                  {/* Delivery Address Input (Full width) */}
                  <div className="form-group form-group-full">
                    <label className="form-label" htmlFor="address">
                      Default Delivery Address
                    </label>
                    <div className="input-with-icon input-textarea-wrap">
                      <MapPin size={18} className="input-icon textarea-icon" />
                      <textarea
                        id="address"
                        name="address"
                        rows="3"
                        value={formData.address}
                        onChange={handleChange}
                        className="form-input form-textarea"
                        placeholder="Enter your street address, apartment/suite, city, state, and zip code..."
                        disabled={loading}
                      />
                    </div>
                  </div>

                </div>

                {/* Form Action Buttons: Save Changes & Cancel */}
                <div className="profile-form-actions">
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="btn-cancel-luxury"
                    disabled={loading}
                  >
                    <X size={16} />
                    <span>Cancel</span>
                  </button>

                  <button
                    type="submit"
                    className="btn-save-luxury"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <div className="button-spinner"></div>
                        <span>Saving Changes...</span>
                      </>
                    ) : (
                      <>
                        <Check size={16} />
                        <span>Save Changes</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Security & Password Footer Notice */}
          <div className="profile-security-notice">
            <Shield size={16} color="#756D62" />
            <span>
              Passwords and authentication credentials are encrypted securely. Password changes are managed via account security settings.
            </span>
          </div>

        </div>

      </div>
    </div>
  );
};

export default MyProfile;
