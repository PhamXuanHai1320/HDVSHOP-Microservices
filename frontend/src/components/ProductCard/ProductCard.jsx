import { ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { addToCart } from '../../services/cartService';
import './ProductCard.css';

/**
 * ProductCard Component - Thẻ sản phẩm
 * 
 * Props:
 * - product: object { id, name, export_price, image_url, quantity }
 */
const ProductCard = ({ product }) => {
  const { id, name, export_price, image_url, quantity } = product;
  const [addingToCart, setAddingToCart] = useState(false);

  /**
   * Format giá tiền theo định dạng Việt
   */
  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      minimumFractionDigits: 0,
    }).format(price);
  };

  /**
   * Kiểm tra sản phẩm còn hàng hay không
   */
  const isOutOfStock = !quantity || quantity <= 0;

  /**
   * Xử lý thêm vào giỏ
   */
  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    try {
      setAddingToCart(true);
      await addToCart(id, 1);
      alert('✅ Đã thêm vào giỏ hàng!');
    } catch (err) {
      alert(`❌ Lỗi: ${err.message}`);
    } finally {
      setAddingToCart(false);
    }
  };

  return (
    <article className="product-card">
      {/* Product Image - Link to Detail */}
      <Link to={`/products/${id}`} className="product-card-image-link">
        <div className="product-card-image-wrapper">
          <img
            src={image_url || 'https://via.placeholder.com/300x300?text=No+Image'}
            alt={name}
            className="product-card-image"
            loading="lazy"
          />
          
          {/* Badge nếu hết hàng */}
          {isOutOfStock && (
            <div className="product-card-badge product-card-badge--out-of-stock">
              Hết hàng
            </div>
          )}
        </div>
      </Link>

      {/* Product Info */}
      <div className="product-card-content">
        {/* Product Name - Link to Detail */}
        <Link to={`/products/${id}`} className="product-card-name-link">
          <h3 className="product-card-name">{name}</h3>
        </Link>
        
        {/* Price */}
        <div className="product-card-price">
          <span className="price-value">{formatPrice(export_price)}</span>
        </div>

        {/* Stock Info */}
        <div className="product-card-stock">
          {isOutOfStock ? (
            <span className="stock-text stock-text--out">Hết hàng</span>
          ) : (
            <span className="stock-text stock-text--in">Còn hàng</span>
          )}
        </div>

        {/* Add to Cart Button */}
        <button
          type="button"
          className={`product-card-btn ${isOutOfStock ? 'product-card-btn--disabled' : ''}`}
          disabled={isOutOfStock || addingToCart}
          title={isOutOfStock ? 'Sản phẩm hết hàng' : 'Thêm vào giỏ hàng'}
          aria-label={`Thêm ${name} vào giỏ hàng`}
          onClick={handleAddToCart}
        >
          <ShoppingCart size={18} />
          <span>{addingToCart ? 'Đang thêm...' : 'Thêm vào giỏ'}</span>
        </button>
      </div>
    </article>
  );
};

export default ProductCard;
