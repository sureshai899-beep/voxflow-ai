import { useState } from 'react';
import { aiService } from '../services/ai';
import { log } from '../utils/logger';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../store/store';
import { incrementUsageThunk, addNotification } from '../store/slices';

export const useSmartVision = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const analyze = async (preview: string, file: File) => {
    log.info("Hook: Initializing Analysis Request");
    setAnalyzing(true);
    setError(null);

    try {
      // 1. Enforce Quota Protocol via centralized thunk
      await dispatch(incrementUsageThunk()).unwrap();

      // 2. Transmit to Inference Node if quota verified
      const base64 = preview.split(',')[1];
      const data = await aiService.analyzeHardware(base64, file.type);
      setResult(data);
      return data;
    } catch (err: any) {
      const isQuota = err.message?.includes("capacity exhausted") || err.message?.includes("quota") || err.code === 'AI_QUOTA_EXCEEDED';
      log.error("Hook: Analysis Pipeline Error", { error: err.message, isQuota });
      
      const errorMessage = isQuota 
        ? "Neural quota reached. Access to Vision Core is restricted. Please upgrade your plan." 
        : (err.message || "Vision substrate disruption.");
        
      setError(errorMessage);
      
      if (isQuota) {
        dispatch(addNotification({ 
          message: 'Billing Alert: Quota threshold reached.', 
          type: 'error',
          duration: 10000 
        }));
      }
      
      throw err;
    } finally {
      setAnalyzing(false);
    }
  };

  const reset = () => {
    setResult(null);
    setError(null);
  };

  return { analyze, analyzing, result, error, reset };
};