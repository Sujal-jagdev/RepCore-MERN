import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { HLPrice, LHPrice, sortbyColor, sorting } from "../Redux/ProductSortSlice";
import { FiSliders, FiTag, FiDroplet, FiArrowUp, FiArrowDown, FiCheck } from "react-icons/fi";
import '../Style/ProductPages.css';

const Sidebar = ({ items = [] }) => {
  const dispatch = useDispatch();
  const [activeType, setActiveType] = useState(null);
  const [activeColor, setActiveColor] = useState(null);
  const [activeSort, setActiveSort] = useState(null);

  const SortProduct = (item) => {
    if (activeType === item) {
      setActiveType(null);
      dispatch(sorting(""));
    } else {
      setActiveType(item);
      dispatch(sorting(item));
    }
  };

  const SortProductByColor = (color) => {
    if (activeColor === color) {
      setActiveColor(null);
      dispatch(sortbyColor(""));
    } else {
      setActiveColor(color);
      dispatch(sortbyColor(color));
    }
  };

  const handlePriceHighToLow = () => {
    setActiveSort("hl");
    dispatch(HLPrice());
  };

  const handlePriceLowToHigh = () => {
    setActiveSort("lh");
    dispatch(LHPrice());
  };

  const colors = ["black", "white", "gray", "blue", "green", "brown", "red", "pink", "purple"];

  return (
    <div className="rep-sidebar-card">
      {/* Sort Section */}
      <div className="rep-sidebar-heading">
        <FiSliders />
        <span>Sort By Price</span>
      </div>
      <div className="rep-sort-group">
        <button
          type="button"
          className={`rep-sort-option ${activeSort === "hl" ? "active" : ""}`}
          onClick={handlePriceHighToLow}
          data-bs-dismiss="offcanvas"
          aria-label="Sort High to Low"
        >
          <span>Price: High to Low</span>
          <FiArrowDown />
        </button>
        <button
          type="button"
          className={`rep-sort-option ${activeSort === "lh" ? "active" : ""}`}
          onClick={handlePriceLowToHigh}
          data-bs-dismiss="offcanvas"
          aria-label="Sort Low to High"
        >
          <span>Price: Low to High</span>
          <FiArrowUp />
        </button>
      </div>

      <hr className="rep-sidebar-divider" />

      {/* Product Type Filter */}
      {items.length > 0 && (
        <>
          <div className="rep-sidebar-heading">
            <FiTag />
            <span>Category Type</span>
          </div>
          <div className="rep-type-list">
            {items.map((item, index) => (
              <div
                key={index}
                className={`rep-type-item ${activeType === item ? "active" : ""}`}
                onClick={() => SortProduct(item)}
                data-bs-dismiss="offcanvas"
                aria-label={item}
              >
                <span>{item}</span>
                {activeType === item && <FiCheck size={14} />}
              </div>
            ))}
          </div>
          <hr className="rep-sidebar-divider" />
        </>
      )}

      {/* Color Filter */}
      <div className="rep-sidebar-heading">
        <FiDroplet />
        <span>Filter by Color</span>
      </div>
      <div className="rep-colors-grid">
        {colors.map((color, index) => (
          <button
            key={index}
            type="button"
            className={`rep-color-swatch ${activeColor === color ? "active" : ""}`}
            onClick={() => SortProductByColor(color)}
            style={{
              backgroundColor: color,
              border: color === "white" ? "1px solid #d1d5db" : "none"
            }}
            title={color.charAt(0).toUpperCase() + color.slice(1)}
            data-bs-dismiss="offcanvas"
            aria-label={color}
          >
            {activeColor === color && (
              <FiCheck
                size={14}
                color={["white", "yellow", "pink"].includes(color) ? "#000000" : "#ffffff"}
              />
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;
