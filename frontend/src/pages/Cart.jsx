import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trash2, Plus, Minus } from 'lucide-react';
import { getCart, updateCartItem, removeFromCart } from '../services/cartService';
import { getProductById } from '../services/productService';
import './Cart.css';

const Cart = () => {
  const navigate = useNavigate();
  const [cart, setCart] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(null);

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const hydrateCartItems = async (items) => {
    return Promise.all(
      (items || []).map(async (item) => {
        try {
          const product = await getProductById(item.product_id);
          return {
            ...item,
            product_name: item.product_name || product?.name || `San pham #${item.product_id}`,
            image_url: item.image_url || product?.image_url || '',
          };
        } catch (error) {
          return {
            ...item,
            product_name: item.product_name || `San pham #${item.product_id}`,
            image_url: item.image_url || '',
          };
        }
      })
    );
  };

  /**
   * Lấy giỏ hàng từ API
   */
  const fetchCart = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getCart(user.id);
      const hydratedItems = await hydrateCartItems(data?.items || []);
      setCart(data);
      setCartItems(hydratedItems);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id) {
      fetchCart();
    }
  }, [user?.id]);

  /**
   * Tăng/giảm số lượng
   */
  const handleQuantityChange = async (itemId, value) => {
    if (value < 1) return;
    
    try {
      setUpdating(itemId);
      const updatedItem = await updateCartItem(itemId, { quantity: value });

      setCartItems((prevItems) =>
        prevItems.map((item) =>
          item.id === itemId ? { ...item, ...updatedItem } : item
        )
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(null);
    }
  };

  /**
   * Tăng 1
   */
  const handleIncrease = async (itemId, currentQty) => {
    await handleQuantityChange(itemId, currentQty + 1);
  };

  /**
   * Giảm 1
   */
  const handleDecrease = async (itemId, currentQty) => {
    if (currentQty > 1) {
      await handleQuantityChange(itemId, currentQty - 1);
    }
  };

  /**
   * Xóa item
   */
  const handleRemove = async (itemId) => {
    try {
      setUpdating(itemId);
      await removeFromCart(itemId);
      setCartItems(cartItems.filter(item => item.id !== itemId));
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(null);
    }
  };

  /**
   * Format tiền
   */
  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      minimumFractionDigits: 0
    }).format(price);
  };

  /**
   * Tính tổng tiền
   */
  const totalAmount = cartItems.reduce((sum, item) => {
    return sum + (item.unit_price * item.quantity);
  }, 0);

  if (loading) {
    return (
      <div className="cart-page">
        <div className="loading-spinner"></div>
        <p>Đang tải giỏ hàng...</p>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <header className="cart-header">
        <button className="btn-back" onClick={() => navigate('/')}>
          <ArrowLeft size={18} />
          Quay lại
        </button>
        <h1>🛒 GIỎ HÀNG ({cartItems.length})</h1>
      </header>

      {error && <div className="error-banner">{error}</div>}

      <div className="cart-container">
        {cartItems.length === 0 ? (
          <div className="empty-cart">
            <p>Giỏ hàng trống</p>
            <button className="btn-primary" onClick={() => navigate('/')}>
              Tiếp tục mua sắm
            </button>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-items">
              {cartItems.map((item) => (
                <div key={item.id} className="cart-item">
                  <div className="item-main">
                    <img
                      src={item.image_url || 'https://via.placeholder.com/88x88?text=No+Image'}
                      alt={item.product_name || `San pham ${item.product_id}`}
                      className="item-image"
                      loading="lazy"
                    />
                    <div className="item-info">
                      <div className="item-name">{item.product_name || `Sản phẩm #${item.product_id}`}</div>
                      <div className="item-meta">Mã SP: {item.product_id}</div>
                      <div className="item-price">Đơn giá: {formatPrice(item.unit_price)}</div>
                    </div>
                  </div>

                  <div className="item-quantity">
                    <button
                      className="qty-btn"
                      onClick={() => handleDecrease(item.id, item.quantity)}
                      disabled={updating === item.id || item.quantity <= 1}
                    >
                      <Minus size={16} />
                    </button>

                    <input
                      type="number"
                      className="qty-input"
                      value={item.quantity}
                      onChange={(e) => handleQuantityChange(item.id, parseInt(e.target.value) || 1)}
                      disabled={updating === item.id}
                      min="1"
                    />

                    <button
                      className="qty-btn"
                      onClick={() => handleIncrease(item.id, item.quantity)}
                      disabled={updating === item.id}
                    >
                      <Plus size={16} />
                    </button>
                  </div>

                  <div className="item-total">
                    {formatPrice(item.unit_price * item.quantity)}
                  </div>

                  <button
                    className="btn-remove"
                    onClick={() => handleRemove(item.id)}
                    disabled={updating === item.id}
                    title="Xóa"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>

            <aside className="cart-summary">
              <div className="summary-card">
                <h2>Tóm tắt đơn hàng</h2>
                
                <div className="summary-line">
                  <span>Tạm tính:</span>
                  <span>{formatPrice(totalAmount)}</span>
                </div>

                <div className="summary-line">
                  <span>Phí vận chuyển:</span>
                  <span>Miễn phí</span>
                </div>

                <div className="summary-total">
                  <span>Tổng:</span>
                  <span>{formatPrice(totalAmount)}</span>
                </div>

                <button
                  className="btn-checkout"
                  onClick={() => navigate('/checkout')}
                  disabled={cartItems.length === 0}
                >
                  THANH TOÁN
                </button>

                <button
                  className="btn-continue"
                  onClick={() => navigate('/')}
                >
                  Tiếp tục mua sắm
                </button>

                <p className="info-text">
                  🔒 Bạn cần đăng nhập để thanh toán
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
