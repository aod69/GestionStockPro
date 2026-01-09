import React from 'react';
import { LucideIcon } from 'lucide-react';

interface IconContainerProps {
  variant?: 'blue' | 'green' | 'violet' | 'orange';
  icon: LucideIcon;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const IconContainer: React.FC<IconContainerProps> = ({
  variant = 'blue',
  icon: Icon,
  size = 'md',
  className = ''
}) => {
  const sizeClasses = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-10 h-10'
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-4.5 h-4.5',
    lg: 'w-5 h-5'
  };

  const baseClasses = 'rounded-lg flex items-center justify-center flex-shrink-0';

  const variantClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    violet: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600',
  };

  return (
    <div className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}>
      <Icon className={iconSizes[size]} strokeWidth={2} />
    </div>
  );
};
