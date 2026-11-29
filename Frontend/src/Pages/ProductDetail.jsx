import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import axios from 'axios';
import { API, useAuth } from '../Contexts/AllContext';
import { AddProductToCart } from '../Redux/AddToCartSlice';
import { 
  FiHeart, 
  FiShoppingBag, 
  FiMinus, 
  FiPlus, 
  FiCheck, 
  FiCheckCircle, 
  FiAlertCircle, 
  FiXCircle, 
  FiTruck, 
  FiRefreshCw, 
  FiShield, 
  FiZoomIn, 
  FiChevronRight,
  FiSend,
  FiX
} from 'react-icons/fi';
import { FaStar } from 'react-icons/fa';
import '../Style/ProductDetail.css';

const ProductDetail = () => {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const dispatch = useDispatch();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedImage, setSelectedImage] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);

  const [addingToCart, setAddingToCart] = useState(false);
  const [addingToWishlist, setAddingToWishlist] = useState(false);
  const [cartSuccess, setCartSuccess] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'warning' | 'error' | 'info', text: '', actionLink: '' }

  const showFeedback = (type, text, actionLink = null) => {
    setFeedback({ type, text, actionLink });
  };

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => {
      setFeedback(null);
    }, 4500);
    return () => clearTimeout(timer);
  }, [feedback]);

  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [activeTab, setActiveTab] = useState('description'); // 'description' | 'reviews'

  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [reviewError, setReviewError] = useState(null);

  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: '50%', y: '50%' });

  useEffect(() => {
    fetchProductDetails();
    fetchProductReviews();
  }, [id]);

  useEffect(() => {
    if (reviews.length > 0) {
      const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
      const avgRating = totalRating / reviews.length;
      setAverageRating(avgRating);

      if (product && Math.abs((product.rating || 0) - avgRating) > 0.1) {
        setProduct((prev) => ({ ...prev, rating: avgRating }));
      }
    }
  }, [reviews, product]);

  const fetchProductDetails = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/product/getoneproduct/${id}`);
      const productData = response.data.product;
      const relatedData = response.data.relatedProducts || [];

      setProduct(productData);
      setRelatedProducts(relatedData);

      if (productData.image) {
        setSelectedImage(productData.image);
      }
      if (productData.colors && productData.colors.length > 0) {
        setSelectedColor(productData.colors[0]);
      }
      if (productData.sizes && productData.sizes.length > 0) {
        setSelectedSize(productData.sizes[0]);
      }

      setLoading(false);
    } catch (err) {
      console.error('Error fetching product details:', err);
      setError('Failed to load product details. Please try again.');
      setLoading(false);
    }
  };

  const fetchProductReviews = async () => {
    try {
      const response = await axios.get(`${API}/product/review/product/${id}`);
      if (response.data.success) {
        setReviews(response.data.reviews || []);
      }
    } catch (err) {
      console.error('Error fetching reviews:', err);
    }
  };

  const handleImageMouseMove = (e) => {
    if (!isZoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x: `${x}%`, y: `${y}%` });
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      showFeedback('info', 'Please sign in to add items to your shopping bag.', '/login');
      return;
    }
    if (product.sizes && product.sizes.length > 0 && !selectedSize) {
      showFeedback('warning', 'Please select a size to continue.');
      return;
    }
    if (product.colors && product.colors.length > 0 && !selectedColor) {
      showFeedback('warning', 'Please select a color to continue.');
      return;
    }

    try {
      setAddingToCart(true);
      const resultAction = await dispatch(
        AddProductToCart({
          productId: id,
          quantity,
          color: selectedColor,
          size: selectedSize
        })
      );

      setAddingToCart(false);

      if (AddProductToCart.fulfilled.match(resultAction)) {
        setCartSuccess(true);
        showFeedback('success', `Added ${quantity} ${quantity > 1 ? 'items' : 'item'} to your shopping bag.`);
        setTimeout(() => setCartSuccess(false), 2500);
      } else {
        showFeedback('error', resultAction.payload || 'Failed to add product to shopping bag.');
      }
    } catch (err) {
      setAddingToCart(false);
      showFeedback('error', 'Failed to add product to shopping bag. Please try again.');
    }
  };

  const handleAddToWishlist = async () => {
    if (!isAuthenticated) {
      showFeedback('info', 'Please sign in to save items to your wishlist.', '/login');
      return;
    }

    try {
      setAddingToWishlist(true);
      await axios.post(`${API}/product/wishlist/add/${id}`, {}, { withCredentials: true });
      setAddingToWishlist(false);
      showFeedback('success', 'Saved to your wishlist!');
    } catch (err) {
      setAddingToWishlist(false);
      showFeedback('error', err.response?.data?.message || 'Failed to add product to wishlist.');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setReviewError('Please sign in to submit a review.');
      return;
    }
    if (!reviewForm.comment.trim()) {
      setReviewError('Please write your review comment');
      return;
    }

    try {
      setReviewSubmitting(true);
      setReviewError(null);

      await axios.post(
        `${API}/product/review/${id}`,
        {
          rating: reviewForm.rating,
          comment: reviewForm.comment
        },
        { withCredentials: true }
      );

      setReviewSubmitting(false);
      setReviewSuccess(true);
      setReviewForm({ rating: 5, comment: '' });
      fetchProductReviews();

      setTimeout(() => setReviewSuccess(false), 3000);
    } catch (err) {
      setReviewSubmitting(false);
      setReviewError(err.response?.data?.message || 'Failed to submit review');
    }
  };

  const renderStars = (rating) => {
    return [1, 2, 3, 4, 5].map((star) => (
      <FaStar
        key={star}
        color={star <= Math.round(rating) ? '#f59e0b' : '#e2e8f0'}
      />
    ));
  };

  if (loading) {
    return (
      <div className="rep-detail-page d-flex align-items-center justify-content-center" style={{ minHeight: '80vh' }}>
        <div className="text-center">
          <div className="spinner-border text-dark" role="status" />
          <p className="mt-3 text-muted fw-semibold">Loading product details...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="rep-detail-page d-flex align-items-center justify-content-center" style={{ minHeight: '80vh' }}>
        <div className="text-center p-5 bg-white rounded-3 shadow-sm border">
          <h4 className="fw-bold text-dark">Product Not Found</h4>
          <p className="text-muted">{error || 'The requested product could not be found.'}</p>
          <Link to="/" className="btn btn-dark mt-2">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const discountPercent =
    product.mrp && product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  return (
    <div className="rep-detail-page">
      <div className="container-lg">
        {/* Breadcrumb Navigation */}
        <ul className="rep-breadcrumb">
          <li className="rep-breadcrumb-item">
            <Link to="/">Home</Link>
          </li>
          <li className="rep-breadcrumb-separator"><FiChevronRight /></li>
          <li className="rep-breadcrumb-item">
            <Link to={`/${product.category.toLowerCase()}s`}>{product.category}</Link>
          </li>
          {product.subcategory && (
            <>
              <li className="rep-breadcrumb-separator"><FiChevronRight /></li>
              <li className="rep-breadcrumb-item">
                <Link to={`/${product.category.toLowerCase()}s?subcategory=${product.subcategory}`}>
                  {product.subcategory}
                </Link>
              </li>
            </>
          )}
          <li className="rep-breadcrumb-separator"><FiChevronRight /></li>
          <li className="rep-breadcrumb-item active">{product.name}</li>
        </ul>

        {/* Main Product Showcase Row */}
        <div className="row g-4 g-lg-5">
          {/* Left Column: Gallery */}
          <div className="col-lg-6">
            <div className="rep-gallery">
              <div
                className="rep-main-image-wrap"
                onMouseEnter={() => setIsZoomed(true)}
                onMouseLeave={() => setIsZoomed(false)}
                onMouseMove={handleImageMouseMove}
                onClick={() => setIsZoomed((z) => !z)}
              >
                {discountPercent > 0 && (
                  <span className="rep-badge-discount">{discountPercent}% OFF</span>
                )}
                <img
                  src={selectedImage || product.image}
                  alt={product.name}
                  className="rep-main-img"
                  style={{
                    transform: isZoomed ? 'scale(1.8)' : 'scale(1)',
                    transformOrigin: `${zoomOrigin.x} ${zoomOrigin.y}`,
                    cursor: isZoomed ? 'zoom-out' : 'zoom-in'
                  }}
                />
                <button type="button" className="rep-zoom-btn" title="Click to zoom" aria-label="Zoom Image">
                  <FiZoomIn />
                </button>
              </div>

              {/* Thumbnails */}
              {product.gallery && product.gallery.length > 0 && (
                <div className="rep-thumbnails-row">
                  <button
                    type="button"
                    className={`rep-thumb-btn ${selectedImage === product.image ? 'active' : ''}`}
                    onClick={() => setSelectedImage(product.image)}
                  >
                    <img src={product.image} alt={product.name} className="rep-thumb-img" />
                  </button>
                  {product.gallery.map((img, index) => (
                    <button
                      key={index}
                      type="button"
                      className={`rep-thumb-btn ${selectedImage === img ? 'active' : ''}`}
                      onClick={() => setSelectedImage(img)}
                    >
                      <img src={img} alt={`${product.name} ${index + 1}`} className="rep-thumb-img" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Details & Actions */}
          <div className="col-lg-6">
            <div className="rep-detail-info">
              <span className="rep-detail-pill">REPCORE ATHLETICS</span>
              <h1 className="rep-detail-title">{product.name}</h1>

              {/* Star Rating & Review Link */}
              <div className="rep-rating-row">
                <div className="rep-stars">{renderStars(product.rating || averageRating || 0)}</div>
                <span className="rep-rating-score">
                  {(product.rating || averageRating || 0).toFixed(1)}
                </span>
                <span className="text-muted">•</span>
                <a
                  href="#product-tabs"
                  className="rep-review-anchor"
                  onClick={() => setActiveTab('reviews')}
                >
                  {reviews.length} Customer {reviews.length === 1 ? 'Review' : 'Reviews'}
                </a>
              </div>

              {/* Pricing */}
              <div className="rep-price-row">
                <span className="rep-current-price">₹{product.price.toLocaleString('en-IN')}</span>
                {product.mrp && product.mrp > product.price && (
                  <>
                    <span className="rep-original-price">₹{product.mrp.toLocaleString('en-IN')}</span>
                    <span className="rep-save-pill">SAVE {discountPercent}%</span>
                  </>
                )}
              </div>

              {/* Color Options */}
              {product.colors && product.colors.length > 0 && (
                <div className="rep-option-group">
                  <div className="rep-option-header">
                    <span className="rep-option-label">Color:</span>
                    <span className="rep-option-hint text-capitalize">{selectedColor}</span>
                  </div>
                  <div className="rep-color-swatches">
                    {product.colors.map((color, index) => (
                      <button
                        key={index}
                        type="button"
                        className={`rep-color-btn ${selectedColor === color ? 'selected' : ''}`}
                        style={{
                          backgroundColor: color,
                          border: color === 'white' ? '1px solid #d1d5db' : 'none'
                        }}
                        onClick={() => setSelectedColor(color)}
                        title={color}
                      >
                        {selectedColor === color && (
                          <FiCheck
                            size={14}
                            color={['white', 'yellow', 'pink'].includes(color) ? '#000000' : '#ffffff'}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Size Options */}
              {product.sizes && product.sizes.length > 0 && (
                <div className="rep-option-group">
                  <div className="rep-option-header">
                    <span className="rep-option-label">Size:</span>
                    <span className="rep-option-hint">{selectedSize || 'Select a size'}</span>
                  </div>
                  <div className="rep-size-grid">
                    {product.sizes.map((size, index) => (
                      <button
                        key={index}
                        type="button"
                        className={`rep-size-btn ${selectedSize === size ? 'selected' : ''}`}
                        onClick={() => setSelectedSize(size)}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity Stepper & Stock Status */}
              <div className="rep-qty-stock-row">
                <div className="rep-stepper">
                  <button
                    type="button"
                    className="rep-stepper-btn"
                    onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                    disabled={quantity <= 1 || product.stock <= 0}
                  >
                    <FiMinus />
                  </button>
                  <input
                    type="text"
                    readOnly
                    className="rep-stepper-input"
                    value={quantity}
                  />
                  <button
                    type="button"
                    className="rep-stepper-btn"
                    onClick={() => setQuantity((prev) => Math.min(product.stock, prev + 1))}
                    disabled={quantity >= product.stock || product.stock <= 0}
                  >
                    <FiPlus />
                  </button>
                </div>

                <div className="rep-stock-status">
                  {product.stock > 0 ? (
                    product.stock < 10 ? (
                      <span className="rep-stock-status low-stock">
                        <FiAlertCircle /> Only {product.stock} left in stock
                      </span>
                    ) : (
                      <span className="rep-stock-status in-stock">
                        <FiCheckCircle /> In Stock, Ready to Ship
                      </span>
                    )
                  ) : (
                    <span className="rep-stock-status out-of-stock">
                      <FiXCircle /> Currently Sold Out
                    </span>
                  )}
                </div>
              </div>

              {/* Inline In-Page Notification */}
              {feedback && (
                <div className={`rep-inline-feedback rep-feedback-${feedback.type}`} role="alert">
                  <div className="rep-feedback-icon">
                    {feedback.type === 'success' && <FiCheckCircle />}
                    {feedback.type === 'warning' && <FiAlertCircle />}
                    {feedback.type === 'error' && <FiXCircle />}
                    {feedback.type === 'info' && <FiAlertCircle />}
                  </div>
                  <div className="rep-feedback-content">
                    <span>{feedback.text}</span>
                    {feedback.actionLink && (
                      <Link to={feedback.actionLink} className="rep-feedback-link">
                        Sign In Now &rarr;
                      </Link>
                    )}
                  </div>
                  <button
                    type="button"
                    className="rep-feedback-close"
                    onClick={() => setFeedback(null)}
                    aria-label="Dismiss message"
                  >
                    <FiX />
                  </button>
                </div>
              )}

              {/* Action Buttons */}
              <div className="rep-action-row">
                <button
                  type="button"
                  className="rep-cart-btn"
                  onClick={handleAddToCart}
                  disabled={addingToCart || product.stock <= 0}
                >
                  {addingToCart ? (
                    <>
                      <span className="spinner-border spinner-border-sm" role="status" />
                      <span>Adding to Cart...</span>
                    </>
                  ) : cartSuccess ? (
                    <>
                      <FiCheck size={18} />
                      <span>Added to Bag!</span>
                    </>
                  ) : (
                    <>
                      <FiShoppingBag size={18} />
                      <span>Add to Shopping Bag</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  className="rep-wishlist-btn"
                  onClick={handleAddToWishlist}
                  disabled={addingToWishlist}
                  title="Add to Wishlist"
                  aria-label="Add to Wishlist"
                >
                  <FiHeart />
                </button>
              </div>

              {/* Trust Perks */}
              <div className="rep-trust-perks">
                <div className="rep-perk-item">
                  <FiTruck className="rep-perk-icon" />
                  <span>Free Express Shipping on all orders over ₹999</span>
                </div>
                <div className="rep-perk-item">
                  <FiRefreshCw className="rep-perk-icon" />
                  <span>Hassle-Free 30-Day Returns & Easy Exchanges</span>
                </div>
                <div className="rep-perk-item">
                  <FiShield className="rep-perk-icon" />
                  <span>100% Genuine RepCore Performance Guarantee</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Product Tabs (Description & Reviews) */}
        <div className="rep-tabs-section" id="product-tabs">
          <div className="rep-tabs-header">
            <button
              type="button"
              className={`rep-tab-btn ${activeTab === 'description' ? 'active' : ''}`}
              onClick={() => setActiveTab('description')}
            >
              Description & Specifications
            </button>
            <button
              type="button"
              className={`rep-tab-btn ${activeTab === 'reviews' ? 'active' : ''}`}
              onClick={() => setActiveTab('reviews')}
            >
              Customer Reviews ({reviews.length})
            </button>
          </div>

          <div className="rep-tab-body">
            {activeTab === 'description' ? (
              <div className="rep-desc-content">
                <h5 className="fw-bold mb-3 text-dark">About this item</h5>
                <p>
                  {product.description ||
                    'Engineered with premium performance fabric that moves with your body. Moisture-wicking, breathable, and designed for heavy gym sessions as well as everyday lifestyle.'}
                </p>
                <div className="row g-3 mt-4 pt-3 border-top">
                  <div className="col-sm-4">
                    <span className="d-block text-muted small text-uppercase fw-bold">Category</span>
                    <span className="fw-semibold text-dark">{product.category}</span>
                  </div>
                  {product.subcategory && (
                    <div className="col-sm-4">
                      <span className="d-block text-muted small text-uppercase fw-bold">Subcategory</span>
                      <span className="fw-semibold text-dark">{product.subcategory}</span>
                    </div>
                  )}
                  <div className="col-sm-4">
                    <span className="d-block text-muted small text-uppercase fw-bold">Product Code</span>
                    <span className="fw-semibold text-dark">REP-{product._id.substring(0, 6).toUpperCase()}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="row g-4">
                {/* Review Summary Breakdown */}
                <div className="col-lg-4">
                  <div className="rep-review-summary-card">
                    <h6 className="fw-bold text-dark mb-3">Overall Rating</h6>
                    <div className="rep-big-rating-number">
                      {(product.rating || averageRating || 0).toFixed(1)}
                    </div>
                    <div className="rep-stars mb-2">{renderStars(product.rating || averageRating || 0)}</div>
                    <p className="text-muted small mb-4">Based on {reviews.length} verified ratings</p>

                    {/* 5 to 1 Star Bars */}
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count = reviews.filter((r) => r.rating === star).length;
                      const pct = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
                      return (
                        <div key={star} className="rep-rating-progress-bar">
                          <span style={{ minWidth: '40px' }}>{star} ★</span>
                          <div className="rep-progress-track">
                            <div className="rep-progress-fill" style={{ width: `${pct}%` }} />
                          </div>
                          <span style={{ minWidth: '24px', textAlign: 'right' }}>{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Reviews List & Write Form */}
                <div className="col-lg-8">
                  <h6 className="fw-bold text-dark mb-3">Verified Community Feedback</h6>

                  {reviews.length === 0 ? (
                    <div className="text-center p-4 bg-light rounded-3">
                      <p className="text-muted mb-0">No reviews yet. Be the first to review this gear!</p>
                    </div>
                  ) : (
                    <div className="rep-reviews-list">
                      {reviews.map((r, idx) => (
                        <div key={idx} className="rep-review-item">
                          <div className="rep-reviewer-header">
                            <div className="rep-reviewer-info">
                              <div className="rep-reviewer-avatar">
                                {(r.user?.name || 'A').charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <h6 className="rep-reviewer-name">{r.user?.name || 'RepCore Member'}</h6>
                                <span className="rep-review-date">
                                  {new Date(r.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                            <div className="rep-stars">{renderStars(r.rating)}</div>
                          </div>
                          <p className="rep-review-text">{r.comment}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Write a Review Section */}
                  <div className="rep-write-review-card">
                    <h6 className="fw-bold text-dark mb-2">Write a Customer Review</h6>
                    {reviewSuccess && (
                      <div className="alert alert-success py-2 px-3 small mb-3">
                        Thank you for your feedback! Your review has been added.
                      </div>
                    )}
                    {reviewError && (
                      <div className="alert alert-danger py-2 px-3 small mb-3">
                        {reviewError}
                      </div>
                    )}

                    {!isAuthenticated ? (
                      <p className="text-muted small mb-0">
                        Please <Link to="/login" className="text-dark fw-bold">Sign In</Link> to write a review.
                      </p>
                    ) : (
                      <form onSubmit={handleReviewSubmit}>
                        <label className="form-label small fw-bold text-muted text-uppercase mb-1">
                          Rating
                        </label>
                        <div className="rep-star-selector">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <span
                              key={star}
                              className={star <= reviewForm.rating ? 'active' : ''}
                              onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                            >
                              ★
                            </span>
                          ))}
                        </div>

                        <label className="form-label small fw-bold text-muted text-uppercase mb-1">
                          Your Comments
                        </label>
                        <textarea
                          className="rep-review-textarea"
                          rows="3"
                          placeholder="Share your thoughts on fit, material, and performance..."
                          value={reviewForm.comment}
                          onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                          required
                        />

                        <button
                          type="submit"
                          className="rep-review-submit-btn"
                          disabled={reviewSubmitting}
                        >
                          {reviewSubmitting ? (
                            'Submitting...'
                          ) : (
                            <>
                              <FiSend />
                              <span>Submit Review</span>
                            </>
                          )}
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Related Products Grid */}
        {relatedProducts.length > 0 && (
          <div className="rep-related-section">
            <div className="rep-related-header">
              <span className="rep-detail-pill">YOU MIGHT ALSO LIKE</span>
              <h3 className="rep-related-title">Complete Your Training Kit</h3>
            </div>
            <div className="row g-4">
              {relatedProducts.map((rel) => (
                <div className="col-6 col-sm-6 col-md-3" key={rel._id}>
                  <Link to={`/product/${rel._id}`} className="rep-card text-decoration-none">
                    <div className="rep-card-media" style={{ height: '220px' }}>
                      <img src={rel.image} alt={rel.name} className="rep-card-img" />
                    </div>
                    <div className="rep-card-info p-3">
                      <h4 className="rep-card-title" style={{ fontSize: '0.85rem' }}>{rel.name}</h4>
                      <div className="rep-card-pricing">
                        <span className="rep-card-price">₹{rel.price}</span>
                        {rel.mrp && rel.mrp > rel.price && (
                          <span className="rep-card-discount">₹{rel.mrp}</span>
                        )}
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;
