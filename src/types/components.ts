// Component-specific prop types and interfaces

import React from 'react';
import { 
  ViewStyle, 
  TextStyle, 
  ImageStyle, 
  TouchableOpacityProps,
  TextInputProps as RNTextInputProps,
  ScrollViewProps,
  FlatListProps,
  ViewProps
} from 'react-native';
import { 
  Venue, 
  MenuItem, 
  Order, 
  CartItem, 
  UserProfile,
  OrderStatus,
  DietaryTag 
} from '../types';

// =============================================================================
// BASE COMPONENT TYPES
// =============================================================================

export interface BaseComponentProps {
  testID?: string;
  style?: ViewStyle | TextStyle | ImageStyle;
  children?: React.ReactNode;
}

export interface ThemedComponentProps extends BaseComponentProps {
  theme?: 'light' | 'dark';
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error';
}

// =============================================================================
// BUTTON COMPONENT TYPES
// =============================================================================

export interface ButtonProps extends BaseComponentProps, Omit<TouchableOpacityProps, 'style'> {
  title: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'text' | 'danger';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  icon?: string;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  style?: ViewStyle;
}

export interface IconButtonProps extends BaseComponentProps, Omit<TouchableOpacityProps, 'style'> {
  icon: string;
  size?: 'small' | 'medium' | 'large';
  variant?: 'primary' | 'secondary' | 'outline' | 'text';
  disabled?: boolean;
  badge?: number;
  style?: ViewStyle;
}

// =============================================================================
// INPUT COMPONENT TYPES
// =============================================================================

export interface TextInputProps extends BaseComponentProps, Omit<RNTextInputProps, 'style'> {
  label?: string;
  placeholder?: string;
  error?: string;
  helperText?: string;
  leftIcon?: string;
  rightIcon?: string;
  onRightIconPress?: () => void;
  variant?: 'outlined' | 'filled' | 'underlined';
  required?: boolean;
  style?: ViewStyle;
}

export interface SearchInputProps extends Omit<TextInputProps, 'onChangeText'> {
  onSearch: (query: string) => void;
  onClear?: () => void;
  showClearButton?: boolean;
  debounceMs?: number;
}

// =============================================================================
// CARD COMPONENT TYPES
// =============================================================================

export interface CardProps extends BaseComponentProps, Omit<TouchableOpacityProps, 'style'> {
  title?: string;
  subtitle?: string;
  description?: string;
  imageUrl?: string;
  imageAspectRatio?: number;
  actions?: React.ReactNode;
  variant?: 'elevated' | 'outlined' | 'filled';
  style?: ViewStyle;
}

export interface VenueCardProps extends Omit<CardProps, 'onPress'> {
  venue: Venue;
  onPress: (venue: Venue) => void;
  showDistance?: boolean;
  distance?: number;
  showRating?: boolean;
  showOperatingHours?: boolean;
}

export interface MenuItemCardProps extends Omit<CardProps, 'onPress'> {
  menuItem: MenuItem;
  onPress?: (menuItem: MenuItem) => void;
  onAddToCart: (menuItem: MenuItem, quantity: number) => void;
  quantity?: number;
  showAddButton?: boolean;
  showDietaryTags?: boolean;
  showCalories?: boolean;
}

export interface OrderCardProps extends Omit<CardProps, 'onPress'> {
  order: Order;
  onPress: (order: Order) => void;
  showStatus?: boolean;
  showActions?: boolean;
  showDeliveryInfo?: boolean;
  variant?: 'summary' | 'detailed';
}

// =============================================================================
// LIST COMPONENT TYPES
// =============================================================================

export interface ListItemProps extends BaseComponentProps, Omit<TouchableOpacityProps, 'style'> {
  title: string;
  subtitle?: string;
  description?: string;
  leftIcon?: string;
  rightIcon?: string;
  leftImage?: string;
  rightContent?: React.ReactNode;
  divider?: boolean;
  style?: ViewStyle;
}

export interface SectionListProps<T> extends BaseComponentProps {
  sections: Array<{
    title: string;
    data: T[];
  }>;
  renderItem: (item: T, index: number) => React.ReactElement;
  renderSectionHeader?: (title: string) => React.ReactElement;
  keyExtractor?: (item: T, index: number) => string;
  onRefresh?: () => void;
  refreshing?: boolean;
  loading?: boolean;
  error?: string;
  emptyMessage?: string;
}

// =============================================================================
// MODAL COMPONENT TYPES
// =============================================================================

export interface ModalProps extends BaseComponentProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  size?: 'small' | 'medium' | 'large' | 'fullscreen';
  position?: 'center' | 'bottom' | 'top';
  animationType?: 'slide' | 'fade' | 'none';
  closeOnBackdrop?: boolean;
  showCloseButton?: boolean;
}

export interface BottomSheetProps extends Omit<ModalProps, 'position' | 'animationType'> {
  snapPoints?: string[];
  initialSnapIndex?: number;
  onSnapChange?: (index: number) => void;
}

// =============================================================================
// FORM COMPONENT TYPES
// =============================================================================

export interface FormProps extends BaseComponentProps {
  onSubmit: (data: Record<string, any>) => void;
  validationSchema?: any;
  initialValues?: Record<string, any>;
  loading?: boolean;
  disabled?: boolean;
}

export interface FormFieldProps extends TextInputProps {
  name: string;
  validate?: (value: any) => string | undefined;
}

export interface CheckboxProps extends BaseComponentProps, Omit<TouchableOpacityProps, 'style'> {
  checked: boolean;
  onToggle: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  style?: ViewStyle;
}

export interface RadioButtonProps extends BaseComponentProps, Omit<TouchableOpacityProps, 'style'> {
  selected: boolean;
  onSelect: () => void;
  label?: string;
  disabled?: boolean;
  style?: ViewStyle;
}

// =============================================================================
// NAVIGATION COMPONENT TYPES
// =============================================================================

export interface TabBarProps extends BaseComponentProps {
  tabs: Array<{
    key: string;
    title: string;
    icon?: string;
    badge?: number;
  }>;
  activeTab: string;
  onTabPress: (tabKey: string) => void;
  variant?: 'bottom' | 'top';
  showLabels?: boolean;
}

export interface HeaderProps extends BaseComponentProps {
  title?: string;
  subtitle?: string;
  leftAction?: React.ReactNode;
  rightActions?: React.ReactNode[];
  showBackButton?: boolean;
  onBackPress?: () => void;
  backgroundColor?: string;
  textColor?: string;
  elevation?: number;
}

// =============================================================================
// STATUS AND FEEDBACK COMPONENT TYPES
// =============================================================================

export interface StatusBadgeProps extends BaseComponentProps {
  status: OrderStatus | 'active' | 'inactive' | 'pending' | 'success' | 'error';
  text?: string;
  size?: 'small' | 'medium' | 'large';
  variant?: 'filled' | 'outlined' | 'text';
}

export interface LoadingSpinnerProps extends BaseComponentProps {
  size?: 'small' | 'medium' | 'large';
  color?: string;
  text?: string;
  overlay?: boolean;
}

export interface EmptyStateProps extends BaseComponentProps {
  icon?: string;
  title: string;
  description?: string;
  actionText?: string;
  onActionPress?: () => void;
  illustration?: React.ReactNode;
}

export interface ErrorStateProps extends BaseComponentProps {
  error: string | Error;
  title?: string;
  actionText?: string;
  onActionPress?: () => void;
  showRetry?: boolean;
  onRetry?: () => void;
}

// =============================================================================
// CART COMPONENT TYPES
// =============================================================================

export interface CartItemComponentProps extends BaseComponentProps {
  item: CartItem;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onRemove: (itemId: string) => void;
  showImage?: boolean;
  showSpecialInstructions?: boolean;
  editable?: boolean;
}

export interface CartSummaryProps extends BaseComponentProps {
  subtotal: number;
  deliveryFee: number;
  tax: number;
  tip?: number;
  total: number;
  showBreakdown?: boolean;
  currency?: string;
}

// =============================================================================
// FILTER AND SEARCH COMPONENT TYPES
// =============================================================================

export interface FilterChipProps extends BaseComponentProps, Omit<TouchableOpacityProps, 'style'> {
  label: string;
  selected: boolean;
  onToggle: (selected: boolean) => void;
  variant?: 'outlined' | 'filled';
  style?: ViewStyle;
}

export interface FilterSectionProps extends BaseComponentProps {
  title: string;
  options: Array<{
    key: string;
    label: string;
    count?: number;
  }>;
  selectedOptions: string[];
  onSelectionChange: (selectedOptions: string[]) => void;
  multiSelect?: boolean;
  collapsible?: boolean;
}

export interface DietaryTagsProps extends BaseComponentProps {
  tags: DietaryTag[];
  selectedTags?: DietaryTag[];
  onTagPress?: (tag: DietaryTag) => void;
  variant?: 'chips' | 'badges' | 'list';
  selectable?: boolean;
}

// =============================================================================
// MAP COMPONENT TYPES
// =============================================================================

export interface MapViewProps extends BaseComponentProps {
  initialRegion?: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  };
  markers?: Array<{
    id: string;
    coordinate: {
      latitude: number;
      longitude: number;
    };
    title?: string;
    description?: string;
    type?: 'venue' | 'delivery' | 'user';
  }>;
  onMarkerPress?: (markerId: string) => void;
  onRegionChange?: (region: any) => void;
  showUserLocation?: boolean;
  followUserLocation?: boolean;
  style?: ViewStyle;
}