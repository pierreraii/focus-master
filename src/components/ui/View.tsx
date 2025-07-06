import React from 'react';
import { View as RNView, ViewProps as RNViewProps } from 'react-native';
import { clsx } from 'clsx';
import { COLOR_USAGE } from '@/theme/colors';

export interface ViewProps extends Omit<RNViewProps, 'style'> {
  variant?: 'default' | 'card' | 'muted' | 'dark';
  className?: string;
  style?: RNViewProps['style'];
}

export function View({ 
  variant = 'default', 
  children, 
  className,
  style,
  ...props 
}: ViewProps) {
  
  const getBackgroundStyle = () => {
    switch (variant) {
      case 'card':
        return {
          backgroundColor: COLOR_USAGE.background.card,
          borderRadius: 12,
          padding: 16,
          shadowColor: COLOR_USAGE.text.primary,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 2,
        };
      case 'muted':
        return {
          backgroundColor: COLOR_USAGE.background.muted,
        };
      case 'dark':
        return {
          backgroundColor: COLOR_USAGE.background.dark,
        };
      default:
        return {
          backgroundColor: COLOR_USAGE.background.primary,
        };
    }
  };

  const combinedStyle = [
    getBackgroundStyle(),
    style,
  ];

  return (
    <RNView 
      style={combinedStyle}
      className={className}
      {...props}
    >
      {children}
    </RNView>
  );
}

// Convenience components for common view variants
export function Card(props: Omit<ViewProps, 'variant'>) {
  return <View variant="card" {...props} />;
}

export function MutedView(props: Omit<ViewProps, 'variant'>) {
  return <View variant="muted" {...props} />;
}

export function DarkView(props: Omit<ViewProps, 'variant'>) {
  return <View variant="dark" {...props} />;
}
