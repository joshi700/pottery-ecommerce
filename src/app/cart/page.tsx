"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag } from "lucide-react";
import { useCartStore } from "@/store/cart";
import { useAuthStore } from "@/store/auth";
import { useCountryStore, COUNTRY_CONFIGS } from "@/store/country";
import { usePrice } from "@/hooks/usePrice";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

export default function CartPage() {
  const [mounted, setMounted] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [couponError, setCouponError] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discount: number;
  } | null>(null);

  const { items, removeItem, updateQuantity, getSubtotal } = useCartStore();
  const { user } = useAuthStore();
  const { country } = useCountryStore();
  const { format } = usePrice();
  const freeShippingThreshold = COUNTRY_CONFIGS.IN.freeShippingThreshold;

  useEffect(() => {
    setMounted(true);
  }, []);

  const subtotal = getSubtotal();
  const shippingRate = COUNTRY_CONFIGS.IN.shippingRate;
  const shipping = subtotal >= freeShippingThreshold ? 0 : shippingRate;
  const discount = appliedCoupon?.discount || 0;
  const total = subtotal + shipping - discount;

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponError("");

    try {
      const response = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponCode, subtotal }),
      });

      const data = await response.json();

      if (!response.ok) {
        setCouponError(data.error || "Invalid coupon code");
        return;
      }

      setAppliedCoupon({
        code: couponCode.toUpperCase(),
        discount: data.discount,
      });
      setCouponCode("");
    } catch {
      setCouponError("Failed to apply coupon");
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  if (!mounted) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-earth-200 rounded w-48 mb-8"></div>
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {[1, 2].map((i) => (
                <div key={i} className="h-32 bg-earth-100 rounded-xl"></div>
              ))}
            </div>
            <div className="h-64 bg-earth-100 rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <ShoppingBag className="w-16 h-16 text-earth-300 mx-auto mb-4" />
        <h1 className="section-title mb-4">Your Cart is Empty</h1>
        <p className="text-earth-600 mb-8">
          Looks like you haven&apos;t added any items to your cart yet.
        </p>
        <Link href="/products">
          <Button size="lg">
            Continue Shopping
            <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="section-title mb-8">Shopping Cart</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div
              key={item.product.id}
              className="bg-white rounded-xl p-4 shadow-sm flex gap-4"
            >
              {/* Product Image */}
              <Link href={`/products/${item.product.id}`}>
                <div className="relative w-24 h-24 bg-earth-100 rounded-lg overflow-hidden flex-shrink-0">
                  <Image
                    src={item.product.images[0] || "/images/placeholder.jpg"}
                    alt={item.product.name}
                    fill
                    className="object-cover"
                  />
                </div>
              </Link>

              {/* Product Details */}
              <div className="flex-grow">
                <Link href={`/products/${item.product.id}`}>
                  <h3 className="font-medium text-earth-900 hover:text-terracotta-600 transition-colors">
                    {item.product.name}
                  </h3>
                </Link>
                <p className="text-terracotta-700 font-semibold mt-1">
                  {format(item.product.price)}
                </p>

                <div className="flex items-center justify-between mt-3">
                  {/* Quantity */}
                  <div className="flex items-center border border-earth-300 rounded-lg">
                    <button
                      onClick={() =>
                        updateQuantity(item.product.id, item.quantity - 1)
                      }
                      className="p-2 hover:bg-earth-50 transition-colors"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-10 text-center font-medium">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() =>
                        updateQuantity(item.product.id, item.quantity + 1)
                      }
                      disabled={item.quantity >= item.product.stock_quantity}
                      className="p-2 hover:bg-earth-50 transition-colors disabled:opacity-50"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => removeItem(item.product.id)}
                    className="text-earth-400 hover:text-red-500 transition-colors p-2"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Item Total */}
              <div className="text-right">
                <p className="font-semibold text-earth-900">
                  {format(item.product.price * item.quantity)}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl p-6 shadow-sm sticky top-24">
            <h2 className="text-xl font-semibold text-earth-900 mb-6">
              Order Summary
            </h2>

            {/* Coupon Code */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-earth-700 mb-2">
                Coupon Code
              </label>
              {appliedCoupon ? (
                <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg p-3">
                  <div className="flex items-center">
                    <Tag className="w-4 h-4 text-green-600 mr-2" />
                    <span className="font-medium text-green-700">
                      {appliedCoupon.code}
                    </span>
                  </div>
                  <button
                    onClick={removeCoupon}
                    className="text-green-600 hover:text-green-700"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Input
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="Enter code"
                    error={couponError}
                  />
                  <Button
                    variant="secondary"
                    onClick={handleApplyCoupon}
                    disabled={!couponCode.trim()}
                  >
                    Apply
                  </Button>
                </div>
              )}
            </div>

            {/* Summary Details */}
            <div className="space-y-3 border-t border-earth-100 pt-4">
              <div className="flex justify-between text-earth-600">
                <span>Subtotal</span>
                <span>{format(subtotal)}</span>
              </div>
              <div className="flex justify-between text-earth-600">
                <span>Shipping</span>
                <span>
                  {shipping === 0 ? (
                    <span className="text-green-600">Free</span>
                  ) : (
                    format(shipping)
                  )}
                </span>
              </div>
              {appliedCoupon && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-{format(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-semibold text-earth-900 border-t border-earth-100 pt-3">
                <span>Total</span>
                <span>{format(total)}</span>
              </div>
            </div>

            {/* Free Shipping Progress */}
            {subtotal < freeShippingThreshold && (
              <div className="mt-4 p-3 bg-terracotta-50 rounded-lg">
                <p className="text-sm text-terracotta-700">
                  Add{" "}
                  <span className="font-semibold">
                    {format(freeShippingThreshold - subtotal)}
                  </span>{" "}
                  more to get free shipping!
                </p>
                <div className="mt-2 h-2 bg-terracotta-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-terracotta-600 rounded-full transition-all duration-300"
                    style={{
                      width: `${(subtotal / freeShippingThreshold) * 100}%`,
                    }}
                  ></div>
                </div>
              </div>
            )}

            {/* Checkout Button */}
            <Link href={user ? "/checkout" : "/auth?redirectTo=/checkout"}>
              <Button className="w-full mt-6" size="lg">
                {user ? "Proceed to Checkout" : "Sign in to Checkout"}
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>

            {/* Continue Shopping */}
            <Link
              href="/products"
              className="block text-center mt-4 text-terracotta-600 hover:text-terracotta-700 font-medium"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
