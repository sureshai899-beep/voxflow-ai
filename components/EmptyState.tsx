
import React from 'react';
import { Button } from './ui';
import { Code } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  icon?: React.ReactNode;
}

const EmptyState = ({ title, description, actionLabel, onAction, secondaryActionLabel, onSecondaryAction, icon }: EmptyStateProps) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center h-full bg-[#f8fafc]/5 rounded-xl border border-dashed border-gray-800">
      <div className="size-20 bg-green-500/10 rounded-full flex items-center justify-center mb-6">
         <div className="text-green-500">
            {icon || <Code size={32} />}
         </div>
      </div>
      <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
      <p className="text-textMuted max-w-md mb-8">{description}</p>
      <div className="flex flex-col gap-4 items-center">
        {actionLabel && onAction && (
          <Button onClick={onAction} className="bg-green-500 hover:bg-green-600 text-white border-none shadow-lg shadow-green-500/20">{actionLabel}</Button>
        )}
        {secondaryActionLabel && (
          <button onClick={onSecondaryAction} className="text-green-500 hover:text-green-400 text-sm hover:underline underline-offset-4">
            {secondaryActionLabel}
          </button>
        )}
      </div>
    </div>
  );
};

export default EmptyState;
