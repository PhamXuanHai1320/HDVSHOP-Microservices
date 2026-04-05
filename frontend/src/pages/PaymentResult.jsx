import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { getOrderById } from '../services/orderService';
import { clearCart } from '../services/cartService';
import './PaymentResult.css';

/**
 * PaymentResult - Trang xử lý kết quả thanh toán
 * VNPay redirect về trang này sau khi user thanh toán xong
 */
const PaymentResult = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('Đang xử lý thanh toán...');
  const [details, setDetails] = useState(null);

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    const parseOrderId = (rawValue) => {
      if (rawValue === null || rawValue === undefined) return null;

      try {
        const parsed = JSON.parse(rawValue);
        const id = Number(parsed);
        return Number.isInteger(id) && id > 0 ? id : null;
      } catch (e) {
        const id = Number(rawValue);
        return Number.isInteger(id) && id > 0 ? id : null;
      }
    };

    const handlePaymentResult = async () => {
      try {
        const queryPaymentStatus = String(searchParams.get('payment_status') || '').toUpperCase();
        const queryOrderId = parseOrderId(searchParams.get('order_id'));
        const pendingOrderId = parseOrderId(localStorage.getItem('pending_order_id'));
        const orderId = queryOrderId || pendingOrderId;

        if (!orderId) {
          setStatus('error');
          setMessage('Lỗi: Không tìm thấy thông tin đơn hàng');
          return;
        }

        // VNPay trả về thất bại/hủy thì không cần chờ order sync.
        if (queryPaymentStatus === 'FAILED' || queryPaymentStatus === 'CANCELLED') {
          setStatus(queryPaymentStatus === 'CANCELLED' ? 'cancelled' : 'failed');
          setMessage(queryPaymentStatus === 'CANCELLED' ? '⚠️ Bạn đã hủy thanh toán.' : '❌ Thanh toán thất bại. Vui lòng thử lại.');
          setDetails({ order_id: orderId });
          localStorage.removeItem('pending_order_id');
          localStorage.removeItem('pending_payment_method');
          setTimeout(() => navigate('/cart'), 3000);
          return;
        }

        // Check order status từ backend
        const order = await getOrderById(orderId);
        const orderStatus = String(order?.status || '').toUpperCase();
        const paidStatuses = new Set(['PAID', 'CONFIRMED', 'COMPLETED']);
        const failedStatuses = new Set(['FAILED', 'CANCELLED']);
        
        // Nếu thanh toán thành công
        if (paidStatuses.has(orderStatus) || queryPaymentStatus === 'PAID' || queryPaymentStatus === 'COMPLETED') {
          setStatus('success');
          setMessage('✅ Thanh toán thành công!');
          setDetails({
            order_id: order.id,
            amount: order.final_amount
          });

          // Clear cart sau thanh toán thành công
          try {
            await clearCart(user.id);
          } catch (err) {
            console.error('Clear cart failed:', err);
          }

          // Clear localStorage
          localStorage.removeItem('pending_order_id');
          localStorage.removeItem('pending_payment_method');

          // Redirect về home sau 3 giây
          setTimeout(() => {
            navigate('/');
          }, 3000);
        } else if (failedStatuses.has(orderStatus)) {
          setStatus('failed');
          setMessage('❌ Thanh toán thất bại. Vui lòng thử lại.');
          setDetails({ order_id: order.id });
          localStorage.removeItem('pending_order_id');
          localStorage.removeItem('pending_payment_method');
          setTimeout(() => navigate('/cart'), 3000);
        } else {
          // Still pending on backend, return to orders page so user can retry/pay later.
          setStatus('pending');
          setMessage('⏳ Thanh toán đang được xử lý. Vui lòng chờ...');
          setDetails({ order_id: order.id });
          setTimeout(() => navigate('/orders'), 5000);
        }
      } catch (err) {
        console.error('Payment result error:', err);
        setStatus('error');
        setMessage(`Lỗi: ${err.message}`);
      }
    };

    handlePaymentResult();
  }, [navigate, searchParams, user.id]);

  return (
    <div className="payment-result-page">
      <div className="result-container">
        <div className={`result-box result-${status}`}>
          {status === 'loading' && (
            <>
              <div className="result-icon loading">⏳</div>
              <h1>{message}</h1>
              <p>Vui lòng không tắt trang này...</p>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="result-icon success">✅</div>
              <h1>{message}</h1>
              <p>Cảm ơn bạn đã thanh toán!</p>
              {details && (
                <div className="result-details">
                  <p><strong>Đơn hàng:</strong> #{details.order_id}</p>
                  <p><strong>Số tiền:</strong> {new Intl.NumberFormat('vi-VN', {
                    style: 'currency',
                    currency: 'VND'
                  }).format(details.amount)}</p>
                </div>
              )}
              <p className="result-redirect">Đang quay lại trang chủ...</p>
            </>
          )}

          {status === 'failed' && (
            <>
              <div className="result-icon error">❌</div>
              <h1>{message}</h1>
              {details && (
                <p><strong>Đơn hàng:</strong> #{details.order_id}</p>
              )}
              <p className="result-redirect">Đang quay lại giỏ hàng...</p>
            </>
          )}

          {status === 'cancelled' && (
            <>
              <div className="result-icon cancelled">⚠️</div>
              <h1>{message}</h1>
              <p>Bạn đã hủy thanh toán.</p>
              <p className="result-redirect">Đang quay lại giỏ hàng...</p>
            </>
          )}

          {status === 'pending' && (
            <>
              <div className="result-icon loading">⏳</div>
              <h1>{message}</h1>
              {details && (
                <p><strong>Đơn hàng:</strong> #{details.order_id}</p>
              )}
              <p className="result-redirect">Đang chuyển hướng...</p>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="result-icon error">❌</div>
              <h1>{message}</h1>
              <button 
                className="btn-primary"
                onClick={() => navigate('/cart')}
              >
                Quay lại giỏ hàng
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentResult;
