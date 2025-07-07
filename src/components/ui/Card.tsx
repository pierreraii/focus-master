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
        'bg-white rounded-xl shadow-[0_2px_4px_0_rgba(0,0,0,.05)] border border-gray-100 p-4',
        className
      )}
    >
      {children}
    </View>
  );
}
