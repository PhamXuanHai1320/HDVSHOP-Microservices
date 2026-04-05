import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Package, LogOut, Home } from 'lucide-react';
import './Header.css';

/**
 * Header Component - Header chung cho toàn bộ ứng dụng
 * 
 * Bao gồm:
 * - Logo / Branding
 * - Navigation icons (Cart, Order)
 * - Logout button
 */
const Header = () => {
  const navigate = useNavigate();

  /**
   * Xử lý đăng xuất
   * - Xóa token và user info từ localStorage
   * - Redirect về trang login
   */
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  /**
   * Xử lý click vào Cart icon
   * TODO: Điều hướng tới trang giỏ hàng
   * Sẽ sử dụng: navigate('/cart')
   * API endpoint: GET /api/cart (chưa triển khai)
   */
  const handleCartClick = () => {
    console.log('Navigate to cart page');
    // navigate('/cart'); // Sẽ bật khi trang cart xong
    alert('Trang giỏ hàng chưa được triển khai. Sẽ navigate tới: /cart');
  };

  /**
   * Xử lý click vào Order icon
   * TODO: Điều hướng tới trang đơn hàng
   * Sẽ sử dụng: navigate('/orders')
   * API endpoint: GET /api/orders (chưa triển khai)
   */
  const handleOrderClick = () => {
    console.log('Navigate to order page');
    // navigate('/orders'); // Sẽ bật khi trang order xong
    alert('Trang đơn hàng chưa được triển khai. Sẽ navigate tới: /orders');
  };

  return (
    <header className="header">
      <div className="header-container">
        {/* Logo / Brand */}
        <div className="header-brand">
          <Home size={24} className="logo-icon" />
          <span className="logo-text">HDVSHOP</span>
        </div>

        {/* Navigation Actions */}
        <nav className="header-nav">
          {/* Cart Icon */}
          <button
            type="button"
            className="header-nav-btn header-nav-btn--cart"
            onClick={handleCartClick}
            title="Giỏ hàng"
            aria-label="Giỏ hàng"
          >
            <ShoppingCart size={20} />
            <span className="header-nav-btn-label">Giỏ hàng</span>
          </button>

          {/* Order Icon */}
          <button
            type="button"
            className="header-nav-btn header-nav-btn--order"
            onClick={handleOrderClick}
            title="Đơn hàng"
            aria-label="Đơn hàng"
          >
            <Package size={20} />
            <span className="header-nav-btn-label">Đơn hàng</span>
          </button>

          {/* Logout Button */}
          <button
            type="button"
            className="header-nav-btn header-nav-btn--logout"
            onClick={handleLogout}
            title="Đăng xuất"
            aria-label="Đăng xuất"
          >
            <LogOut size={20} />
            <span className="header-nav-btn-label">Đăng xuất</span>
          </button>
        </nav>
      </div>
    </header>
  );
};

export default Header;
