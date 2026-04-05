import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProductById } from '../services/productService';
import { addToCart } from '../services/cartService';
import './ProductDetail.css';

/**
 * ProductDetail Page - Trang chi tiết sản phẩm
 * 
 * Hiển thị:
 * - Hình ảnh sản phẩm
 * - Tên sản phẩm
 * - Giá, số lượng tồn kho
 * - Nút thêm vào giỏ
 * - Thông số kỹ thuật
 * - Mô tả chi tiết
 */
const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [addingToCart, setAddingToCart] = useState(false);
  const abortControllerRef = useRef(null);

  /**
   * Lấy thông tin sản phẩm từ API Backend theo ID
   */
  const fetchProduct = async () => {
    try {
      abortControllerRef.current?.abort();
      abortControllerRef.current = new AbortController();
      
      setLoading(true);
      setError(null);
      
      const data = await getProductById(id, abortControllerRef.current.signal);
      setProduct(data);
    } catch (err) {
      if (err.name !== 'AbortError') {
        console.error('Failed to fetch product:', err);
        setError(err.message || 'Không thể tải thông tin sản phẩm');
      }
    } finally {
      setLoading(false);
    }
  };

  /**
   * Fetch product khi component mount
   */
  useEffect(() => {
    fetchProduct();

    return () => {
      abortControllerRef.current?.abort();
    };
  }, [id]);

  /**
   * Format giá tiền theo VND
   */
  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  /**
   * Xử lý thêm vào giỏ
   */
  const handleAddToCart = async () => {
    try {
      setAddingToCart(true);
      await addToCart(product.id, 1);
      alert('✅ Đã thêm vào giỏ hàng!');
    } catch (err) {
      alert(`❌ Lỗi: ${err.message}`);
    } finally {
      setAddingToCart(false);
    }
  };

  // Khi đang tải
  if (loading) {
    return (
      <div className="product-detail">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Đang tải sản phẩm...</p>
        </div>
      </div>
    );
  }

  // Khi có lỗi
  if (error || !product) {
    return (
      <div className="product-detail">
        <div className="error-container">
          <h2>❌ Lỗi</h2>
          <p>{error || 'Không tìm thấy sản phẩm'}</p>
          <button className="btn-back" onClick={() => navigate('/')}>
            ← Quay lại trang chủ
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="product-detail">
      <div className="product-detail-container">
        {/* Back Button */}
        <button className="btn-back" onClick={() => navigate('/')}>
          ← Quay lại
        </button>

        {/* Product Info */}
        <div className="detail-content">
          {/* Image Section */}
          <div className="detail-image-section">
            <div className="detail-image-wrapper">
              <img
                src={product.image_url || product.image || '/placeholder-product.png'}
                alt={product.name}
                className="detail-image"
                onError={(e) => {
                  e.target.src = '/placeholder-product.png';
                }}
              />
            </div>
          </div>

          {/* Details Section */}
          <div className="detail-info-section">
            {/* Product Title */}
            <h1 className="detail-title">{product.name}</h1>

            {/* Rating / Brand (nếu có) */}
            {product.brand && (
              <p className="detail-brand">Thương hiệu: <strong>{product.brand}</strong></p>
            )}

            {/* Price & Stock */}
            <div className="detail-price-stock">
              <div className="price-box">
                <span className="price-label">Giá:</span>
                <span className="price-value">
                  {formatPrice(product.export_price || product.price || 0)}
                </span>
              </div>

              <div className="stock-box">
                <span className="stock-label">Tồn kho:</span>
                <span className={`stock-value ${product.quantity > 0 ? 'in-stock' : 'out-of-stock'}`}>
                  {product.quantity > 0 ? `${product.quantity} sản phẩm` : 'Hết hàng'}
                </span>
              </div>
            </div>

            {/* Add to Cart Button */}
            <div className="detail-actions">
              <button 
                className={`btn-add-cart ${product.quantity === 0 ? 'disabled' : ''}`}
                disabled={product.quantity === 0 || addingToCart}
                onClick={handleAddToCart}
              >
                {addingToCart ? '⏳ Đang thêm...' : '🛒 Thêm vào giỏ'}
              </button>
            </div>

            {/* Quick Specs */}
            <div className="detail-quick-specs">
              <h3>Thông số nhanh</h3>
              <div className="specs-grid">
                {product.series && (
                  <div className="spec-item">
                    <span className="spec-label">Series:</span>
                    <span className="spec-value">{product.series}</span>
                  </div>
                )}
                {product.weight && (
                  <div className="spec-item">
                    <span className="spec-label">Trọng lượng:</span>
                    <span className="spec-value">{product.weight} g</span>
                  </div>
                )}
                {product.color && (
                  <div className="spec-item">
                    <span className="spec-label">Màu sắc:</span>
                    <span className="spec-value">{product.color}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Description Section */}
        {product.description && (
          <div className="detail-description">
            <h2>Mô tả chi tiết</h2>
            <div className="description-content">
              {product.description}
            </div>
          </div>
        )}

        {/* Full Specs Section */}
        {(product.series || product.weight || product.color || product.brand) && (
          <div className="detail-full-specs">
            <h2>Thông số kỹ thuật</h2>
            <div className="specs-table">
              {product.brand && (
                <div className="spec-row">
                  <span className="spec-key">Thương hiệu</span>
                  <span className="spec-val">{product.brand}</span>
                </div>
              )}
              {product.series && (
                <div className="spec-row">
                  <span className="spec-key">Series</span>
                  <span className="spec-val">{product.series}</span>
                </div>
              )}
              {product.color && (
                <div className="spec-row">
                  <span className="spec-key">Màu sắc</span>
                  <span className="spec-val">{product.color}</span>
                </div>
              )}
              {product.weight && (
                <div className="spec-row">
                  <span className="spec-key">Trọng lượng</span>
                  <span className="spec-val">{product.weight} g</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;
