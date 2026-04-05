import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { getOrders, cancelOrder, retryPaymentByOrder, getAddressById, getMyAddresses } from '../services/orderService';
import './OrderList.css';

const OrderList = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actingOrderId, setActingOrderId] = useState(null);
  const [shippingAddressMap, setShippingAddressMap] = useState({});

  const formatShippingAddress = (addressObj) => {
    if (!addressObj) return '';
    const name = addressObj.name ? String(addressObj.name).trim() : '';
    const phone = addressObj.phone ? String(addressObj.phone).trim() : '';
    const address = addressObj.address ? String(addressObj.address).trim() : '';

    const prefix = [name, phone].filter(Boolean).join(' • ');
    return [prefix, address].filter(Boolean).join(' — ');
  };

  /**
   * Lấy danh sách đơn hàng
   */
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getOrders();
      const filteredOrders = (Array.isArray(data) ? data : []).filter((order) => {
        const status = String(order?.status || '').toUpperCase();
        return status === 'PENDING' || status === 'PAID';
      });
      setOrders(filteredOrders);

      const uniqueAddressIds = [...new Set(
        filteredOrders
          .map((order) => Number(order?.shipping_address_id))
          .filter((id) => Number.isInteger(id) && id > 0)
      )];

      if (uniqueAddressIds.length > 0) {
        const myAddresses = await getMyAddresses();
        const addressByIdFromList = new Map(
          myAddresses.map((addressObj) => [Number(addressObj?.id), formatShippingAddress(addressObj)])
        );

        const addressEntries = await Promise.all(
          uniqueAddressIds.map(async (addressId) => {
            const fromList = addressByIdFromList.get(addressId);
            if (fromList) {
              return [addressId, fromList];
            }

            const addressObj = await getAddressById(addressId);
            return [addressId, formatShippingAddress(addressObj)];
          })
        );

        setShippingAddressMap(Object.fromEntries(addressEntries.filter(([, value]) => Boolean(value))));
      } else {
        setShippingAddressMap({});
      }
    } catch (err) {
      setError(err.message);
      setOrders([]);
      setShippingAddressMap({});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleRetryPayment = async (orderId) => {
    try {
      setActingOrderId(orderId);
      setError(null);

      const payment = await retryPaymentByOrder(orderId);
      const paymentLink = payment?.payment_link || payment?.payment_url || payment?.qr_content;

      if (!paymentLink) {
        throw new Error('Không nhận được link thanh toán');
      }

      localStorage.setItem('pending_order_id', JSON.stringify(orderId));
      localStorage.setItem('pending_payment_method', 'QR');
      window.location.href = paymentLink;
    } catch (err) {
      setError(err.message || 'Không thể tạo link thanh toán');
    } finally {
      setActingOrderId(null);
    }
  };

  const handleCancelOrder = async (orderId) => {
    const confirmCancel = window.confirm(`Bạn có chắc muốn hủy đơn #${orderId}?`);
    if (!confirmCancel) return;

    try {
      setActingOrderId(orderId);
      setError(null);
      await cancelOrder(orderId);
      await fetchOrders();
    } catch (err) {
      setError(err.message || 'Không thể hủy đơn');
    } finally {
      setActingOrderId(null);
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
   * Lấy status badge color
   */
  const getStatusBadgeClass = (status) => {
    switch (status?.toUpperCase()) {
      case 'PENDING':
        return 'status-pending';
      case 'PAID':
        return 'status-delivered';
      default:
        return 'status-unknown';
    }
  };

  /**
   * Format ngày
   */
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="order-list-page">
        <div className="loading-spinner"></div>
        <p>Đang tải danh sách đơn hàng...</p>
      </div>
    );
  }

  return (
    <div className="order-list-page">
      <header className="order-list-header">
        <button className="btn-back" onClick={() => navigate('/')}>
          <ArrowLeft size={18} />
          Quay lại
        </button>
        <h1>📦 ĐƠN HÀNG CỦA TÔI</h1>
      </header>

      {error && <div className="error-banner">{error}</div>}

      <div className="order-list-container">
        {orders.length === 0 ? (
          <div className="empty-orders">
            <p>Bạn chưa có đơn hàng nào</p>
            <button className="btn-primary" onClick={() => navigate('/')}>
              Bắt đầu mua sắm
            </button>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <div key={order.id} className="order-card">
                <div className="order-card-header">
                  <div className="order-id">
                    <span className="label">Đơn #</span>
                    <span className="value">{order.id}</span>
                  </div>
                  <div className={`order-status ${getStatusBadgeClass(order.status)}`}>
                    {order.status?.toUpperCase() || 'UNKNOWN'}
                  </div>
                </div>

                <div className="order-card-body">
                  <div className="order-info">
                    <div className="info-item">
                      <span className="label">Ngày đặt:</span>
                      <span className="value">
                        {formatDate(order.created_at)}
                      </span>
                    </div>
                    <div className="info-item">
                      <span className="label">Địa chỉ giao:</span>
                      <span className="value">
                        {formatShippingAddress(order.shipping_address) || shippingAddressMap[order.shipping_address_id] || `Địa chỉ #${order.shipping_address_id}`}
                      </span>
                    </div>
                  </div>

                  <div className="order-total">
                    <span className="label">Tổng tiền:</span>
                    <span className="price">
                      {formatPrice(order.final_amount)}
                    </span>
                  </div>
                </div>

                <div className="order-card-footer">
                  <button className="btn-detail" type="button" onClick={() => navigate(`/orders/${order.id}`)}>
                    Xem chi tiết
                    <ChevronRight size={16} />
                  </button>

                  {String(order.status || '').toUpperCase() === 'PENDING' && (
                    <>
                      <button
                        type="button"
                        className="btn-action btn-pay"
                        onClick={() => handleRetryPayment(order.id)}
                        disabled={actingOrderId === order.id}
                      >
                        {actingOrderId === order.id ? 'Đang xử lý...' : 'Thanh toán'}
                      </button>

                      <button
                        type="button"
                        className="btn-action btn-cancel"
                        onClick={() => handleCancelOrder(order.id)}
                        disabled={actingOrderId === order.id}
                      >
                        Hủy đơn
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderList;
