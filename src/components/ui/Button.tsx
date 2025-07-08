import React from 'react';
import { Pressable, View } from 'react-native';
import { clsx } from 'clsx';
import { Text } from './Text';
import { COLORS } from '@/theme/colors';

interface ButtonProps {
  title?: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  icon?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
  
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  icon,
  className,
  children,
}: ButtonProps) {
  const baseClasses = 'rounded-lg flex-row items-center justify-center';

  const getVariantStyles = (variant: 'primary' | 'secondary' | 'danger') => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: COLORS.usage.action.primary,
          borderColor: COLORS.usage.action.primary,
          borderWidth: 1,
        };
      case 'secondary':
        return {
          backgroundColor: COLORS.usage.background.primary,
          borderColor: COLORS.usage.border.light,
          borderWidth: 1,
        };
      case 'danger':
        return {
          backgroundColor: COLORS.error,
          borderColor: COLORS.error,
          borderWidth: 1,
        };
      default:
        return {
          backgroundColor: COLORS.usage.action.primary,
          borderColor: COLORS.usage.action.primary,
          borderWidth: 1,
        };
    }
  };

  const sizeClasses = {
    sm: 'px-3 py-2',
    md: 'px-4 py-3',
    lg: 'px-6 py-4',
  };

  const getTextColor = (variant: 'primary' | 'secondary' | 'danger') => {
    switch (variant) {
      case 'primary':
        return 'onDark';
      case 'secondary':
        return 'primary';
      case 'danger':
        return 'onDark';
      default:
        return 'primary';
    }
  };

  const textSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        getVariantStyles(variant),
        disabled && { opacity: 0.5 },
      ]}
      className={clsx(
        baseClasses,
        sizeClasses[size],
        className
      )}
    >
      <View className="flex-row items-center">
        {!!icon && <View className="mr-2">{icon}</View>}
        {children ? (
          children
        ) : (
          <Text
            variant="body"
            color={getTextColor(variant)}
            className={clsx('font-semibold', textSizeClasses[size])}
          >
            {title}
          </Text>
        )}
      </View>
    </Pressable>
  );
}
