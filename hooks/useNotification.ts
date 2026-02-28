import { useDispatch } from 'react-redux';
import { addNotification } from '../store/slices';

/**
 * useNotification Hook
 * Provides a simplified interface for triggering global toasts.
 */
export const useNotification = () => {
  const dispatch = useDispatch();

  const notify = (message: string, type: 'success' | 'error' | 'info' | 'warning' = 'info', duration = 5000) => {
    dispatch(addNotification({ message, type, duration }));
  };

  return {
    success: (msg: string, dur?: number) => notify(msg, 'success', dur),
    error: (msg: string, dur?: number) => notify(msg, 'error', dur),
    info: (msg: string, dur?: number) => notify(msg, 'info', dur),
    warn: (msg: string, dur?: number) => notify(msg, 'warning', dur),
  };
};

export default useNotification;