import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getOrderById, getAddressById, getMyAddresses } from '../services/orderService';
import './OrderDetail.css';

const OrderDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [shippingAddressText, setShippingAddressText] = useState('');

  const formatShippingAddress = (addressObj) => {
    if (!addressObj) return '';
    const name = addressObj.name ? String(addressObj.name).trim() : '';
    const phone = addressObj.phone ? String(addressObj.phone).trim() : '';
    const address = addressObj.address ? String(addressObj.address).trim() : '';

    const prefix = [name, phone].filter(Boolean).join(' • ');
    return [prefix, address].filter(Boolean).join(' — ');
  };

  const fetchOrder = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getOrderById(id);
      setOrder(data || null);

      const serverAddressText = formatShippingAddress(data?.shipping_address);
      if (serverAddressText) {
        setShippingAddressText(serverAddressText);
        return;
      }

      const addressId = Number(data?.shipping_address_id);
      if (Number.isInteger(addressId) && addressId > 0) {
        let addressObj = await getAddressById(addressId);

        if (!addressObj) {
          const myAddresses = await getMyAddresses();
          addressObj = myAddresses.find((item) => Number(item?.id) === addressId) || null;
        }

        setShippingAddressText(formatShippingAddress(addressObj));
      } else {
        setShippingAddressText('');
      }
    } catch (err) {
      setError(err.message || 'Không thể tải chi tiết đơn hàng');
      setOrder(null);
      setShippingAddressText('');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      minimumFractionDigits: 0,
    }).format(Number(price || 0));
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString('vi-VN');
  };

  if (loading) {
    return (
      <div className="order-detail-page">
        <div className="loading-spinner"></div>
        <p>Đang tải chi tiết đơn hàng...</p>
      </div>
    );
  }

  return (
    <div className="order-detail-page">
      <header className="order-detail-header">
        <button className="btn-back" onClick={() => navigate('/orders')}>
          <ArrowLeft size={18} />
          Quay lại
        </button>
        <h1>CHI TIẾT ĐƠN HÀNG #{order?.id || id}</h1>
      </header>

      {error && <div className="error-banner">{error}</div>}

      {!error && order && (
        <div className="order-detail-container">
          <section className="detail-card">
            <h2>Thông tin đơn</h2>
            <div className="detail-grid">
              <div><span>Mã đơn:</span><strong>#{order.id}</strong></div>
              <div><span>Trạng thái:</span><strong>{String(order.status || '').toUpperCase()}</strong></div>
              <div><span>Ngày tạo:</span><strong>{formatDate(order.created_at)}</strong></div>
              <div><span>Tổng tiền:</span><strong>{formatPrice(order.final_amount)}</strong></div>
              <div><span>Địa chỉ giao:</span><strong>{shippingAddressText || `Địa chỉ #${order.shipping_address_id}`}</strong></div>
            </div>
          </section>

          <section className="detail-card">
            <h2>Sản phẩm</h2>
            <div className="items-list">
              {(order.items || []).length === 0 ? (
                <p>Không có sản phẩm trong đơn.</p>
              ) : (
                order.items.map((item) => (
                  <div className="item-row" key={item.id}>
                    <div className="item-main">
                      <div className="item-name">{item.product_name || `Sản phẩm #${item.product_id}`}</div>
                      <div className="item-meta">Mã SP: {item.product_id} • SL: {item.quantity}</div>
                    </div>
                    <div className="item-price">{formatPrice(item.total_price || item.unit_price * item.quantity)}</div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

export default OrderDetail;
