import axios from 'axios';
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  FiMail,
  FiLock,
  FiUser,
  FiPhone,
  FiCamera,
  FiEye,
  FiEyeOff,
  FiArrowRight,
  FiCheckCircle,
  FiAlertCircle
} from 'react-icons/fi';
import { API, useAuth } from '../Contexts/AllContext';
import '../Style/Login.css';

const AuthForm = () => {
  const [activeTab, setActiveTab] = useState('login'); // 'login' | 'signup'

  // Form states
  const [fullname, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [contact, setContact] = useState('');
  const [userpicture, setUserpicture] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // UI states
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [signupLoading, setSignupLoading] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [signupStatus, setSignupStatus] = useState(null); // { type: 'success' | 'error', message: '' }
  const [loginStatus, setLoginStatus] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, login, setAuthFromResponse } = useAuth();

  const from = location.state?.from || '/user/profile';
  const redirectedMessage = location.state?.message || null;

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  useEffect(() => {
    if (redirectedMessage) {
      setLoginStatus({ type: 'error', message: redirectedMessage });
    }
  }, [redirectedMessage]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setUserpicture(file);
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
    }
  };

  const handleSignUpSubmit = async (e) => {
    e.preventDefault();
    setSignupLoading(true);
    setSignupStatus(null);

    try {
      const formData = new FormData();
      if (userpicture) {
        formData.append('userpicture', userpicture);
      }
      formData.append('fullname', fullname.trim());
      formData.append('email', email.trim());
      formData.append('password', password);
      formData.append('contact', contact.trim());

      const response = await axios.post(`${API}/user/signup`, formData, { withCredentials: true });

      setSignupStatus({
        type: 'success',
        message: 'Account created successfully! Welcome to RepCore.'
      });

      // Directly authenticate user without mail verification
      if (response.data.token) {
        if (typeof setAuthFromResponse === 'function') {
          setAuthFromResponse(response.data.token, response.data.user);
        } else {
          localStorage.setItem('token', response.data.token);
          axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
        }
      }

      setTimeout(() => {
        navigate(from, { replace: true });
      }, 1000);
    } catch (error) {
      const errMessage = error.response?.data?.message || 'Failed to create account. Please try again.';
      setSignupStatus({ type: 'error', message: errMessage });
    } finally {
      setSignupLoading(false);
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginStatus(null);

    try {
      const result = await login(loginEmail.trim(), loginPassword);

      if (result.success) {
        setLoginStatus({
          type: 'success',
          message: 'Welcome back! Redirecting...'
        });
        setTimeout(() => {
          navigate(from, { replace: true });
        }, 800);
      } else {
        setLoginStatus({
          type: 'error',
          message: result.error || 'Invalid email or password. Please try again.'
        });
      }
    } catch (error) {
      setLoginStatus({
        type: 'error',
        message: 'An unexpected error occurred. Please try again later.'
      });
    } finally {
      setLoginLoading(false);
    }
  };

  return (
    <div className="rep-auth-wrapper">
      <div className="rep-auth-card">
        {/* Brand Header */}
        <div className="rep-auth-header">
          <span className="rep-auth-pill">REPCORE ESSENTIALS</span>
          <h1 className="rep-auth-title">
            {activeTab === 'login' ? 'Sign in to your account' : 'Create your account'}
          </h1>
          <p className="rep-auth-subtitle">
            {activeTab === 'login'
              ? 'Welcome back! Please enter your details.'
              : 'Join RepCore for priority access, orders, and rewards.'}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="rep-auth-tabs">
          <button
            type="button"
            className={`rep-auth-tab ${activeTab === 'login' ? 'active' : ''}`}
            onClick={() => { setActiveTab('login'); setLoginStatus(null); }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`rep-auth-tab ${activeTab === 'signup' ? 'active' : ''}`}
            onClick={() => { setActiveTab('signup'); setSignupStatus(null); }}
          >
            Create Account
          </button>
          <div className={`rep-tab-slider ${activeTab === 'signup' ? 'slide-right' : ''}`} />
        </div>

        {/* Alerts */}
        {activeTab === 'login' && loginStatus && (
          <div className={`rep-status-banner ${loginStatus.type}`}>
            {loginStatus.type === 'success' ? (
              <FiCheckCircle className="banner-icon" />
            ) : (
              <FiAlertCircle className="banner-icon" />
            )}
            <span>{loginStatus.message}</span>
          </div>
        )}

        {activeTab === 'signup' && signupStatus && (
          <div className={`rep-status-banner ${signupStatus.type}`}>
            {signupStatus.type === 'success' ? (
              <FiCheckCircle className="banner-icon" />
            ) : (
              <FiAlertCircle className="banner-icon" />
            )}
            <span>{signupStatus.message}</span>
          </div>
        )}

        {/* --- SIGN IN FORM --- */}
        {activeTab === 'login' && (
          <form className="rep-auth-form" onSubmit={handleLoginSubmit}>
            <div className="rep-input-group">
              <label className="rep-label" htmlFor="login-email">Email Address</label>
              <div className="rep-input-box">
                <FiMail className="rep-field-icon" />
                <input
                  id="login-email"
                  type="email"
                  className="rep-input"
                  placeholder="name@example.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="rep-input-group">
              <div className="rep-label-row">
                <label className="rep-label" htmlFor="login-password">Password</label>
                <Link to="/forgotpassword" className="rep-forgot-link">Forgot password?</Link>
              </div>
              <div className="rep-input-box">
                <FiLock className="rep-field-icon" />
                <input
                  id="login-password"
                  type={showLoginPassword ? 'text' : 'password'}
                  className="rep-input has-toggle"
                  placeholder="Enter your password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="rep-eye-toggle"
                  onClick={() => setShowLoginPassword(!showLoginPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showLoginPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="rep-submit-btn"
              disabled={loginLoading}
            >
              {loginLoading ? (
                <span className="rep-btn-spinner" />
              ) : (
                <>
                  <span>Sign In</span>
                  <FiArrowRight className="btn-arrow" />
                </>
              )}
            </button>

            <div className="rep-form-footer">
              <span>Don't have an account?</span>
              <button
                type="button"
                className="rep-switch-btn"
                onClick={() => { setActiveTab('signup'); setSignupStatus(null); }}
              >
                Sign up
              </button>
            </div>
          </form>
        )}

        {/* --- CREATE ACCOUNT FORM --- */}
        {activeTab === 'signup' && (
          <form className="rep-auth-form" onSubmit={handleSignUpSubmit} encType="multipart/form-data">
            {/* Avatar Upload */}
            <div className="rep-avatar-section">
              <label htmlFor="userpicture-input" className="rep-avatar-label">
                <div className={`rep-avatar-ring ${imagePreview ? 'has-image' : ''}`}>
                  {imagePreview ? (
                    <img src={imagePreview} alt="Profile preview" className="rep-avatar-img" />
                  ) : (
                    <div className="rep-avatar-empty">
                      <FiCamera className="rep-camera-icon" />
                      <span className="rep-upload-text">Upload</span>
                    </div>
                  )}
                </div>
              </label>
              <input
                id="userpicture-input"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                required
                style={{ display: 'none' }}
              />
              <span className="rep-avatar-hint">Click circle to upload profile photo</span>
            </div>

            <div className="rep-input-row">
              <div className="rep-input-group">
                <label className="rep-label" htmlFor="signup-name">Full Name</label>
                <div className="rep-input-box">
                  <FiUser className="rep-field-icon" />
                  <input
                    id="signup-name"
                    type="text"
                    className="rep-input"
                    placeholder="Full name"
                    value={fullname}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="rep-input-group">
                <label className="rep-label" htmlFor="signup-contact">Phone Number</label>
                <div className="rep-input-box">
                  <FiPhone className="rep-field-icon" />
                  <input
                    id="signup-contact"
                    type="tel"
                    className="rep-input"
                    placeholder="Contact number"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="rep-input-group">
              <label className="rep-label" htmlFor="signup-email">Email Address</label>
              <div className="rep-input-box">
                <FiMail className="rep-field-icon" />
                <input
                  id="signup-email"
                  type="email"
                  className="rep-input"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="rep-input-group">
              <label className="rep-label" htmlFor="signup-password">Password</label>
              <div className="rep-input-box">
                <FiLock className="rep-field-icon" />
                <input
                  id="signup-password"
                  type={showSignupPassword ? 'text' : 'password'}
                  className="rep-input has-toggle"
                  placeholder="Create password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className="rep-eye-toggle"
                  onClick={() => setShowSignupPassword(!showSignupPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showSignupPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="rep-submit-btn"
              disabled={signupLoading}
            >
              {signupLoading ? (
                <span className="rep-btn-spinner" />
              ) : (
                <>
                  <span>Create Account</span>
                  <FiArrowRight className="btn-arrow" />
                </>
              )}
            </button>

            <div className="rep-form-footer">
              <span>Already have an account?</span>
              <button
                type="button"
                className="rep-switch-btn"
                onClick={() => { setActiveTab('login'); setLoginStatus(null); }}
              >
                Sign in
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default AuthForm;
