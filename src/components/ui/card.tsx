import React from 'react';
import { View } from 'react-native';
import { clsx } from 'clsx';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className }: CardProps) {
  return (
    <View
      className={clsx(
        'bg-white rounded-xl shadow-sm border border-gray-100 p-4',
        className
      )}
    >
      {children}
    </View>
  );
}
