import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { isSupabaseConfigured, supabaseGetOrderById } from '../services/supabase';

export default function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        if (isSupabaseConfigured()) {
          const data = await supabaseGetOrderById(id);
          if (data) {
            setOrder(data);
            return;
          }
        }
        // Local orders fallback
        const cleanId = String(id).replace(/^#/, '').trim().toLowerCase();
        const localOrders = JSON.parse(localStorage.getItem('bro_orders') || '[]');
        const found = localOrders.find(
          (o) =>
            String(o.order_number || '').toLowerCase() === cleanId ||
            String(o._id || '').toLowerCase() === cleanId
        );
        if (found) setOrder(found);
      } catch (err) {
        toast.error(err.message || 'Failed to fetch order details');
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#D4AF37]"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-md mx-auto my-24 px-4 text-center">
        <h2 className="text-2xl font-bold text-[#2F1D15] mb-4 font-['Syne']">Order not found</h2>
        <Link to="/products" className="gold-gradient-btn py-2.5 px-6 rounded-full inline-block text-xs uppercase tracking-wider">
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col gap-8">
      <div>
        <span className="text-sm text-[#7A6451]">Thank you for your order!</span>
        <h1 className="text-3xl font-extrabold text-[#2F1D15] mt-1 font-['Syne']">Order #{order.orderNumber || order._id}</h1>
        <p className="text-xs text-[#7A6451] mt-1">Placed on {new Date(order.createdAt).toLocaleString()}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#FDFBF7] border border-[#E5D9CB] rounded-2xl p-6 flex flex-col gap-2 shadow-sm">
          <span className="text-xs uppercase text-[#7A6451] font-bold">Status</span>
          <span className="text-lg font-bold text-[#B88E28] capitalize">{order.status}</span>
        </div>

        <div className="bg-[#FDFBF7] border border-[#E5D9CB] rounded-2xl p-6 flex flex-col gap-2 shadow-sm">
          <span className="text-xs uppercase text-[#7A6451] font-bold">Payment Method</span>
          <span className="text-lg font-bold text-[#2F1D15]">{order.paymentMethod}</span>
        </div>

        <div className="bg-[#FDFBF7] border border-[#E5D9CB] rounded-2xl p-6 flex flex-col gap-2 shadow-sm">
          <span className="text-xs uppercase text-[#7A6451] font-bold">Order Total</span>
          <span className="text-lg font-black text-[#2F1D15]">₹{order.totalPrice}</span>
        </div>
      </div>

      {order.status !== 'cancelled' ? (
        <div className="bg-[#FDFBF7] border border-[#E5D9CB] rounded-2xl p-8 flex flex-col gap-6 shadow-sm">
          <h2 className="text-xl font-bold text-[#2F1D15] mb-2 font-['Syne']">Order Tracking</h2>
          
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative select-none">
            <div className="flex flex-col items-center text-center">
              <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm bg-[#D4AF37] text-[#23170F] shadow">
                1
              </div>
              <span className="text-sm font-semibold text-[#2F1D15] mt-2">Ordered</span>
              <span className="text-[10px] text-[#7A6451] mt-0.5">We have received your order</span>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                ['confirmed', 'processing', 'shipped', 'delivered'].includes(order.status)
                  ? 'bg-[#D4AF37] text-[#23170F] shadow' 
                  : 'bg-[#F5EDE3] text-[#7A6451] border border-[#E5D9CB]'
              }`}>
                2
              </div>
              <span className="text-sm font-semibold text-[#2F1D15] mt-2">Processing</span>
              <span className="text-[10px] text-[#7A6451] mt-0.5">Preparing your streetwear drops</span>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                ['shipped', 'delivered'].includes(order.status)
                  ? 'bg-[#D4AF37] text-[#23170F] shadow' 
                  : 'bg-[#F5EDE3] text-[#7A6451] border border-[#E5D9CB]'
              }`}>
                3
              </div>
              <span className="text-sm font-semibold text-[#2F1D15] mt-2">Shipped</span>
              <span className="text-[10px] text-[#7A6451] mt-0.5">In transit via courier partners</span>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                order.status === 'delivered'
                  ? 'bg-emerald-600 text-white shadow' 
                  : 'bg-[#F5EDE3] text-[#7A6451] border border-[#E5D9CB]'
              }`}>
                4
              </div>
              <span className="text-sm font-semibold text-[#2F1D15] mt-2">Delivered</span>
              <span className="text-[10px] text-[#7A6451] mt-0.5">Package arrived safely</span>
            </div>
          </div>

          {order.trackingId && (
            <div className="mt-6 p-4 bg-[#F5EDE3] border border-[#E5D9CB] rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <span className="text-xs uppercase text-[#7A6451] font-bold block">Courier Service</span>
                <span className="text-sm font-semibold text-[#2F1D15] block">{order.courierService}</span>
                <span className="text-[10px] text-[#7A6451] mt-0.5 block">Your package has been dispatched.</span>
              </div>
              <div className="flex-1 max-w-xs">
                <span className="text-xs uppercase text-[#7A6451] font-bold block">Tracking ID</span>
                <code className="text-sm font-mono font-bold text-[#B88E28] block">{order.trackingId}</code>
              </div>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(order.trackingId);
                  toast.success('Tracking ID copied to clipboard!');
                }}
                className="gold-gradient-btn text-xs font-bold py-2 px-4 rounded-lg cursor-pointer"
              >
                Copy Tracking ID
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-6 flex flex-col gap-1">
          <h2 className="text-lg font-bold">Order Cancelled</h2>
          <p className="text-sm">This order was cancelled. Reason: {order.cancelReason || 'Not provided'}</p>
        </div>
      )}

      <div className="bg-[#FDFBF7] border border-[#E5D9CB] rounded-2xl p-6 flex flex-col gap-4 shadow-sm">
        <h2 className="text-lg font-bold text-[#2F1D15] font-['Syne']">Shipping Address</h2>
        <div className="text-sm text-[#554435] flex flex-col gap-1">
          <p className="font-bold text-[#2F1D15]">{order.shippingAddress?.name}</p>
          <p>{order.shippingAddress?.address}</p>
          <p>{order.shippingAddress?.city}</p>
          <p className="mt-2 text-xs text-[#7A6451]">Phone: {order.shippingAddress?.phone}</p>
        </div>
      </div>

      <div className="bg-[#FDFBF7] border border-[#E5D9CB] rounded-2xl p-6 flex flex-col gap-4 shadow-sm">
        <h2 className="text-lg font-bold text-[#2F1D15] font-['Syne']">Order Items</h2>
        <div className="flex flex-col gap-4">
          {order.orderItems?.map((item, idx) => (
            <div key={item._id || idx} className="flex items-center gap-4 border-b border-[#E5D9CB] pb-4 last:border-0 last:pb-0">
              <img src={item.image || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=500&auto=format&fit=crop&q=60'} alt={item.name} className="w-16 h-20 object-cover rounded-lg bg-[#F5EDE3] border border-[#E5D9CB]" />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-[#2F1D15] truncate">{item.name}</p>
                <span className="text-xs text-[#7A6451]">
                  Size: <span className="text-[#2F1D15] font-semibold">{item.size || 'N/A'}</span> | Color:{' '}
                  <span className="text-[#2F1D15] font-semibold">{item.color || 'N/A'}</span>
                </span>
              </div>
              <div className="text-right">
                <span className="text-sm font-black text-[#2F1D15] block">₹{item.price * item.quantity}</span>
                <span className="text-xs text-[#7A6451] block">
                  ₹{item.price} x {item.quantity}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
