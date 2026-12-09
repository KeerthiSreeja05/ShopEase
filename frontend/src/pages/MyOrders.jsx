import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Package, 
  Calendar, 
  Clock, 
  MapPin, 
  Phone, 
  ChevronRight, 
  ArrowLeft, 
  XCircle, 
  AlertTriangle, 
  CheckCircle, 
  X 
} from 'lucide-react';
import { orderAPI } from '../services/api';
import { formatINR } from '../utils/formatCurrency';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [orderToCancel, setOrderToCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });
  const navigate = useNavigate();

  useEffect(() => {
    orderAPI.getMyOrders()
      .then(setOrders)
      .catch((err) => console.error('Orders fetch error:', err))
      .finally(() => setLoading(false));
  }, []);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/dashboard');
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Pending': return 'badge-pending';
      case 'Confirmed': return 'badge-confirmed';
      case 'Shipped': return 'badge-shipped';
      case 'Delivered': return 'badge-delivered';
      case 'Cancelled': return 'badge-cancelled';
      default: return 'badge-pending';
    }
  };

  const isEligibleForCancel = (status) => {
    // Only pending or confirmed orders can be cancelled; shipped or delivered cannot
    return status === 'Pending' || status === 'Confirmed';
  };

  const handleConfirmCancel = async () => {
    if (!orderToCancel) return;
    setCancelling(true);
    setFeedback({ type: '', message: '' });

    try {
      const updatedOrder = await orderAPI.cancelOrder(orderToCancel.id);
      // Update order status in local state
      setOrders((prev) =>
        prev.map((ord) => (ord.id === orderToCancel.id ? { ...ord, status: updatedOrder.status } : ord))
      );
      setFeedback({
        type: 'success',
        message: `Order #${orderToCancel.id} has been successfully cancelled.`
      });
      setOrderToCancel(null);

      // Auto-clear message after 5 seconds
      setTimeout(() => {
        setFeedback({ type: '', message: '' });
      }, 5000);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Failed to cancel order. Please try again.'
      });
      setOrderToCancel(null);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="orders-page-luxury" style={{ padding: '2rem 0 4rem 0' }}>
      <div className="container">
        
        {/* Visible Back Arrow at Top */}
        <div style={{ marginBottom: '1.25rem' }}>
          <button
            type="button"
            onClick={handleBack}
            className="btn-back-arrow"
            aria-label="Go back to previous page"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              background: '#FFFFFF',
              border: '1px solid #E8DED0',
              borderRadius: 'var(--radius-full)',
              padding: '0.5rem 1rem',
              color: '#25221D',
              fontSize: '0.88rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'var(--transition)'
            }}
          >
            <ArrowLeft size={16} />
            <span>Back</span>
          </button>
        </div>

        {/* Feedback Alert Banner */}
        {feedback.message && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '1rem 1.25rem',
              borderRadius: '12px',
              marginBottom: '1.5rem',
              backgroundColor: feedback.type === 'success' ? '#F0FDF4' : '#FEF2F2',
              border: `1px solid ${feedback.type === 'success' ? '#BBF7D0' : '#FECACA'}`,
              color: feedback.type === 'success' ? '#166534' : '#991B1B',
              fontSize: '0.9rem',
              fontWeight: 600,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              {feedback.type === 'success' ? <CheckCircle size={18} /> : <AlertTriangle size={18} />}
              <span>{feedback.message}</span>
            </div>
            <button
              onClick={() => setFeedback({ type: '', message: '' })}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Page Header */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#171613', letterSpacing: '-0.01em', margin: 0 }}>
            My Orders
          </h1>
          <p style={{ color: '#756D62', fontSize: '0.95rem', marginTop: '0.25rem', marginBottom: 0 }}>
            Track past and active purchases made from your account
          </p>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 0', color: '#756D62' }}>
            <div className="luxury-spinner" style={{ margin: '0 auto 1rem auto' }}></div>
            <p>Loading your order history...</p>
          </div>
        ) : orders.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '4rem 1.5rem',
              background: '#ffffff',
              borderRadius: '16px',
              border: '1px solid #E8DED0',
              maxWidth: '480px',
              margin: '0 auto',
              boxShadow: '0 2px 6px rgba(37, 34, 29, 0.03)'
            }}
          >
            <Package size={56} color="#D6A441" style={{ margin: '0 auto 1rem auto' }} />
            <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '0.5rem', color: '#171613' }}>
              No orders found
            </h3>
            <p style={{ color: '#756D62', marginBottom: '1.5rem', fontSize: '0.9rem', lineHeight: 1.5 }}>
              You haven't placed any orders yet. Once you complete checkout, your order will appear here with real-time status tracking.
            </p>
            <Link to="/dashboard" className="btn btn-primary">
              Explore Products
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {orders.map((order) => {
              const eligibleForCancel = isEligibleForCancel(order.status);

              return (
                <div
                  key={order.id}
                  style={{
                    background: '#ffffff',
                    border: '1px solid #E8DED0',
                    borderRadius: '16px',
                    padding: '1.5rem',
                    boxShadow: '0 2px 8px rgba(37, 34, 29, 0.04)',
                  }}
                >
                  {/* Order Header */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingBottom: '1rem',
                      borderBottom: '1px solid #E8DED0',
                      flexWrap: 'wrap',
                      gap: '0.75rem',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '0.78rem', color: '#756D62', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 }}>
                        Order ID
                      </div>
                      <div style={{ fontWeight: 800, fontSize: '1.15rem', color: '#171613' }}>
                        #{order.id}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: '#756D62' }}>
                      <Calendar size={15} color="#D6A441" />
                      <span>
                        {new Date(order.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span className={`badge ${getStatusBadgeClass(order.status)}`} style={{ fontSize: '0.82rem', padding: '0.35rem 0.8rem' }}>
                        {order.status}
                      </span>

                      {/* Cancel Order Button for eligible orders */}
                      {eligibleForCancel && (
                        <button
                          type="button"
                          onClick={() => setOrderToCancel(order)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            padding: '0.35rem 0.75rem',
                            background: '#FFFFFF',
                            border: '1px solid #FECACA',
                            borderRadius: 'var(--radius-full)',
                            color: '#DC2626',
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            transition: 'all 0.2s ease'
                          }}
                          title="Cancel this order"
                        >
                          <XCircle size={13} />
                          <span>Cancel Order</span>
                        </button>
                      )}
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.78rem', color: '#756D62', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 }}>
                        Total Amount
                      </div>
                      <div style={{ fontWeight: 800, fontSize: '1.25rem', color: '#D6A441' }}>
                        {formatINR(order.total_amount)}
                      </div>
                    </div>
                  </div>

                  {/* Order Items List */}
                  <div style={{ padding: '1.25rem 0' }}>
                    <h4 style={{ fontSize: '0.82rem', fontWeight: 700, color: '#756D62', textTransform: 'uppercase', marginBottom: '0.75rem', letterSpacing: '0.05em' }}>
                      Ordered Items ({order.items?.length || 0})
                    </h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                      {order.items?.map((item) => (
                        <div
                          key={item.id}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            fontSize: '0.9rem',
                            padding: '0.65rem 0.9rem',
                            background: '#FAF6EF',
                            borderRadius: '10px',
                            border: '1px solid #E8DED0',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <span style={{ fontWeight: 800, color: '#D6A441' }}>{item.quantity}x</span>
                            <span style={{ fontWeight: 700, color: '#25221D' }}>{item.product_name}</span>
                          </div>
                          <span style={{ fontWeight: 700, color: '#25221D' }}>
                            {formatINR(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Delivery Details Footer */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      borderTop: '1px solid #E8DED0',
                      paddingTop: '0.85rem',
                      fontSize: '0.84rem',
                      color: '#756D62',
                      flexWrap: 'wrap',
                      gap: '0.75rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <MapPin size={14} color="#D6A441" />
                      <span><strong>Deliver to:</strong> {order.customer_name} — {order.delivery_address}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Phone size={14} color="#D6A441" />
                      <span>{order.phone_number}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Confirmation Modal for Order Cancellation */}
        {orderToCancel && (
          <div className="modal-overlay" style={{ zIndex: 1000 }}>
            <div className="modal-content-luxury" style={{ maxWidth: '480px', padding: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', color: '#DC2626' }}>
                <AlertTriangle size={24} />
                <h3 style={{ fontSize: '1.3rem', fontWeight: 800, margin: 0, color: '#171613' }}>
                  Cancel Order #{orderToCancel.id}?
                </h3>
              </div>

              <p style={{ color: '#756D62', fontSize: '0.92rem', lineHeight: 1.5, marginBottom: '1.25rem' }}>
                Are you sure you want to cancel this order? This action cannot be undone. Product quantities will be returned to inventory and the status will be set to Cancelled.
              </p>

              <div style={{ background: '#FAF6EF', border: '1px solid #E8DED0', borderRadius: '10px', padding: '1rem', marginBottom: '1.5rem', fontSize: '0.88rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                  <span style={{ color: '#756D62' }}>Order Amount:</span>
                  <strong style={{ color: '#D6A441' }}>{formatINR(orderToCancel.total_amount)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#756D62' }}>Items Count:</span>
                  <strong style={{ color: '#25221D' }}>{orderToCancel.items?.length || 0} product(s)</strong>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setOrderToCancel(null)}
                  disabled={cancelling}
                  style={{
                    padding: '0.65rem 1.25rem',
                    background: '#FFFFFF',
                    border: '1px solid #E8DED0',
                    borderRadius: '10px',
                    fontWeight: 700,
                    color: '#756D62',
                    cursor: 'pointer'
                  }}
                >
                  No, Keep Order
                </button>

                <button
                  type="button"
                  onClick={handleConfirmCancel}
                  disabled={cancelling}
                  style={{
                    padding: '0.65rem 1.4rem',
                    background: '#DC2626',
                    border: 'none',
                    borderRadius: '10px',
                    fontWeight: 700,
                    color: '#FFFFFF',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    boxShadow: '0 4px 10px rgba(220, 38, 38, 0.25)'
                  }}
                >
                  {cancelling ? 'Cancelling...' : 'Yes, Cancel Order'}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default MyOrders;
