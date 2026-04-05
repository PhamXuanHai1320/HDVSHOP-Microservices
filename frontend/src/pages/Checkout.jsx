import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getCart } from '../services/cartService';
import { checkout } from '../services/orderService';
import api from '../lib/api';
import './Checkout.css';

const Checkout = () => {
  const navigate = useNavigate();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState(null);

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // Form states
  const [formData, setFormData] = useState({
    full_name: user?.name || '',
    email: user?.email || '',
    phone: '',
    city: '',
    district: '',
    ward: '',
    address_detail: '',
    note: '',
    payment_method: 'QR'
  });

  /**
   * Lấy giỏ hàng
   */
  const fetchCart = async () => {
    try {
      setLoading(true);
      const data = await getCart(user.id);
      setCart(data);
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
  const totalAmount = (cart?.items || []).reduce((sum, item) => {
    return sum + (item.unit_price * item.quantity);
  }, 0);

  /**
   * Handle form change
   */
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  /**
   * Handle checkout
   */
  const handleCheckout = async (e) => {
    e.preventDefault();

    if (!formData.full_name || !formData.email || !formData.phone || !formData.city || !formData.district || !formData.ward || !formData.address_detail) {
      setError('Vui lòng điền đầy đủ thông tin giao hàng');
      return;
    }

    try {
      setCheckingOut(true);
      setError(null);

      const fullAddress = [
        formData.address_detail.trim(),
        formData.ward.trim(),
        formData.district.trim(),
        formData.city.trim()
      ].filter(Boolean).join(', ');

      const addressResponse = await api.post('/api/users/addresses', {
        name: formData.full_name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        address: fullAddress,
      });

      const shippingAddressId = addressResponse.data?.data?.id || addressResponse.data?.id;
      if (!shippingAddressId) {
        throw new Error('Không tạo được địa chỉ giao hàng');
      }

      const result = await checkout({
        shipping_address_id: Number(shippingAddressId),
        payment_method: 'QR'
      });

      const paymentLink =
        result?.payment?.payment_link ||
        result?.payment?.payment_url ||
        result?.payment?.qr_content;

      if (paymentLink) {
        localStorage.setItem('pending_order_id', JSON.stringify(result.order.id));
        localStorage.setItem('pending_payment_method', 'QR');

        alert(`✅ Đặt hàng thành công! Đơn hàng #${result.order.id}\n\nĐang chuyển hướng đến thanh toán...`);
        window.location.href = paymentLink;
      } else {
        throw new Error('Không nhận được link thanh toán VNPay');
      }
    } catch (err) {
      setError(err.message || 'Lỗi đặt hàng');
    } finally {
      setCheckingOut(false);
    }
  };

  if (loading) {
    return (
      <div className="checkout-page">
        <div className="loading-spinner"></div>
        <p>Đang tải thông tin...</p>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <header className="checkout-header">
        <button className="btn-back" onClick={() => navigate('/cart')}>
          <ArrowLeft size={18} />
          Quay lại
        </button>
        <h1>ĐẶT HÀNG</h1>
      </header>

      {error && <div className="error-banner">{error}</div>}

      <div className="checkout-container">
        {(!cart?.items || cart.items.length === 0) ? (
          <div className="empty-checkout">
            <p>Giỏ hàng trống. Vui lòng quay lại để thêm sản phẩm.</p>
            <button className="btn-primary" onClick={() => navigate('/')}>
              Tiếp tục mua sắm
            </button>
          </div>
        ) : (
          <div className="checkout-layout">
            <form className="checkout-form" onSubmit={handleCheckout}>
              <section className="form-section">
                <h2>📍 THÔNG TIN GIAO HÀNG</h2>

                <div className="form-grid">
                  <div className="form-group">
                    <label>Họ và tên *</label>
                    <input
                      type="text"
                      name="full_name"
                      value={formData.full_name}
                      onChange={handleFormChange}
                      placeholder="Nhập họ và tên"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Email *</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleFormChange}
                      placeholder="Nhập email"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Số điện thoại *</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleFormChange}
                      placeholder="Nhập số điện thoại"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Tỉnh/Thành phố *</label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleFormChange}
                      placeholder="Nhập tỉnh/thành phố"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Quận/Huyện *</label>
                    <input
                      type="text"
                      name="district"
                      value={formData.district}
                      onChange={handleFormChange}
                      placeholder="Nhập quận/huyện"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Phường/Xã *</label>
                    <input
                      type="text"
                      name="ward"
                      value={formData.ward}
                      onChange={handleFormChange}
                      placeholder="Nhập phường/xã"
                      required
                    />
                  </div>
                  <div className="form-group form-group--full">
                    <label>Địa chỉ chi tiết *</label>
                    <input
                      type="text"
                      name="address_detail"
                      value={formData.address_detail}
                      onChange={handleFormChange}
                      placeholder="Số nhà, tên đường, toà nhà..."
                      required
                    />
                  </div>
                  <div className="form-group form-group--full">
                    <label>Ghi chú thêm (nếu có)</label>
                    <textarea
                      name="note"
                      value={formData.note}
                      onChange={handleFormChange}
                      placeholder="Ghi chú cho đơn hàng"
                      rows={3}
                    />
                  </div>
                </div>
              </section>

              <section className="form-section">
                <h2>💳 PHƯƠNG THỨC THANH TOÁN</h2>

                <div className="payment-methods">
                  <label className="payment-option">
                    <input
                      type="radio"
                      name="payment_method"
                      value="QR"
                      checked
                      readOnly
                    />
                    <div className="payment-option-content">
                      <span className="payment-name">Thanh toán qua VNPay</span>
                      <span className="payment-desc">QR code, thẻ ngân hàng</span>
                    </div>
                  </label>
                </div>
              </section>

              <button
                type="submit"
                className="btn-checkout-submit"
                disabled={checkingOut}
              >
                {checkingOut ? 'Đang xử lý...' : 'ĐẶT HÀNG'}
              </button>
            </form>

            <aside className="checkout-summary">
              <div className="summary-card">
                <h2>CHI TIẾT ĐƠN HÀNG</h2>

                <div className="summary-items">
                  {cart.items.map((item) => (
                    <div key={item.id} className="summary-item">
                      <div className="item-name">{item.product_name}</div>
                      <div className="item-details">
                        <span>{item.quantity}x {formatPrice(item.unit_price)}</span>
                        <span className="item-total">
                          {formatPrice(item.unit_price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="summary-divider"></div>

                <div className="summary-line">
                  <span>Tạm tính ({cart.items.length} sản phẩm):</span>
                  <span>{formatPrice(totalAmount)}</span>
                </div>

                <div className="summary-line">
                  <span>Phí vận chuyển:</span>
                  <span>Miễn phí</span>
                </div>

                <div className="summary-total">
                  <span>Tổng cộng:</span>
                  <span>{formatPrice(totalAmount)}</span>
                </div>

                <p className="info-text">
                  🔒 Thông tin của bạn được bảo vệ bởi SSL encryption
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};

export default Checkout;
