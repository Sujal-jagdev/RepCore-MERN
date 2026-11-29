import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API } from '../Contexts/AllContext';
import {
  FiPackage,
  FiSearch,
  FiCalendar,
  FiClock,
  FiCheckCircle,
  FiTruck,
  FiXCircle,
  FiAlertCircle,
  FiX,
  FiEye,
  FiCreditCard,
  FiMapPin,
  FiPhone,
  FiShoppingBag,
  FiRefreshCw,
  FiArrowRight
} from 'react-icons/fi';
import '../Style/OrderHistory.css';

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(`${API}/payment/orders`, { withCredentials: true });
      setOrders(response.data.orders || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching orders:', err);
      setError('Unable to load your orders right now. Please try again later.');
      setLoading(false);
    }
  };

  const showFeedback = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;

    try {
      setCancelling(true);
      await axios.put(`${API}/payment/orders/${cancelTarget._id}/cancel`, {}, { withCredentials: true });
      showFeedback('success', `Order #${cancelTarget.transactionId.substring(6, 14).toUpperCase()} cancelled successfully.`);
      setCancelTarget(null);
      setCancelling(false);
      if (selectedOrder && selectedOrder._id === cancelTarget._id) {
        setSelectedOrder(null);
      }
      fetchOrders();
    } catch (err) {
      console.error('Error cancelling order:', err);
      const msg = err.response?.data?.message || 'Failed to cancel order. Please try again.';
      showFeedback('error', msg);
      setCancelling(false);
      setCancelTarget(null);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '—';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatCurrency = (amount) => {
    return `₹${Number(amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const renderStatusBadge = (status) => {
    switch (status) {
      case 'Delivered':
        return (
          <span className="rep-status-badge rep-status-delivered">
            <FiCheckCircle className="badge-icon" /> Delivered
          </span>
        );
      case 'Shipped':
        return (
          <span className="rep-status-badge rep-status-shipped">
            <FiTruck className="badge-icon" /> In Transit
          </span>
        );
      case 'Packed':
      case 'Processing':
        return (
          <span className="rep-status-badge rep-status-processing">
            <FiPackage className="badge-icon" /> {status}
          </span>
        );
      case 'Paid':
      case 'Created':
        return (
          <span className="rep-status-badge rep-status-created">
            <FiClock className="badge-icon" /> {status === 'Created' ? 'Order Placed' : 'Confirmed'}
          </span>
        );
      case 'Cancelled':
        return (
          <span className="rep-status-badge rep-status-cancelled">
            <FiXCircle className="badge-icon" /> Cancelled
          </span>
        );
      case 'Returned':
        return (
          <span className="rep-status-badge rep-status-returned">
            <FiRefreshCw className="badge-icon" /> Returned
          </span>
        );
      default:
        return (
          <span className="rep-status-badge rep-status-default">
            {status}
          </span>
        );
    }
  };

  const renderPaymentBadge = (status) => {
    const isPaid = status === 'Paid';
    const isFailed = status === 'Failed';
    return (
      <span className={`rep-payment-badge ${isPaid ? 'paid' : isFailed ? 'failed' : 'pending'}`}>
        <span className="payment-dot"></span>
        {status || 'Pending'}
      </span>
    );
  };

  const getTimelineStepIndex = (status) => {
    switch (status) {
      case 'Created':
        return 1;
      case 'Paid':
      case 'Processing':
        return 2;
      case 'Packed':
        return 2;
      case 'Shipped':
        return 3;
      case 'Delivered':
        return 4;
      default:
        return 0;
    }
  };

  const filteredOrders = orders.filter((order) => {
    const statusMatch = filterStatus === 'All' || order.orderStatus === filterStatus;
    const term = searchTerm.trim().toLowerCase();
    if (!term) return statusMatch;

    const idMatch = order.transactionId && order.transactionId.toLowerCase().includes(term);
    const nameMatch = order.shippingAddress?.name && order.shippingAddress.name.toLowerCase().includes(term);
    const itemMatch = (order.products || order.orderItems || []).some((item) =>
      item.productId?.name?.toLowerCase().includes(term)
    );

    return statusMatch && (idMatch || nameMatch || itemMatch);
  });

  const availableStatuses = ['All', ...new Set(orders.map((o) => o.orderStatus).filter(Boolean))];

  return (
    <div className="rep-orders-page">
      <div className="rep-orders-wrapper">
        {/* Page Header */}
        <div className="rep-orders-header">
          <span className="rep-orders-pill">ACCOUNT & PURCHASES</span>
          <h1 className="rep-orders-title">Order History</h1>
          <p className="rep-orders-subtitle">
            Track your ongoing shipments, review past gear purchases, and manage orders.
          </p>
        </div>

        {/* In-Page Notification */}
        {feedback && (
          <div className={`rep-orders-alert alert-${feedback.type}`}>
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

        {/* Search & Filter Bar */}
        <div className="rep-orders-controls">
          <div className="rep-search-input-wrap">
            <FiSearch className="rep-search-icon" />
            <input
              type="text"
              placeholder="Search by order ID, item name, or recipient..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="rep-orders-search"
            />
            {searchTerm && (
              <button
                type="button"
                className="rep-search-clear"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
              >
                <FiX />
              </button>
            )}
          </div>

          <div className="rep-filter-group">
            <label className="rep-filter-label">Status:</label>
            <div className="rep-filter-pills">
              {availableStatuses.map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`rep-filter-pill-btn ${filterStatus === st ? 'active' : ''}`}
                  onClick={() => setFilterStatus(st)}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Orders Content */}
        {loading && orders.length === 0 ? (
          <div className="rep-orders-loading">
            <div className="rep-spinner" />
            <p>Loading your orders...</p>
          </div>
        ) : error ? (
          <div className="rep-orders-error-card">
            <FiAlertCircle size={32} />
            <h4>Could not load orders</h4>
            <p>{error}</p>
            <button type="button" className="rep-btn-primary" onClick={fetchOrders}>
              Try Again
            </button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="rep-empty-orders">
            <div className="rep-empty-icon-box">
              <FiShoppingBag size={38} />
            </div>
            <h3>{orders.length === 0 ? 'No Orders Yet' : 'No Matching Orders'}</h3>
            <p>
              {orders.length === 0
                ? 'You haven’t placed any orders yet. Discover high-performance training gear built for durability.'
                : 'No orders matched your current search and status filters.'}
            </p>
            {orders.length === 0 ? (
              <Link to="/mens" className="rep-btn-primary">
                Explore The Collection <FiArrowRight />
              </Link>
            ) : (
              <button
                type="button"
                className="rep-btn-secondary"
                onClick={() => {
                  setSearchTerm('');
                  setFilterStatus('All');
                }}
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="rep-orders-list">
            {filteredOrders.map((order) => {
              const items = order.products || order.orderItems || [];
              const totalItemsCount = items.reduce((sum, item) => sum + (item.quantity || 1), 0);
              const orderIdDisplay = order.transactionId
                ? order.transactionId.substring(6, 14).toUpperCase()
                : order._id.substring(order._id.length - 8).toUpperCase();
              const canCancel = order.orderStatus === 'Created' || order.orderStatus === 'Paid';

              return (
                <div key={order._id} className="rep-order-card">
                  {/* Order Card Top Bar */}
                  <div className="rep-order-header">
                    <div className="rep-order-meta">
                      <div className="rep-order-id-group">
                        <span className="rep-order-label">ORDER</span>
                        <span className="rep-order-id">#{orderIdDisplay}</span>
                      </div>
                      <div className="rep-order-date">
                        <FiCalendar className="meta-icon" />
                        <span>Placed on {formatDate(order.createdAt)}</span>
                      </div>
                    </div>

                    <div className="rep-order-badges">
                      {renderStatusBadge(order.orderStatus)}
                      {renderPaymentBadge(order.paymentStatus)}
                    </div>
                  </div>

                  {/* Order Items Preview */}
                  <div className="rep-order-items">
                    {items.map((item, idx) => {
                      const prodName = item.productId?.name || 'Athletic Gear';
                      const prodImg = item.productId?.image || '/placeholder-image.jpg';
                      const prodId = item.productId?._id;

                      return (
                        <div key={idx} className="rep-order-item-row">
                          <div className="rep-item-media">
                            <img
                              src={prodImg}
                              alt={prodName}
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=200&auto=format&fit=crop&q=60';
                              }}
                            />
                          </div>
                          <div className="rep-item-info">
                            <h4 className="rep-item-title">
                              {prodId ? (
                                <Link to={`/product/${prodId}`}>{prodName}</Link>
                              ) : (
                                prodName
                              )}
                            </h4>
                            <div className="rep-item-tags">
                              {item.size && <span className="rep-tag">Size: {item.size}</span>}
                              {item.color && (
                                <span className="rep-tag rep-tag-color">
                                  <span
                                    className="tag-color-swatch"
                                    style={{ backgroundColor: item.color }}
                                  />
                                  {item.color}
                                </span>
                              )}
                              <span className="rep-tag">Qty: {item.quantity || 1}</span>
                            </div>
                          </div>
                          <div className="rep-item-price-col">
                            <span className="rep-item-price">
                              {formatCurrency(item.price * (item.quantity || 1))}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Order Card Footer */}
                  <div className="rep-order-footer">
                    <div className="rep-order-total-info">
                      <span className="total-label">Total Amount</span>
                      <span className="total-amount">{formatCurrency(order.totalAmount)}</span>
                      <span className="total-count">({totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'})</span>
                    </div>

                    <div className="rep-order-actions">
                      {canCancel && (
                        <button
                          type="button"
                          className="rep-btn-cancel-link"
                          onClick={() => setCancelTarget(order)}
                        >
                          Cancel Order
                        </button>
                      )}
                      <button
                        type="button"
                        className="rep-btn-view"
                        onClick={() => setSelectedOrder(order)}
                      >
                        <FiEye /> View Details
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="rep-modal-backdrop" onClick={() => setSelectedOrder(null)}>
          <div className="rep-modal-card" onClick={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="rep-modal-header">
              <div>
                <span className="rep-modal-pill">ORDER SUMMARY</span>
                <h2 className="rep-modal-title">
                  #{selectedOrder.transactionId
                    ? selectedOrder.transactionId.substring(6, 14).toUpperCase()
                    : selectedOrder._id.substring(selectedOrder._id.length - 8).toUpperCase()}
                </h2>
                <span className="rep-modal-subtitle">
                  Placed on {formatDate(selectedOrder.createdAt)}
                </span>
              </div>
              <button
                type="button"
                className="rep-modal-close-btn"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close dialog"
              >
                <FiX />
              </button>
            </div>

            {/* Modal Body */}
            <div className="rep-modal-body">
              {/* Order Status Progress Stepper (if not cancelled) */}
              {selectedOrder.orderStatus !== 'Cancelled' ? (
                <div className="rep-stepper-box">
                  <div className="rep-stepper-header">
                    <span className="stepper-title">Fulfillment Progress</span>
                    {renderStatusBadge(selectedOrder.orderStatus)}
                  </div>
                  <div className="rep-progress-track">
                    {['Placed', 'Confirmed', 'Shipped', 'Delivered'].map((step, idx) => {
                      const currentStep = getTimelineStepIndex(selectedOrder.orderStatus);
                      const isCompleted = idx + 1 <= currentStep;
                      const isActive = idx + 1 === currentStep;

                      return (
                        <div
                          key={step}
                          className={`rep-progress-step ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}`}
                        >
                          <div className="rep-step-circle">
                            {isCompleted ? <FiCheckCircle size={14} /> : <span>{idx + 1}</span>}
                          </div>
                          <span className="rep-step-name">{step}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="rep-cancelled-banner">
                  <FiXCircle size={20} />
                  <div>
                    <h6>Order Cancelled</h6>
                    <p>This order has been cancelled. Any pre-paid balance will be refunded to your original payment method.</p>
                  </div>
                </div>
              )}

              {/* Items List */}
              <div className="rep-modal-section">
                <h3 className="rep-section-title">Items in This Order</h3>
                <div className="rep-modal-items-list">
                  {(selectedOrder.products || selectedOrder.orderItems || []).map((item, idx) => {
                    const prodName = item.productId?.name || 'Athletic Product';
                    const prodImg = item.productId?.image || '/placeholder-image.jpg';
                    const prodId = item.productId?._id;

                    return (
                      <div key={idx} className="rep-modal-item">
                        <img
                          src={prodImg}
                          alt={prodName}
                          className="rep-modal-item-img"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=200&auto=format&fit=crop&q=60';
                          }}
                        />
                        <div className="rep-modal-item-details">
                          <h4 className="rep-modal-item-name">
                            {prodId ? (
                              <Link to={`/product/${prodId}`}>{prodName}</Link>
                            ) : (
                              prodName
                            )}
                          </h4>
                          <div className="rep-modal-item-meta">
                            {item.size && <span className="rep-tag">Size: {item.size}</span>}
                            {item.color && (
                              <span className="rep-tag rep-tag-color">
                                <span
                                  className="tag-color-swatch"
                                  style={{ backgroundColor: item.color }}
                                />
                                {item.color}
                              </span>
                            )}
                            <span className="rep-tag">Qty: {item.quantity || 1}</span>
                          </div>
                        </div>
                        <div className="rep-modal-item-price-col">
                          <span className="rep-unit-price">{formatCurrency(item.price)} each</span>
                          <span className="rep-total-item-price">
                            {formatCurrency(item.price * (item.quantity || 1))}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Shipping & Payment Grid */}
              <div className="rep-modal-grid">
                {/* Shipping Details */}
                <div className="rep-info-card">
                  <div className="rep-card-header">
                    <FiMapPin className="card-header-icon" />
                    <h4>Delivery Address</h4>
                  </div>
                  <div className="rep-card-content">
                    <p className="rep-address-name">{selectedOrder.shippingAddress?.name}</p>
                    <p className="rep-address-text">{selectedOrder.shippingAddress?.street}</p>
                    <p className="rep-address-text">
                      {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state}{' '}
                      {selectedOrder.shippingAddress?.pincode}
                    </p>
                    <p className="rep-address-text">{selectedOrder.shippingAddress?.country || 'India'}</p>
                    <div className="rep-address-phone">
                      <FiPhone size={13} />
                      <span>{selectedOrder.shippingAddress?.phone}</span>
                    </div>
                  </div>
                </div>

                {/* Payment Breakdown */}
                <div className="rep-info-card">
                  <div className="rep-card-header">
                    <FiCreditCard className="card-header-icon" />
                    <h4>Payment Summary</h4>
                  </div>
                  <div className="rep-card-content">
                    <div className="rep-summary-row">
                      <span>Payment Method</span>
                      <span className="fw-semibold text-dark">
                        {selectedOrder.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Online Payment'}
                      </span>
                    </div>
                    <div className="rep-summary-row">
                      <span>Payment Status</span>
                      <span>{renderPaymentBadge(selectedOrder.paymentStatus)}</span>
                    </div>
                    <div className="rep-summary-row">
                      <span>Shipping Fee</span>
                      <span className="text-success fw-semibold">FREE</span>
                    </div>
                    <div className="rep-summary-divider" />
                    <div className="rep-summary-row rep-total-row">
                      <span>Total Paid</span>
                      <span className="rep-total-highlight">
                        {formatCurrency(selectedOrder.totalAmount)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="rep-modal-footer">
              {(selectedOrder.orderStatus === 'Created' || selectedOrder.orderStatus === 'Paid') && (
                <button
                  type="button"
                  className="rep-btn-cancel-order"
                  onClick={() => setCancelTarget(selectedOrder)}
                >
                  Cancel This Order
                </button>
              )}
              <button
                type="button"
                className="rep-btn-secondary ms-auto"
                onClick={() => setSelectedOrder(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sleek In-Page Confirmation Dialog for Order Cancellation */}
      {cancelTarget && (
        <div className="rep-modal-backdrop" onClick={() => !cancelling && setCancelTarget(null)}>
          <div className="rep-confirm-card" onClick={(e) => e.stopPropagation()}>
            <div className="rep-confirm-icon-box">
              <FiXCircle size={32} />
            </div>
            <h3 className="rep-confirm-title">Cancel Order?</h3>
            <p className="rep-confirm-desc">
              Are you sure you want to cancel Order #
              {cancelTarget.transactionId
                ? cancelTarget.transactionId.substring(6, 14).toUpperCase()
                : cancelTarget._id.substring(cancelTarget._id.length - 8).toUpperCase()}
              ? This action cannot be reversed.
            </p>
            <div className="rep-confirm-actions">
              <button
                type="button"
                className="rep-btn-secondary"
                onClick={() => setCancelTarget(null)}
                disabled={cancelling}
              >
                Keep Order
              </button>
              <button
                type="button"
                className="rep-btn-danger"
                onClick={handleConfirmCancel}
                disabled={cancelling}
              >
                {cancelling ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderHistory;
