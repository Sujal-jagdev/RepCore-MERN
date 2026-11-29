import React, { useEffect, useState } from 'react'
import '../Style/Home.css'
import { Link } from 'react-router-dom'
import { categories, products, shopCategories, Swipper } from '../Components/Sections'
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/autoplay';
import bgVideo from '../assets/bg.mp4'

const Home = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);

    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, observerOptions);

    const animateElements = document.querySelectorAll('.animate-on-scroll');
    animateElements.forEach(el => observer.observe(el));

    return () => {
      animateElements.forEach(el => observer.unobserve(el));
    };
  }, []);

  return (
    <div className="home-container">
      {/* Hero Section with Video Background */}
      <section className="hero-section">
        <div className="hero-background">
          <video
            className="hero-video"
            autoPlay
            muted
            loop
            playsInline
          >
            <source src={bgVideo} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
          <div className="hero-overlay"></div>
          <div className="hero-content">
            <div className="hero-text-container">
              <span className="hero-pill">REPCORE ATHLETICS • SS26</span>
              <h1 className={`hero-title ${isVisible ? 'animate-slide-up' : ''}`}>
                TRANSFORM YOUR
                <span className="highlight-text"> FITNESS JOURNEY</span>
              </h1>
              <p className={`hero-subtitle ${isVisible ? 'animate-slide-up delay-1' : ''}`}>
                Premium gym gear designed for champions. Elevate your workout experience with cutting-edge fitness apparel.
              </p>
              <div className={`hero-buttons ${isVisible ? 'animate-slide-up delay-2' : ''}`}>
                <Link to={'/womens'} className="hero-btn primary-btn">
                  <span>Shop Women's</span>
                  <span className="arrow-icon">→</span>
                </Link>
                <Link to={'/mens'} className="hero-btn secondary-btn">
                  <span>Shop Men's</span>
                  <span className="arrow-icon">→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Section */}
      <section className="category-section container-lg py-5">
        <div className="section-header text-center mb-5">
          <span className="rep-section-pill">FEATURED COLLECTIONS</span>
          <h2 className="section-title">THE PERFECT GEAR FOR EVERY WORKOUT</h2>
          <p className="section-subtitle">Discover our premium collection designed for peak performance</p>
        </div>
        <div className="row g-4">
          {categories.map((category, index) => (
            <div className="col-lg-4 col-md-6 col-sm-12" key={index}>
              <div className="category-card animate-on-scroll">
                <div className="category-image-container">
                  <img src={category.img} alt={category.title} className="category-image" />
                  <div className="category-overlay">
                    <div className="category-content">
                      <h3 className="category-title">{category.title}</h3>
                      <Link to={'/mens'} className="category-btn">
                        <span>SHOP NOW</span>
                        <span className="arrow-icon">→</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recommendation Section */}
      <section className="recommendation-section py-5">
        <div className="container-lg">
          <div className="row align-items-center g-4">
            <div className="col-lg-5">
              <div className="recommendation-content">
                <span className="rep-section-pill">CURATED SELECTION</span>
                <h2 className="recommendation-title">WELCOME TO YOUR EDIT</h2>
                <p className="recommendation-subtitle">
                  Check out these products we've selected just for you based on your personal fitness goals.
                </p>
                <Link to="/accessories" className="recommendation-btn">
                  <span>EXPLORE COLLECTION</span>
                  <span className="arrow-icon">→</span>
                </Link>
              </div>
            </div>
            <div className="col-lg-7">
              <div className="products-showcase">
                {products.map((product, index) => (
                  <div key={index} className="recom-product-card animate-on-scroll">
                    <div className="product-image-container">
                      <img src={product.img} alt={product.alt || "Product"} className="product-image" />
                      <div className="product-overlay">
                        <Link to="/accessories" className="quick-view-btn">Quick View</Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Products Section */}
      <section className="popular-section container-lg py-5">
        <div className="section-header text-center mb-5">
          <span className="rep-section-pill">TRENDING NOW</span>
          <h2 className="section-title">POPULAR RIGHT NOW</h2>
          <p className="section-subtitle">Trending items that fitness enthusiasts love</p>
        </div>
        <Swiper
          modules={[Autoplay]}
          spaceBetween={24}
          slidesPerView={1}
          autoplay={{
            delay: 3500,
            disableOnInteraction: false,
          }}
          breakpoints={{
            576: { slidesPerView: 1 },
            768: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
          }}
          className="popular-swiper"
        >
          {Swipper.map((product, index) => (
            <SwiperSlide key={index}>
              <div className="popular-product-card animate-on-scroll">
                <div className="popular-image-container">
                  <img src={product.image} alt={product.title} className="popular-image" />
                  <div className="popular-overlay">
                    <Link to="/womens" className="popular-link">
                      <span>View Product</span>
                    </Link>
                  </div>
                </div>
                <div className="popular-content">
                  <h3 className="popular-title">{product.title}</h3>
                  <p className="popular-description">{product.description}</p>
                  <div className="popular-price">$49.99</div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </section>

      {/* Testimonials Section */}
      <section className="testimonials-section py-5">
        <div className="container-lg">
          <div className="section-header text-center mb-5">
            <span className="rep-section-pill">COMMUNITY REVIEWS</span>
            <h2 className="section-title">WHAT OUR ATHLETES SAY</h2>
            <p className="section-subtitle">Real experiences from our active fitness community</p>
          </div>
          <div className="row g-4">
            <div className="col-lg-4 col-md-6">
              <div className="testimonial-card animate-on-scroll">
                <div className="testimonial-stars">★★★★★</div>
                <p className="testimonial-text">
                  "RepCore's gym wear is absolutely amazing! The quality is top-notch and the fit is perfect. I've never felt more confident during my workouts."
                </p>
                <div className="testimonial-author">
                  <div className="author-avatar">
                    <img src="https://images.unsplash.com/photo-1494790108755-2616b612b786?w=60&h=60&fit=crop&crop=face" alt="Sarah" />
                  </div>
                  <div className="author-info">
                    <h5>Sarah Johnson</h5>
                    <span>Fitness Enthusiast</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-4 col-md-6">
              <div className="testimonial-card animate-on-scroll">
                <div className="testimonial-stars">★★★★★</div>
                <p className="testimonial-text">
                  "The durability of RepCore products is unmatched. I've been training in their stringers and shorts for over a year and they still hold shape perfectly."
                </p>
                <div className="testimonial-author">
                  <div className="author-avatar">
                    <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=60&fit=crop&crop=face" alt="Mike" />
                  </div>
                  <div className="author-info">
                    <h5>Mike Chen</h5>
                    <span>Strength Coach</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-4 col-md-6">
              <div className="testimonial-card animate-on-scroll">
                <div className="testimonial-stars">★★★★★</div>
                <p className="testimonial-text">
                  "Fast delivery, premium packaging, and athletic tailoring that actually fits well. RepCore is officially my go-to brand."
                </p>
                <div className="testimonial-author">
                  <div className="author-avatar">
                    <img src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=60&h=60&fit=crop&crop=face" alt="Emma" />
                  </div>
                  <div className="author-info">
                    <h5>Emma Davis</h5>
                    <span>Yoga & HIIT Coach</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Shop Categories Section */}
      <section className="shop-categories-section container-lg py-5">
        <div className="section-header text-center mb-5">
          <span className="rep-section-pill">EXPLORE RELEASES</span>
          <h2 className="section-title">SHOP BY CATEGORY</h2>
          <p className="section-subtitle">Find the perfect gear crafted for your daily routine</p>
        </div>
        <div className="row g-4">
          {shopCategories.map((category, index) => (
            <div key={index} className="col-lg-4 col-md-6">
              <div className="shop-category-card animate-on-scroll">
                <Link to={
                  category.label === "SHOP WOMEN" ? '/womens' :
                    category.label === "SHOP MEN" ? '/mens' : '/accessories'
                }>
                  <div className="shop-image-container">
                    <img src={category.img} alt={category.alt} className="shop-image" />
                    <div className="shop-overlay">
                      <div className="shop-content">
                        <h3 className="shop-title">{category.label}</h3>
                        <span className="shop-arrow">→</span>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="newsletter-section py-5">
        <div className="container-lg">
          <div className="newsletter-card">
            <div className="row align-items-center g-4">
              <div className="col-lg-6">
                <div className="newsletter-content">
                  <span className="rep-section-pill">MEMBER PERKS</span>
                  <h2 className="newsletter-title">STAY IN THE LOOP</h2>
                  <p className="newsletter-subtitle">
                    Get exclusive drop dates, private sale invites, and fitness articles straight to your inbox.
                  </p>
                </div>
              </div>
              <div className="col-lg-6">
                <form className="newsletter-form" onSubmit={(e) => e.preventDefault()}>
                  <div className="newsletter-input-wrap">
                    <input
                      type="email"
                      className="newsletter-input"
                      placeholder="Enter your email address"
                      required
                    />
                    <button type="submit" className="newsletter-btn">
                      <span>SUBSCRIBE</span>
                      <span className="arrow-icon">→</span>
                    </button>
                  </div>
                  <p className="newsletter-disclaimer">
                    By subscribing, you agree to receive communications from RepCore. Unsubscribe anytime.
                  </p>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home;
