import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { OrderStatus } from '@/types';
import { ORDER_STATUS_LABELS } from '@/constants';

interface StatusBadgeProps {
  status: OrderStatus | 'active' | 'inactive' | 'pending' | 'success' | 'error';
  text?: string;
  size?: 'small' | 'medium' | 'large';
  variant?: 'filled' | 'outlined' | 'text';
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ 
  status, 
  text, 
  size = 'medium',
  variant = 'filled' 
}) => {
  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'created':
        return { color: '#FF9500', backgroundColor: '#FFF3E0', label: 'Order Placed' };
      case 'accepted':
        return { color: '#007AFF', backgroundColor: '#E3F2FD', label: 'Accepted' };
      case 'picked_up':
        return { color: '#9C27B0', backgroundColor: '#F3E5F5', label: 'Picked Up' };
      case 'out_for_delivery':
        return { color: '#FF5722', backgroundColor: '#FBE9E7', label: 'Out for Delivery' };
      case 'delivered':
        return { color: '#4CAF50', backgroundColor: '#E8F5E8', label: 'Delivered' };
      case 'cancelled':
        return { color: '#F44336', backgroundColor: '#FFEBEE', label: 'Cancelled' };
      case 'active':
        return { color: '#4CAF50', backgroundColor: '#E8F5E8', label: 'Active' };
      case 'inactive':
        return { color: '#9E9E9E', backgroundColor: '#F5F5F5', label: 'Inactive' };
      case 'pending':
        return { color: '#FF9500', backgroundColor: '#FFF3E0', label: 'Pending' };
      case 'success':
        return { color: '#4CAF50', backgroundColor: '#E8F5E8', label: 'Success' };
      case 'error':
        return { color: '#F44336', backgroundColor: '#FFEBEE', label: 'Error' };
      default:
        return { color: '#9E9E9E', backgroundColor: '#F5F5F5', label: 'Unknown' };
    }
  };

  const config = getStatusConfig(status);
  const displayText = text || ORDER_STATUS_LABELS[status as OrderStatus] || config.label;

  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          paddingHorizontal: 8,
          paddingVertical: 4,
          fontSize: 12,
        };
      case 'large':
        return {
          paddingHorizontal: 16,
          paddingVertical: 8,
          fontSize: 16,
        };
      default: // medium
        return {
          paddingHorizontal: 12,
          paddingVertical: 6,
          fontSize: 14,
        };
    }
  };

  const getVariantStyles = () => {
    const sizeStyles = getSizeStyles();
    
    switch (variant) {
      case 'outlined':
        return {
          container: {
            backgroundColor: 'transparent',
            borderWidth: 1,
            borderColor: config.color,
            paddingHorizontal: sizeStyles.paddingHorizontal,
            paddingVertical: sizeStyles.paddingVertical,
          },
          text: {
            color: config.color,
            fontSize: sizeStyles.fontSize,
          },
        };
      case 'text':
        return {
          container: {
            backgroundColor: 'transparent',
            paddingHorizontal: sizeStyles.paddingHorizontal,
            paddingVertical: sizeStyles.paddingVertical,
          },
          text: {
            color: config.color,
            fontSize: sizeStyles.fontSize,
          },
        };
      default: // filled
        return {
          container: {
            backgroundColor: config.backgroundColor,
            paddingHorizontal: sizeStyles.paddingHorizontal,
            paddingVertical: sizeStyles.paddingVertical,
          },
          text: {
            color: config.color,
            fontSize: sizeStyles.fontSize,
          },
        };
    }
  };

  const variantStyles = getVariantStyles();

  return (
    <View style={[styles.container, variantStyles.container]}>
      <Text style={[styles.text, variantStyles.text]}>
        {displayText}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  text: {
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default StatusBadge;