import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCart } from "@/providers/CartProvider";
import { useAuth } from "@/providers/AuthProvider";
import { apiService } from "@/services/api";
import Button from "@/components/Button";
import Input from "@/components/Input";
import { MainStackParamList } from "@/types";
import { formatPrice, calculateTip } from "@/utils/cart";
import {
  validateAddress,
  validateSpecialInstructions,
  validateTipAmount,
} from "@/utils/validation";
import { APP_CONFIG } from "@/constants";

type CheckoutScreenProps = NativeStackScreenProps<
  MainStackParamList,
  "Checkout"
>;

const CheckoutScreen: React.FC<CheckoutScreenProps> = ({ navigation }) => {
  const { user } = useAuth();
  const {
    items,
    venueId,
    subtotalCents,
    deliveryFeeCents,
    taxCents,
    totalCents,
    clearCart,
  } = useCart();

  const [deliveryAddress, setDeliveryAddress] = useState(
    user?.default_address || ""
  );
  const [deliveryInstructions, setDeliveryInstructions] = useState("");
  const [tipPercentage, setTipPercentage] = useState(18);
  const [customTip, setCustomTip] = useState("");
  const [isCustomTip, setIsCustomTip] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form validation errors
  const [addressError, setAddressError] = useState("");
  const [instructionsError, setInstructionsError] = useState("");
  const [tipError, setTipError] = useState("");

  // Calculate tip amount
  const tipCents = isCustomTip
    ? Math.round(parseFloat(customTip || "0") * 100)
    : calculateTip(subtotalCents, tipPercentage);

  const finalTotalCents = totalCents + tipCents;

  // Validate form
  const validateForm = (): boolean => {
    let isValid = true;

    // Validate address
    const addressValidation = validateAddress(deliveryAddress);
    if (!addressValidation.isValid) {
      setAddressError(addressValidation.error || "");
      isValid = false;
    } else {
      setAddressError("");
    }

    // Validate instructions
    const instructionsValidation =
      validateSpecialInstructions(deliveryInstructions);
    if (!instructionsValidation.isValid) {
      setInstructionsError(instructionsValidation.error || "");
      isValid = false;
    } else {
      setInstructionsError("");
    }

    // Validate tip
    const tipValidation = validateTipAmount(tipCents, subtotalCents);
    if (!tipValidation.isValid) {
      setTipError(tipValidation.error || "");
      isValid = false;
    } else {
      setTipError("");
    }

    return isValid;
  };

  const handlePlaceOrder = async () => {
    if (!validateForm()) {
      return;
    }

    if (!venueId || items.length === 0) {
      Alert.alert("Error", "Your cart is empty");
      return;
    }

    setLoading(true);

    try {
      const orderData = {
        venue_id: venueId,
        items: items.map((item) => ({
          menu_item_id: item.menuItemId,
          quantity: item.quantity,
          special_instructions: item.specialInstructions,
          selected_options: item.selectedOptions || [],
        })),
        delivery_address: deliveryAddress,
        delivery_instructions: deliveryInstructions || undefined,
        tip_cents: tipCents,
      };

      const order = await apiService.createOrder(orderData);

      // Clear cart after successful order
      clearCart();

      // Navigate to order confirmation
      navigation.replace("OrderTracking", { orderId: order.id });

      Alert.alert(
        "Order Placed!",
        `Your order has been placed successfully. Order ID: ${order.id.slice(
          0,
          8
        )}`,
        [{ text: "OK" }]
      );
    } catch (error) {
      console.error("Order creation error:", error);
      Alert.alert(
        "Order Failed",
        error instanceof Error
          ? error.message
          : "Failed to place order. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleTipSelection = (percentage: number) => {
    setTipPercentage(percentage);
    setIsCustomTip(false);
    setCustomTip("");
    setTipError("");
  };

  const handleCustomTipChange = (value: string) => {
    setCustomTip(value);
    setIsCustomTip(true);
    setTipError("");
  };

  if (items.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySubtitle}>
            Add some items to your cart to checkout
          </Text>
          <Button
            title="Browse Restaurants"
            onPress={() => navigation.navigate("MainTabs")}
            style={styles.browseButton}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          {/* Order Summary */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Order Summary</Text>
            {items.map((item, index) => (
              <View
                key={`${item.menuItemId}-${index}`}
                style={styles.orderItem}
              >
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemQuantity}>Qty: {item.quantity}</Text>
                  {item.specialInstructions && (
                    <Text style={styles.itemInstructions}>
                      Note: {item.specialInstructions}
                    </Text>
                  )}
                </View>
                <Text style={styles.itemPrice}>
                  {formatPrice(item.priceCents * item.quantity)}
                </Text>
              </View>
            ))}
          </View>

          {/* Delivery Information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Delivery Information</Text>
            <Input
              label="Delivery Address *"
              placeholder="Enter your delivery address"
              value={deliveryAddress}
              onChangeText={setDeliveryAddress}
              error={addressError}
              multiline
              numberOfLines={2}
            />
            <Input
              label="Delivery Instructions (Optional)"
              placeholder="e.g., Ring doorbell, Leave at door, etc."
              value={deliveryInstructions}
              onChangeText={setDeliveryInstructions}
              error={instructionsError}
              multiline
              numberOfLines={2}
            />
          </View>

          {/* Tip Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Add Tip</Text>
            <View style={styles.tipButtons}>
              {APP_CONFIG.DEFAULT_TIP_PERCENTAGES.map((percentage) => (
                <Button
                  key={percentage}
                  title={`${percentage}%`}
                  variant={
                    tipPercentage === percentage && !isCustomTip
                      ? "primary"
                      : "outline"
                  }
                  onPress={() => handleTipSelection(percentage)}
                  style={styles.tipButton}
                />
              ))}
            </View>
            <Input
              label="Custom Tip Amount"
              placeholder="0.00"
              value={customTip}
              onChangeText={handleCustomTipChange}
              keyboardType="numeric"
              error={tipError}
              style={styles.customTipInput}
            />
          </View>

          {/* Order Total */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Order Total</Text>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Subtotal</Text>
              <Text style={styles.totalValue}>
                {formatPrice(subtotalCents)}
              </Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Delivery Fee</Text>
              <Text style={styles.totalValue}>
                {formatPrice(deliveryFeeCents)}
              </Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Tax</Text>
              <Text style={styles.totalValue}>{formatPrice(taxCents)}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Tip</Text>
              <Text style={styles.totalValue}>{formatPrice(tipCents)}</Text>
            </View>
            <View style={[styles.totalRow, styles.finalTotal]}>
              <Text style={styles.finalTotalLabel}>Total</Text>
              <Text style={styles.finalTotalValue}>
                {formatPrice(finalTotalCents)}
              </Text>
            </View>
          </View>

          {/* Place Order Button */}
          <Button
            title={`Place Order • ${formatPrice(finalTotalCents)}`}
            onPress={handlePlaceOrder}
            loading={loading}
            style={styles.placeOrderButton}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 32,
  },
  browseButton: {
    minWidth: 200,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 16,
  },
  orderItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  itemInfo: {
    flex: 1,
    marginRight: 16,
  },
  itemName: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
    marginBottom: 4,
  },
  itemQuantity: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  itemInstructions: {
    fontSize: 14,
    color: "#666",
    fontStyle: "italic",
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  tipButtons: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  tipButton: {
    flex: 1,
  },
  customTipInput: {
    marginTop: 8,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  totalLabel: {
    fontSize: 16,
    color: "#666",
  },
  totalValue: {
    fontSize: 16,
    color: "#333",
    fontWeight: "500",
  },
  finalTotal: {
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
    marginTop: 8,
    paddingTop: 16,
  },
  finalTotalLabel: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  finalTotalValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#007AFF",
  },
  placeOrderButton: {
    marginTop: 24,
    marginBottom: 32,
  },
});

export default CheckoutScreen;
