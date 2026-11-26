import React from 'react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useCart } from '../context/CartContext';

const Toast = () => {
  const { notification } = useCart();

  if (!notification) return null;

  const { message, type = 'success' } = notification;

  return (
    <div className="toast-container">
      <div className={`toast toast-${type}`}>
        {type === 'success' && <CheckCircle2 size={18} />}
        {type === 'error' && <AlertCircle size={18} />}
        {type === 'info' && <Info size={18} />}
        <span>{message}</span>
      </div>
    </div>
  );
};

export default Toast;
