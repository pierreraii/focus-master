import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { clsx } from 'clsx';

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

  const variantClasses = {
    primary: 'bg-blue-600 active:bg-blue-700',
    secondary: 'bg-gray-200 active:bg-gray-300',
    danger: 'bg-red-600 active:bg-red-700',
  };

  const sizeClasses = {
    sm: 'px-3 py-2',
    md: 'px-4 py-3',
    lg: 'px-6 py-4',
  };

  const textVariantClasses = {
    primary: 'text-white',
    secondary: '',
    danger: 'text-white',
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
      className={clsx(
        baseClasses,
        variantClasses[variant],
        sizeClasses[size],
        disabled && 'opacity-50',
        className
      )}
    >
      <View className="flex-row items-center">
        {!!icon && <View className="mr-2">{icon}</View>}
        {children ? (
          children
        ) : (
          <Text
            className={clsx(
              'font-semibold',
              textVariantClasses[variant],
              textSizeClasses[size]
            )}
          >
            {title}
          </Text>
        )}
      </View>
    </Pressable>
  );
}
