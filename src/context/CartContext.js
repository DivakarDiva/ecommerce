/**
 * ShopSphere - Shopping Cart Context
 * Handles both authenticated MySQL database cart and persistent guest cart with seamless sync.
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartService } from '../services/cartService';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const { success, warning, error } = useToast();

  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({
    totalItemsCount: 0,
    subtotal: 0,
    originalTotal: 0,
    discountSavings: 0,
    deliveryCharge: 0,
    totalAmount: 0,
    isFreeDeliveryEligible: false
  });
  const [loading, setLoading] = useState(false);

  // Calculate totals for guest cart
  const calculateGuestSummary = (cartItems) => {
    let subtotal = 0;
    let totalOriginal = 0;
    let totalItemsCount = 0;

    cartItems.forEach((item) => {
      const price = parseFloat(item.price) || 0;
      const origPrice = parseFloat(item.originalPrice || item.price) || 0;
      const qty = parseInt(item.quantity, 10) || 1;

      subtotal += price * qty;
      totalOriginal += origPrice * qty;
      totalItemsCount += qty;
    });

    const deliveryCharge = subtotal >= 50 || subtotal === 0 ? 0.00 : 5.00;
    const discountSavings = Math.max(0, totalOriginal - subtotal);
    const totalAmount = subtotal + deliveryCharge;

    return {
      totalItemsCount,
      subtotal: parseFloat(subtotal.toFixed(2)),
      originalTotal: parseFloat(totalOriginal.toFixed(2)),
      discountSavings: parseFloat(discountSavings.toFixed(2)),
      deliveryCharge: parseFloat(deliveryCharge.toFixed(2)),
      totalAmount: parseFloat(totalAmount.toFixed(2)),
      isFreeDeliveryEligible: subtotal >= 50
    };
  };

  // Load cart from backend or localStorage
  const loadCart = useCallback(async () => {
    if (isAuthenticated) {
      setLoading(true);
      try {
        // Sync any guest items stored locally before login
        const guestItemsRaw = localStorage.getItem('shopsphere_guest_cart');
        if (guestItemsRaw) {
          try {
            const guestItems = JSON.parse(guestItemsRaw);
            if (Array.isArray(guestItems) && guestItems.length > 0) {
              await cartService.syncCart(guestItems);
              localStorage.removeItem('shopsphere_guest_cart');
            }
          } catch {
            localStorage.removeItem('shopsphere_guest_cart');
          }
        }

        const data = await cartService.getCart();
        if (data.success && data.cart) {
          setItems(data.cart.items || []);
          setSummary(data.cart.summary || {});
        }
      } catch (err) {
        console.error('[loadCart Error]', err);
      } finally {
        setLoading(false);
      }
    } else {
      // Guest cart
      const guestItemsRaw = localStorage.getItem('shopsphere_guest_cart');
      if (guestItemsRaw) {
        try {
          const parsed = JSON.parse(guestItemsRaw);
          setItems(parsed);
          setSummary(calculateGuestSummary(parsed));
        } catch {
          setItems([]);
        }
      } else {
        setItems([]);
        setSummary(calculateGuestSummary([]));
      }
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  // Save guest cart changes to localStorage
  const saveGuestCart = (newItems) => {
    setItems(newItems);
    setSummary(calculateGuestSummary(newItems));
    localStorage.setItem('shopsphere_guest_cart', JSON.stringify(newItems));
  };

  // Add Item to Cart
  const addToCart = async (product, quantity = 1) => {
    const qty = Math.max(1, parseInt(quantity, 10) || 1);

    if (product.stock_quantity !== undefined && product.stock_quantity < 1) {
      warning('This product is currently out of stock.');
      return false;
    }

    if (isAuthenticated) {
      try {
        const res = await cartService.addToCart(product.id, qty);
        if (res.success && res.cart) {
          setItems(res.cart.items);
          setSummary(res.cart.summary);
          success(`${product.name} added to cart!`);
          return true;
        }
      } catch (err) {
        error(err.message || 'Could not add to cart.');
        return false;
      }
    } else {
      // Guest addition
      const existingIdx = items.findIndex((it) => it.productId === product.id);
      let updatedItems = [...items];

      let img = '';
      if (Array.isArray(product.images) && product.images.length > 0) {
        img = product.images[0];
      } else if (typeof product.images === 'string') {
        img = product.images;
      }

      if (existingIdx > -1) {
        const currentQty = updatedItems[existingIdx].quantity;
        const newQty = currentQty + qty;

        if (product.stock_quantity !== undefined && newQty > product.stock_quantity) {
          warning(`Only ${product.stock_quantity} units available in stock.`);
          return false;
        }

        updatedItems[existingIdx] = {
          ...updatedItems[existingIdx],
          quantity: newQty,
          itemTotal: parseFloat(((updatedItems[existingIdx].price) * newQty).toFixed(2))
        };
      } else {
        if (product.stock_quantity !== undefined && qty > product.stock_quantity) {
          warning(`Only ${product.stock_quantity} units available in stock.`);
          return false;
        }

        const price = parseFloat(product.selling_price || product.price);
        const origPrice = parseFloat(product.original_price || product.originalPrice || price);

        updatedItems.push({
          cartItemId: `guest-${Date.now()}-${product.id}`,
          productId: product.id,
          name: product.name,
          slug: product.slug,
          brand: product.brand_name || product.brand || '',
          category: product.category_name || product.category || '',
          image: img || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80',
          price,
          originalPrice: origPrice,
          discountPercentage: parseFloat(product.discount_percentage || 0),
          quantity: qty,
          stockQuantity: product.stock_quantity || 100,
          itemTotal: parseFloat((price * qty).toFixed(2)),
          isOutOfStock: false,
          isStockExceeded: false
        });
      }

      saveGuestCart(updatedItems);
      success(`${product.name} added to cart!`);
      return true;
    }
  };

  // Update item quantity
  const updateQuantity = async (productId, newQuantity) => {
    const qty = parseInt(newQuantity, 10);

    if (isAuthenticated) {
      try {
        const res = await cartService.updateQuantity(productId, qty);
        if (res.success && res.cart) {
          setItems(res.cart.items);
          setSummary(res.cart.summary);
        }
      } catch (err) {
        error(err.message || 'Could not update quantity.');
      }
    } else {
      let updatedItems;
      if (qty <= 0) {
        updatedItems = items.filter((it) => it.productId !== productId);
      } else {
        updatedItems = items.map((it) => {
          if (it.productId === productId) {
            if (it.stockQuantity && qty > it.stockQuantity) {
              warning(`Only ${it.stockQuantity} units available.`);
              return it;
            }
            return {
              ...it,
              quantity: qty,
              itemTotal: parseFloat((it.price * qty).toFixed(2))
            };
          }
          return it;
        });
      }
      saveGuestCart(updatedItems);
    }
  };

  // Remove from cart
  const removeFromCart = async (productId) => {
    if (isAuthenticated) {
      try {
        const res = await cartService.removeFromCart(productId);
        if (res.success && res.cart) {
          setItems(res.cart.items);
          setSummary(res.cart.summary);
          success('Item removed from cart.');
        }
      } catch (err) {
        error(err.message || 'Could not remove item.');
      }
    } else {
      const updatedItems = items.filter((it) => it.productId !== productId);
      saveGuestCart(updatedItems);
      success('Item removed from cart.');
    }
  };

  // Clear entire cart
  const clearCart = async () => {
    if (isAuthenticated) {
      try {
        await cartService.clearCart();
        setItems([]);
        setSummary({
          totalItemsCount: 0,
          subtotal: 0,
          originalTotal: 0,
          discountSavings: 0,
          deliveryCharge: 0,
          totalAmount: 0,
          isFreeDeliveryEligible: false
        });
      } catch (err) {
        error(err.message || 'Could not clear cart.');
      }
    } else {
      saveGuestCart([]);
    }
  };

  return (
    <CartContext.Provider
      value={{
        items,
        summary,
        itemCount: summary.totalItemsCount || items.reduce((acc, it) => acc + (it.quantity || 1), 0),
        loading,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        refreshCart: loadCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
