import ProductCard from '../ProductCard/ProductCard';
import './ProductList.css';

/**
 * ProductList Component - Danh sách sản phẩm dạng grid
 * 
 * Props:
 * - products: array của products từ API
 * - loading: boolean - đang tải dữ liệu
 * - error: string - lỗi nếu có
 * - onRetry: function - callback để thử lại, nếu có thì hiển thị nút retry
 */
const ProductList = ({ products, loading, error, onRetry }) => {
  // Khi đang tải
  if (loading) {
    return (
      <section className="product-list product-list--loading">
        <div className="loading-skeleton">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="skeleton-card"></div>
          ))}
        </div>
      </section>
    );
  }

  // Khi có lỗi
  if (error) {
    return (
      <section className="product-list product-list--error">
        <div className="error-message">
          <p>❌ Có lỗi khi tải sản phẩm</p>
          <p className="error-detail">{error}</p>
          {onRetry && (
            <button 
              className="retry-button"
              onClick={onRetry}
            >
              🔄 Thử lại
            </button>
          )}
        </div>
      </section>
    );
  }

  // Khi không có sản phẩm
  if (!products || products.length === 0) {
    return (
      <section className="product-list product-list--empty">
        <div className="empty-message">
          <p>📦 Không có sản phẩm nào</p>
          <p className="empty-detail">Vui lòng thử lại sau</p>
        </div>
      </section>
    );
  }

  // Hiển thị danh sách sản phẩm
  return (
    <section className="product-list">
      <div className="product-grid">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
          />
        ))}
      </div>
    </section>
  );
};

export default ProductList;
