import React from 'react';
import { Link } from 'react-router-dom';
import { FiInstagram, FiTwitter, FiYoutube, FiFacebook } from 'react-icons/fi';
import Logo from '../assets/Logo.png';
import '../Style/Footer.css';

const Footer = () => {
  return (
    <footer className="rep-footer">
      <div className="rep-footer-container">
        <div className="row g-4">
          {/* Brand Info */}
          <div className="col-lg-4 col-md-6">
            <div className="rep-footer-brand">
              <Link to="/" className="rep-footer-logo-row">
                <img src={Logo} alt="RepCore" className="rep-footer-logo" />
                <span className="rep-footer-brand-title">REPCORE</span>
              </Link>
              <p className="rep-footer-tagline">
                Engineered for champions. Elevating athletic performance and streetwear lifestyle through cutting-edge design.
              </p>
              <div className="rep-footer-socials">
                <a href="https://instagram.com" target="_blank" rel="noreferrer" className="rep-social-link" aria-label="Instagram">
                  <FiInstagram />
                </a>
                <a href="https://twitter.com" target="_blank" rel="noreferrer" className="rep-social-link" aria-label="Twitter">
                  <FiTwitter />
                </a>
                <a href="https://youtube.com" target="_blank" rel="noreferrer" className="rep-social-link" aria-label="YouTube">
                  <FiYoutube />
                </a>
                <a href="https://facebook.com" target="_blank" rel="noreferrer" className="rep-social-link" aria-label="Facebook">
                  <FiFacebook />
                </a>
              </div>
            </div>
          </div>

          {/* Women's Collection */}
          <div className="col-lg-2 col-md-6 col-6">
            <h6 className="rep-footer-heading">WOMEN</h6>
            <ul className="rep-footer-list">
              <li><Link to="/womens" className="rep-footer-link">Gym Leggings</Link></li>
              <li><Link to="/womens" className="rep-footer-link">Workout Shorts</Link></li>
              <li><Link to="/womens" className="rep-footer-link">Sports Bras</Link></li>
              <li><Link to="/womens" className="rep-footer-link">Seamless Sets</Link></li>
              <li><Link to="/womens" className="rep-footer-link">Crop Tops</Link></li>
            </ul>
          </div>

          {/* Men's Collection */}
          <div className="col-lg-2 col-md-6 col-6">
            <h6 className="rep-footer-heading">MEN</h6>
            <ul className="rep-footer-list">
              <li><Link to="/mens" className="rep-footer-link">Gym Stringers</Link></li>
              <li><Link to="/mens" className="rep-footer-link">Athletic Shorts</Link></li>
              <li><Link to="/mens" className="rep-footer-link">Oversized Tees</Link></li>
              <li><Link to="/mens" className="rep-footer-link">Running Tops</Link></li>
              <li><Link to="/mens" className="rep-footer-link">Baselayers</Link></li>
            </ul>
          </div>

          {/* Accessories & Gear */}
          <div className="col-lg-2 col-md-6 col-6">
            <h6 className="rep-footer-heading">GEAR</h6>
            <ul className="rep-footer-list">
              <li><Link to="/accessories" className="rep-footer-link">Workout Bags</Link></li>
              <li><Link to="/accessories" className="rep-footer-link">Gym Bottles</Link></li>
              <li><Link to="/accessories" className="rep-footer-link">Athletic Socks</Link></li>
              <li><Link to="/accessories" className="rep-footer-link">Headwear & Caps</Link></li>
              <li><Link to="/accessories" className="rep-footer-link">Wrist Straps</Link></li>
            </ul>
          </div>

          {/* Account & Support */}
          <div className="col-lg-2 col-md-6 col-6">
            <h6 className="rep-footer-heading">MEMBER</h6>
            <ul className="rep-footer-list">
              <li><Link to="/login" className="rep-footer-link">Sign In / Register</Link></li>
              <li><Link to="/orders" className="rep-footer-link">Track Orders</Link></li>
              <li><Link to="/wishlist" className="rep-footer-link">My Wishlist</Link></li>
              <li><Link to="/cartpage" className="rep-footer-link">Shopping Cart</Link></li>
              <li><Link to="/profile" className="rep-footer-link">Account Profile</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="rep-footer-bottom">
          <p className="rep-footer-copy">
            &copy; {new Date().getFullYear()} REPCORE Athletics. All rights reserved.
          </p>
          <div className="rep-footer-badges">
            <span>SECURE CHECKOUT</span>
            <span className="rep-footer-dot">•</span>
            <span>EXPRESS SHIPPING</span>
            <span className="rep-footer-dot">•</span>
            <span>EASY 30-DAY RETURNS</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
