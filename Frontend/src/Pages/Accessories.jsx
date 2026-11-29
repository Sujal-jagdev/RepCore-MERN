import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getData, HLPrice, LHPrice } from '../Redux/ProductSortSlice';
import { Link } from 'react-router-dom';
import Sidebar from './SideBar';
import { 
  FiEye, 
  FiHeart, 
  FiChevronLeft, 
  FiChevronRight, 
  FiSliders, 
  FiArrowUp, 
  FiArrowDown,
  FiCheckCircle,
  FiXCircle
} from 'react-icons/fi';
import ProductsPageSkeleton from '../Components/Loader';
import '../Style/ProductPages.css';

const Accessories = () => {
  const dispatch = useDispatch();
  const [pagination, setPagination] = useState(1);

  const { products, loading, error } = useSelector((state) => state.Product);

  const AccessoriesArr = [
    "Gym Gloves",
    "Weight Lifting Belt",
    "Wrist Wraps",
    "Resistance Bands",
    "Shaker Bottle",
    "Gym Bag",
    "Foam Roller",
    "Jump Rope",
    "Water Bottle",
    "Smartwatch/Fitness Tracker"
  ];

  useEffect(() => {
    dispatch(getData({ route: 'accessories', page: pagination }));
  }, [pagination, dispatch]);

  if (loading) {
    return <ProductsPageSkeleton />;
  }

  if (error || !products) {
    return (
      <div className="rep-product-page d-flex align-items-center justify-content-center pt-5">
        <div className="text-center p-5 bg-white rounded-3 shadow-sm border mt-5">
          <h4 className="fw-bold text-dark">No Products Available</h4>
          <p className="text-muted">Unable to load the accessories collection at this moment.</p>
          <button className="btn btn-dark mt-2" onClick={() => dispatch(getData({ route: 'accessories', page: 1 }))}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rep-product-page">
      {/* Category Hero Banner */}
      <div className="rep-category-banner">
        <img
          src="https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=1600&auto=format&fit=crop&q=80"
          alt="Gym Accessories and Training Gear"
          className="rep-banner-bg"
        />
        <div className="rep-banner-overlay" />
        <div className="rep-banner-content">
          <span className="rep-banner-pill">TRAINING ESSENTIALS</span>
          <h1 className="rep-banner-title">GEAR UP FOR THE WORKOUT</h1>
          <p className="rep-banner-sub">
            Heavy-duty lifting belts, durable straps, duffel bags, and gym accessories engineered for dedicated lifters.
          </p>
        </div>
      </div>

      <div className="container-lg">
        {/* Mobile Quick Filter Row */}
        <div className="d-flex d-md-none rep-mobile-filters">
          <button
            type="button"
            className="rep-filter-pill-btn"
            onClick={() => dispatch(HLPrice())}
          >
            <FiArrowDown />
            <span>High to Low</span>
          </button>
          <button
            type="button"
            className="rep-filter-pill-btn"
            onClick={() => dispatch(LHPrice())}
          >
            <FiArrowUp />
            <span>Low to High</span>
          </button>
          <button
            type="button"
            className="rep-filter-pill-btn"
            data-bs-toggle="offcanvas"
            data-bs-target="#offcanvasRight"
            aria-controls="offcanvasRight"
          >
            <FiSliders />
            <span>Filters</span>
          </button>
        </div>

        {/* Mobile Offcanvas Drawer */}
        <div className="offcanvas offcanvas-end" tabIndex="-1" id="offcanvasRight" aria-labelledby="offcanvasRightLabel">
          <div className="offcanvas-header border-bottom">
            <h5 id="offcanvasRightLabel" className="fw-bold mb-0 d-flex align-items-center gap-2">
              <FiSliders /> Filters & Sorting
            </h5>
            <button type="button" className="btn-close text-reset" data-bs-dismiss="offcanvas" aria-label="Close" />
          </div>
          <div className="offcanvas-body p-3">
            <Sidebar items={AccessoriesArr} />
          </div>
        </div>

        <div className="row g-4">
          {/* Desktop Sticky Sidebar */}
          <div className="col-md-4 col-lg-3 d-none d-md-block">
            <Sidebar items={AccessoriesArr} />
          </div>

          {/* Product Cards Grid */}
          <div className="col-12 col-md-8 col-lg-9">
            <div className="rep-products-grid">
              {products.map((item) => (
                <div className="col-6 col-sm-6 col-md-6 col-lg-4 rep-grid-col" key={item._id}>
                  <Link to={`/product/${item._id}`} className="rep-card text-decoration-none">
                    <div className="rep-card-media">
                      <img src={item.image} alt={item.name} className="rep-card-img" />
                      <div className="rep-card-overlay">
                        <button type="button" className="rep-card-action-btn" title="Quick View" aria-label="Quick View">
                          <FiEye />
                        </button>
                        <button type="button" className="rep-card-action-btn" title="Add to Wishlist" aria-label="Wishlist">
                          <FiHeart />
                        </button>
                      </div>
                    </div>
                    <div className="rep-card-info">
                      <h3 className="rep-card-title">{item.name}</h3>
                      <div className="rep-card-pricing">
                        <span className="rep-card-price">${item.price}</span>
                        {item.discount && item.discount !== 0 && (
                          <span className="rep-card-discount">${item.discount}</span>
                        )}
                      </div>
                      <div className="rep-card-footer">
                        {item.stock !== undefined && (
                          <span className={`rep-stock-badge ${item.stock > 0 ? 'in-stock' : 'out-stock'}`}>
                            {item.stock > 0 ? <FiCheckCircle /> : <FiXCircle />}
                            <span>{item.stock > 0 ? 'In Stock' : 'Sold Out'}</span>
                          </span>
                        )}
                        {item.sizes && item.sizes.length > 0 && (
                          <span className="rep-card-sizes">{item.sizes.slice(0, 3).join(', ')}</span>
                        )}
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>

            {/* Pagination */}
            <div className="rep-pagination-row">
              <button
                type="button"
                className="rep-page-btn"
                disabled={pagination === 1}
                onClick={() => setPagination(pagination - 1)}
              >
                <FiChevronLeft />
                <span>Previous</span>
              </button>
              <div className="rep-page-indicator">
                <span>Page {pagination}</span>
              </div>
              <button
                type="button"
                className="rep-page-btn"
                disabled={products.length < 10}
                onClick={() => setPagination(pagination + 1)}
              >
                <span>Next</span>
                <FiChevronRight />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Accessories;
