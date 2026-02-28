import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle2, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { RootState } from '../store/store';
import { removeNotification, Notification } from '../store/slices';

const Toast: React.FC<{ notification: Notification }> = ({ notification }) => {
  const dispatch = useDispatch();
  const duration = notification.duration || 5000;

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(removeNotification(notification.id));
    }, duration);
    return () => clearTimeout(timer);
  }, [notification.id, dispatch, duration]);

  const icons = {
    success: <CheckCircle2 size={18} className="text-success" />,
    error: <AlertCircle size={18} className="text-error" />,
    warning: <AlertTriangle size={18} className="text-warning" />,
    info: <Info size={18} className="text-primary" />
  };

  const borderColors = {
    success: 'border-success/20',
    error: 'border-error/20',
    warning: 'border-warning/20',
    info: 'border-primary/20'
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 50, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.2 } }}
      className={`flex items-center gap-4 p-4 pr-12 rounded-[1.25rem] bg-white border ${borderColors[notification.type]} shadow-[0_20px_40px_-15px_rgba(0,0,0,0.15)] min-w-[320px] max-w-md relative overflow-hidden group pointer-events-auto`}
      role="alert"
    >
      <div className="shrink-0 flex items-center justify-center p-2.5 rounded-xl bg-slate-50 shadow-inner">
        {icons[notification.type]}
      </div>
      
      <div className="flex-1 min-w-0">
        <p className="text-sm font-[700] text-slate-900 leading-tight">
          {notification.message}
        </p>
      </div>
      
      <button 
        onClick={() => dispatch(removeNotification(notification.id))}
        className="absolute top-1/2 -translate-y-1/2 right-3 p-1.5 text-slate-300 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-all"
        aria-label="Dismiss"
      >
        <X size={16} />
      </button>

      {/* Expiry Progress Bar */}
      <motion.div 
        initial={{ width: '100%' }}
        animate={{ width: '0%' }}
        transition={{ duration: duration / 1000, ease: 'linear' }}
        className={`absolute bottom-0 left-0 h-1 ${
          notification.type === 'success' ? 'bg-success' : 
          notification.type === 'error' ? 'bg-error' : 
          notification.type === 'warning' ? 'bg-warning' : 'bg-primary'
        } opacity-40`}
      />
    </motion.div>
  );
};

const NotificationContainer = () => {
  const notifications = useSelector((state: RootState) => state.notifications);

  return createPortal(
    <div className="fixed top-6 right-6 z-[10000] flex flex-col gap-3 pointer-events-none w-full max-w-md items-end">
      <AnimatePresence mode="popLayout">
        {notifications.map((n) => (
          <Toast key={n.id} notification={n} />
        ))}
      </AnimatePresence>
    </div>,
    document.body
  );
};

export default NotificationContainer;