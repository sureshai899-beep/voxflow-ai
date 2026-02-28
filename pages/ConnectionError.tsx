
import React from 'react';
import { Button } from '../components/ui';
import { CloudOff } from 'lucide-react';

const ConnectionError = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="size-20 bg-[#1e293b] rounded-full flex items-center justify-center mb-6">
        <CloudOff className="text-gray-400 size-10" />
      </div>
      <h1 className="text-2xl font-bold text-white mb-2">Connection Lost</h1>
      <p className="text-textMuted mb-8 text-center max-w-xs">Please check your network connection and try again.</p>
      <Button className="bg-primary hover:bg-primaryHover px-8" onClick={() => window.location.reload()}>Try Again</Button>
    </div>
  );
};

export default ConnectionError;
