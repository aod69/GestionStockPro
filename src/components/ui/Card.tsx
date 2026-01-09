import React from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  onClick,
  padding = 'md'
}) => {
  const paddingClasses = {
    none: '',
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6'
  };

  const baseClasses = 'bg-white border border-gray-200 rounded-lg';
  const shadowClasses = 'shadow-sm';
  const interactiveClasses = onClick ? 'cursor-pointer' : '';

  return (
    <motion.div
      className={`${baseClasses} ${shadowClasses} ${paddingClasses[padding]} ${interactiveClasses} ${className}`}
      onClick={onClick}
      whileHover={onClick ? {
        scale: 1.01,
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)'
      } : undefined}
      transition={{ duration: 0.15 }}
    >
      {children}
    </motion.div>
  );
};
