import React, { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { Provider, useDispatch } from 'react-redux';
import { store } from './store/store';
import ErrorBoundary from './components/ErrorBoundary';
import { setupRealtimeListeners } from './store/slices';
import { log } from './utils/logger';

const RootApp = () => {
  const dispatch = useDispatch();
  
  useEffect(() => {
    log.info("App: Establishing Neural Substrate");
    const cleanup = setupRealtimeListeners(dispatch);
    return () => {
      if (cleanup) cleanup();
    };
  }, [dispatch]);

  return <App />;
};

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = createRoot(rootElement);
root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <Provider store={store}>
        <RootApp />
      </Provider>
    </ErrorBoundary>
  </React.StrictMode>
);