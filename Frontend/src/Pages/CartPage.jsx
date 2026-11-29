import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { GetCartProduct } from '../Redux/AddToCartSlice';
import { GetallProduct, GetProductFromID, setProduct } from '../Redux/AllProductSlice';
import { useAuth, API } from '../Contexts/AllContext';
import {
  FiShoppingBag,
  FiMinus,
  FiPlus,
  FiTrash2,
  FiArrowRight,
  FiTruck,
  FiShield,
  FiRefreshCw,
  FiCheckCircle,
  FiAlertCircle,
  FiX
} from 'react-icons/fi';
import '../Style/CartPage.css';

const CartPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [productCount, setProductCount] = useState(() => {
    return JSON.parse(localStorage.getItem('cartCounts')) || {};
  });

  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', message: '' }
  const [removingId, setRemovingId] = useState(null);

  const { cartData, loading } = useSelector((state) => state.AddToCart);
  const GetProducts = useSelector((state) => state.GetAllProduct);

  const showFeedback = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 3500);
  };

  useEffect(() => {
    dispatch(GetallProduct());

    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [dispatch, isAuthenticated, navigate]);

  const handleGetCartProduct = () => {
    if (!isAuthenticated) return;

    const res = dispatch(GetCartProduct());
    res.then((action) => {
      if (action?.payload && Array.isArray(action.payload)) {
        const uniqueProductIDs = [
          ...new Set(
            action.payload.map((item) => {
              return typeof item === 'object' && item.productId ? item.productId : item;
            })
          )
        ];

        if (uniqueProductIDs.length > 0) {
          dispatch(GetProductFromID(uniqueProductIDs));
        }
      }
    });
  };

  useEffect(() => {
    if (isAuthenticated) {
      handleGetCartProduct();
    } else {
      navigate('/login');
    }
  }, [dispatch, isAuthenticated, navigate]);

  useEffect(() => {
    if (GetProducts.AllProduct?.products && GetProducts.AllProduct.products.length > 0) {
      if (isAuthenticated) {
        handleGetCartProduct();
      }
    }
  }, [GetProducts.AllProduct?.products, isAuthenticated]);

  useEffect(() => {
    localStorage.setItem('cartCounts', JSON.stringify(productCount));
  }, [productCount]);

  useEffect(() => {
    if (cartData && Array.isArray(cartData)) {
      const newProductCount = {};
      cartData.forEach((item) => {
        if (typeof item === 'object' && item.productId && item.quantity) {
          newProductCount[item.productId] = item.quantity;
        } else if (typeof item === 'string') {
          newProductCount[item] = 1;
        }
      });

      if (Object.keys(newProductCount).length > 0) {
        setProductCount((prev) => ({
          ...prev,
          ...newProductCount
        }));
      }
    }
  }, [cartData]);

  const uniqueProducts = isAuthenticated
    ? GetProducts.product && GetProducts.product.length > 0
      ? GetProducts.product.filter(
          (product, index, self) => index === self.findIndex((p) => p._id === product._id)
        )
      : []
    : [];

  const increaseCount = (id) => {
    let currentQuantity = 1;
    if (cartData && Array.isArray(cartData)) {
      const cartItem = cartData.find(
        (item) => (typeof item === 'object' && item.productId === id) || item === id
      );
      if (cartItem && cartItem.quantity) {
        currentQuantity = cartItem.quantity;
      } else if (productCount[id]) {
        currentQuantity = productCount[id];
      }
    } else if (productCount[id]) {
      currentQuantity = productCount[id];
    }

    const newQuantity = currentQuantity + 1;
    setProductCount((prev) => ({
      ...prev,
      [id]: newQuantity
    }));

    if (isAuthenticated) {
      const product = GetProducts.product?.find((p) => p._id === id);
      if (product) {
        const cartItem = cartData.find(
          (item) => (typeof item === 'object' && item.productId === id) || item === id
        );

        axios
          .put(
            `${API}/product/cart/update/${id}`,
            {
              quantity: newQuantity,
              size: cartItem?.size || '',
              color: cartItem?.color || ''
            },
            { withCredentials: true }
          )
          .then(() => {
            handleGetCartProduct();
          })
          .catch((err) => {
            console.error('Error updating quantity:', err);
          });
      }
    }
  };

  const decreaseCount = (id) => {
    let currentQuantity = 1;
    if (cartData && Array.isArray(cartData)) {
      const cartItem = cartData.find(
        (item) => (typeof item === 'object' && item.productId === id) || item === id
      );
      if (cartItem && cartItem.quantity) {
        currentQuantity = cartItem.quantity;
      } else if (productCount[id]) {
        currentQuantity = productCount[id];
      }
    } else if (productCount[id]) {
      currentQuantity = productCount[id];
    }

    const newCount = Math.max(currentQuantity - 1, 1);
    setProductCount((prev) => ({
      ...prev,
      [id]: newCount
    }));

    if (isAuthenticated) {
      const product = GetProducts.product?.find((p) => p._id === id);
      if (product) {
        const cartItem = cartData.find(
          (item) => (typeof item === 'object' && item.productId === id) || item === id
        );

        axios
          .put(
            `${API}/product/cart/update/${id}`,
            {
              quantity: newCount,
              size: cartItem?.size || '',
              color: cartItem?.color || ''
            },
            { withCredentials: true }
          )
          .then(() => {
            handleGetCartProduct();
          })
          .catch((err) => {
            console.error('Error updating quantity:', err);
          });
      }
    }
  };

  const handleRemoveProduct = (id) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    const cartItem = cartData.find(
      (item) => (typeof item === 'object' && item.productId === id) || item === id
    );

    setRemovingId(id);

    axios
      .post(
        `${API}/product/cart/remove/${id}`,
        {
          size: cartItem?.size || '',
          color: cartItem?.color || ''
        },
        { withCredentials: true }
      )
      .then(() => {
        setRemovingId(null);
        showFeedback('success', 'Item removed from your shopping bag.');
        handleGetCartProduct();
        const updatedProducts = GetProducts.product.filter((product) => product._id !== id);
        dispatch(setProduct(updatedProducts));
      })
      .catch((err) => {
        setRemovingId(null);
        console.error('Error removing product from cart:', err);
        showFeedback('error', 'Could not remove item. Please try again.');
      });
  };

  const handleCheckout = () => {
    if (isAuthenticated) {
      navigate('/checkout');
    } else {
      navigate('/login');
    }
  };

  const calculateSubtotal = () => {
    return uniqueProducts.reduce((total, product) => {
      const cartItem =
        cartData && Array.isArray(cartData)
          ? cartData.find(
              (item) =>
                (typeof item === 'object' && item.productId === product._id) || item === product._id
            )
          : null;
      const qty = (cartItem && cartItem.quantity) || productCount[product._id] || 1;
      return total + product.price * qty;
    }, 0);
  };

  const calculateTotalItems = () => {
    return uniqueProducts.reduce((sum, product) => {
      const cartItem =
        cartData && Array.isArray(cartData)
          ? cartData.find(
              (item) =>
                (typeof item === 'object' && item.productId === product._id) || item === product._id
            )
          : null;
      return sum + ((cartItem && cartItem.quantity) || productCount[product._id] || 1);
    }, 0);
  };

  const subtotal = calculateSubtotal();
  const totalItemCount = calculateTotalItems();

  if ((isAuthenticated && (loading || GetProducts.loading)) || (!isAuthenticated && GetProducts.loading)) {
    return (
      <div className="rep-cart-page">
        <div className="rep-cart-loading">
          <div className="rep-spinner" />
          <p>Loading your shopping bag...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rep-cart-page">
      <div className="rep-cart-wrapper">
        {/* Page Header */}
        <div className="rep-cart-header">
          <div>
            <span className="rep-cart-pill">REPCORE ATHLETICS • SHOPPING BAG</span>
            <h1 className="rep-cart-title">Your Cart</h1>
            <p className="rep-cart-subtitle">
              Review your selected training essentials before proceeding to checkout.
            </p>
          </div>
          {uniqueProducts.length > 0 && (
            <div className="rep-cart-header-badge">
              <span className="badge-count">{totalItemCount}</span>
              <span className="badge-label">{totalItemCount === 1 ? 'item' : 'items'}</span>
            </div>
          )}
        </div>

        {/* Feedback Alert Notice */}
        {feedback && (
          <div className={`rep-cart-alert alert-${feedback.type}`}>
            {feedback.type === 'success' ? <FiCheckCircle /> : <FiAlertCircle />}
            <span>{feedback.message}</span>
            <button
              type="button"
              className="rep-alert-close"
              onClick={() => setFeedback(null)}
              aria-label="Dismiss"
            >
              <FiX />
            </button>
          </div>
        )}

        {/* Cart Main Layout */}
        <div className="rep-cart-layout">
          {/* Left Column: Items */}
          <div className="rep-cart-items-section">
            {uniqueProducts && uniqueProducts.length > 0 ? (
              <div className="rep-cart-items-card">
                <div className="rep-cart-card-header">
                  <h2>Bagged Items</h2>
                  <span className="rep-cart-counter">{totalItemCount} {totalItemCount === 1 ? 'Item' : 'Items'}</span>
                </div>

                <div className="rep-cart-items-list">
                  {uniqueProducts.map((product) => {
                    const cartItem =
                      cartData && Array.isArray(cartData)
                        ? cartData.find(
                            (item) =>
                              (typeof item === 'object' && item.productId === product._id) ||
                              item === product._id
                          )
                        : null;

                    const itemQty =
                      (cartItem && cartItem.quantity) || productCount[product._id] || 1;
                    const itemTotal = product.price * itemQty;
                    const selectedSize = cartItem?.size;
                    const selectedColor = cartItem?.color;
                    const isRemoving = removingId === product._id;

                    return (
                      <div className={`rep-cart-item ${isRemoving ? 'removing' : ''}`} key={product._id}>
                        {/* Product Image */}
                        <div className="rep-cart-item-image">
                          <Link to={`/product/${product._id}`}>
                            <img
                              src={product.image || '/placeholder-image.jpg'}
                              alt={product.name}
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src =
                                  'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=200&auto=format&fit=crop&q=60';
                              }}
                            />
                          </Link>
                        </div>

                        {/* Product Details */}
                        <div className="rep-cart-item-info">
                          <div className="rep-cart-title-row">
                            <h3 className="rep-cart-item-name">
                              <Link to={`/product/${product._id}`}>{product.name}</Link>
                            </h3>
                            <button
                              type="button"
                              className="rep-cart-remove-btn"
                              onClick={() => handleRemoveProduct(product._id)}
                              aria-label="Remove item"
                              title="Remove from bag"
                              disabled={isRemoving}
                            >
                              <FiTrash2 />
                            </button>
                          </div>

                          <span className="rep-cart-item-category">{product.category}</span>

                          {/* Selected Options (Size & Color) */}
                          {(selectedSize || selectedColor) && (
                            <div className="rep-cart-tags">
                              {selectedSize && (
                                <span className="rep-cart-tag">Size: {selectedSize}</span>
                              )}
                              {selectedColor && (
                                <span className="rep-cart-tag rep-cart-tag-color">
                                  <span
                                    className="rep-tag-swatch"
                                    style={{
                                      backgroundColor: selectedColor,
                                      border: selectedColor === 'white' ? '1px solid #d1d5db' : 'none'
                                    }}
                                  />
                                  {selectedColor}
                                </span>
                              )}
                            </div>
                          )}

                          {/* Bottom Row: Quantity Stepper & Price */}
                          <div className="rep-cart-item-bottom">
                            <div className="rep-cart-stepper">
                              <button
                                type="button"
                                className="rep-stepper-btn"
                                onClick={() => decreaseCount(product._id)}
                                aria-label="Decrease quantity"
                                disabled={itemQty <= 1}
                              >
                                <FiMinus />
                              </button>
                              <span className="rep-stepper-qty">{itemQty}</span>
                              <button
                                type="button"
                                className="rep-stepper-btn"
                                onClick={() => increaseCount(product._id)}
                                aria-label="Increase quantity"
                              >
                                <FiPlus />
                              </button>
                            </div>

                            <div className="rep-cart-item-pricing">
                              <span className="rep-cart-price-total">
                                ₹{itemTotal.toLocaleString('en-IN')}
                              </span>
                              {itemQty > 1 && (
                                <span className="rep-cart-unit-price">
                                  ₹{product.price.toLocaleString('en-IN')} each
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="rep-empty-cart-card">
                <div className="rep-empty-cart-icon">
                  <FiShoppingBag size={42} />
                </div>
                <h2>Your Shopping Bag is Empty</h2>
                <p>
                  Looks like you haven't added any athletic essentials to your cart yet. Explore our latest drops built for high performance.
                </p>
                <button
                  type="button"
                  className="rep-cart-shop-btn"
                  onClick={() => navigate('/mens')}
                >
                  Explore Collection <FiArrowRight />
                </button>
              </div>
            )}
          </div>

          {/* Right Column: Order Summary */}
          {uniqueProducts && uniqueProducts.length > 0 && (
            <div className="rep-cart-summary-section">
              <div className="rep-summary-card">
                <div className="rep-summary-card-header">
                  <h2>Order Summary</h2>
                </div>

                <div className="rep-summary-body">
                  <div className="rep-summary-row">
                    <span className="summary-label">Subtotal</span>
                    <span className="summary-value">₹{subtotal.toLocaleString('en-IN')}</span>
                  </div>

                  <div className="rep-summary-row">
                    <span className="summary-label">Estimated Shipping</span>
                    <span className="summary-value free">FREE</span>
                  </div>

                  <div className="rep-summary-row">
                    <span className="summary-label">Estimated Taxes</span>
                    <span className="summary-value text-muted">Included</span>
                  </div>

                  <div className="rep-summary-divider" />

                  <div className="rep-summary-row rep-summary-total">
                    <span className="summary-total-label">Total</span>
                    <span className="summary-total-value">₹{subtotal.toLocaleString('en-IN')}</span>
                  </div>

                  {/* Checkout Button */}
                  <button
                    type="button"
                    className="rep-checkout-btn"
                    onClick={handleCheckout}
                  >
                    <span>Proceed to Checkout</span>
                    <FiArrowRight size={18} />
                  </button>

                  {/* Trust Perks */}
                  <div className="rep-cart-trust-perks">
                    <div className="rep-trust-item">
                      <FiTruck className="trust-icon" />
                      <span>Free Express Shipping across India</span>
                    </div>
                    <div className="rep-trust-item">
                      <FiRefreshCw className="trust-icon" />
                      <span>Hassle-free 30-day exchange and returns</span>
                    </div>
                    <div className="rep-trust-item">
                      <FiShield className="trust-icon" />
                      <span>100% Genuine RepCore Performance Gear</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CartPage;
