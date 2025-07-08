import React from 'react';
import { View } from 'react-native';
import { clsx } from 'clsx';
import { COLORS } from '@/theme/colors';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className }: CardProps) {
  return (
    <View
      style={{
        backgroundColor: COLORS.usage.background.card,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.usage.border.light,
        padding: 16,
        shadowColor: COLORS.usage.text.primary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
      }}
      className={className}
    >
      {children}
    </View>
  );
}
