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
   * Xử lý click vào logo
   * Điều hướng tới trang chủ
   */
  const handleHomeClick = () => {
    navigate('/');
  };

  /**
   * Xử lý click vào Cart icon
   * Điều hướng tới trang giỏ hàng
   */
  const handleCartClick = () => {
    navigate('/cart');
  };

  /**
   * Xử lý click vào Order icon
   * Điều hướng tới trang đơn hàng
   */
  const handleOrderClick = () => {
    navigate('/orders');
  };

  return (
    <header className="header">
      <div className="header-container">
        {/* Logo / Brand */}
        <button
          type="button"
          className="header-brand"
          onClick={handleHomeClick}
          title="Về trang chủ"
          aria-label="Về trang chủ"
        >
          <Home size={24} className="logo-icon" />
          <span className="logo-text">HDVSHOP</span>
        </button>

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
