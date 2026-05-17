"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { CreditCard, MapPin, Loader2 } from "lucide-react";
import { useCartStore } from "@/store/cart";
import { useAuthStore } from "@/store/auth";
import { useCountryStore, COUNTRY_CONFIGS, convertPrice } from "@/store/country";
import { usePrice } from "@/hooks/usePrice";
import { createClient } from "@/lib/supabase/client";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { Address } from "@/types/database";

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: RazorpayResponse) => void;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
  theme: {
    color: string;
  };
}

interface RazorpayInstance {
  open: () => void;
}

interface RazorpayResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export default function CheckoutPage() {
  const [mounted, setMounted] = useState(false);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // New address form
  const [newAddress, setNewAddress] = useState({
    full_name: "",
    phone: "",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    postal_code: "",
  });

  const router = useRouter();
  const supabase = createClient();
  const { items, getSubtotal, clearCart } = useCartStore();
  const { user, profile } = useAuthStore();
  const { country } = useCountryStore();
  const { format } = usePrice();
  const countryConfig = COUNTRY_CONFIGS[country];

  const subtotalINR = getSubtotal();
  const shippingINR = subtotalINR >= COUNTRY_CONFIGS.IN.freeShippingThreshold ? 0 : COUNTRY_CONFIGS.IN.shippingRate;
  const totalINR = subtotalINR + shippingINR;

  const subtotal = convertPrice(subtotalINR, country);
  const shipping = subtotalINR >= COUNTRY_CONFIGS.IN.freeShippingThreshold ? 0 : countryConfig.shippingRate;
  const total = convertPrice(totalINR, country);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (country === "IN") {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      document.body.appendChild(script);
      return () => {
        if (document.body.contains(script)) {
          document.body.removeChild(script);
        }
      };
    }
  }, [country]);

  useEffect(() => {
    if (user) {
      fetchAddresses();
    }
  }, [user]);

  const fetchAddresses = async () => {
    if (!user) return;

    const { data } = await supabase
      .from("addresses")
      .select("*")
      .eq("user_id", user.id)
      .order("is_default", { ascending: false });

    if (data && data.length > 0) {
      setAddresses(data);
      setSelectedAddress(data.find((a) => a.is_default) || data[0]);
    } else {
      setShowNewAddress(true);
    }
  };

  const handleSaveAddress = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("addresses")
      .insert({
        user_id: user.id,
        ...newAddress,
        is_default: addresses.length === 0,
      })
      .select()
      .single();

    if (error) {
      setError("Failed to save address");
      return;
    }

    setAddresses([...addresses, data]);
    setSelectedAddress(data);
    setShowNewAddress(false);
    setNewAddress({
      full_name: "",
      phone: "",
      address_line1: "",
      address_line2: "",
      city: "",
      state: "",
      postal_code: "",
    });
  };

  const handleCheckout = async () => {
    if (!selectedAddress || !user) {
      setError("Please select a delivery address");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const orderItems = items.map((item) => ({
        product_id: item.product.id,
        quantity: item.quantity,
        price: item.product.price,
      }));

      if (country === "IN") {
        await handleRazorpayCheckout(orderItems);
      } else {
        await handleStripeCheckout(orderItems);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRazorpayCheckout = async (orderItems: { product_id: string; quantity: number; price: number }[]) => {
    const response = await fetch("/api/payment/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: totalINR,
        items: orderItems,
        shipping_address: selectedAddress,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to create order");
    }

    const options: RazorpayOptions = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
      amount: data.amount,
      currency: "INR",
      name: "Artisan Pottery",
      description: "Pottery Purchase",
      order_id: data.razorpay_order_id,
      handler: async function (response: RazorpayResponse) {
        const verifyResponse = await fetch("/api/payment/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            order_id: data.order_id,
          }),
        });

        const verifyData = await verifyResponse.json();

        if (verifyResponse.ok) {
          clearCart();
          router.push(`/orders/${data.order_id}?success=true`);
        } else {
          setError(verifyData.error || "Payment verification failed");
        }
      },
      prefill: {
        name: profile?.full_name || selectedAddress!.full_name,
        email: user!.email || "",
        contact: selectedAddress!.phone,
      },
      theme: {
        color: "#cf5633",
      },
    };

    const razorpay = new window.Razorpay(options);
    razorpay.open();
  };

  const handleStripeCheckout = async (orderItems: { product_id: string; quantity: number; price: number }[]) => {
    const response = await fetch("/api/payment/create-stripe-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: orderItems,
        shipping_address: selectedAddress,
        country,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to create checkout session");
    }

    window.location.href = data.checkout_url;
  };

  if (!mounted) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-center h-96">
          <Loader2 className="w-8 h-8 animate-spin text-terracotta-600" />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    router.push("/cart");
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="section-title mb-8">Checkout</h1>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6">{error}</div>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Checkout Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Delivery Address */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
              <MapPin className="w-5 h-5 text-terracotta-600" />
              <h2 className="text-xl font-semibold text-earth-900">
                Delivery Address
              </h2>
            </div>

            {/* Saved Addresses */}
            {addresses.length > 0 && !showNewAddress && (
              <div className="space-y-4">
                {addresses.map((address) => (
                  <label
                    key={address.id}
                    className={`block p-4 border rounded-lg cursor-pointer transition-all ${
                      selectedAddress?.id === address.id
                        ? "border-terracotta-600 bg-terracotta-50"
                        : "border-earth-200 hover:border-terracotta-300"
                    }`}
                  >
                    <div className="flex items-start">
                      <input
                        type="radio"
                        name="address"
                        checked={selectedAddress?.id === address.id}
                        onChange={() => setSelectedAddress(address)}
                        className="mt-1 w-4 h-4 text-terracotta-600 focus:ring-terracotta-500"
                      />
                      <div className="ml-3">
                        <p className="font-medium text-earth-900">
                          {address.full_name}
                        </p>
                        <p className="text-earth-600 text-sm mt-1">
                          {address.address_line1}
                          {address.address_line2 && `, ${address.address_line2}`}
                        </p>
                        <p className="text-earth-600 text-sm">
                          {address.city}, {address.state} {address.postal_code}
                        </p>
                        <p className="text-earth-500 text-sm mt-1">
                          {address.phone}
                        </p>
                      </div>
                    </div>
                  </label>
                ))}
                <button
                  onClick={() => setShowNewAddress(true)}
                  className="text-terracotta-600 hover:text-terracotta-700 font-medium text-sm"
                >
                  + Add New Address
                </button>
              </div>
            )}

            {/* New Address Form */}
            {showNewAddress && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Full Name"
                    value={newAddress.full_name}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, full_name: e.target.value })
                    }
                    required
                  />
                  <Input
                    label="Phone Number"
                    value={newAddress.phone}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, phone: e.target.value })
                    }
                    required
                  />
                </div>
                <Input
                  label="Address Line 1"
                  value={newAddress.address_line1}
                  onChange={(e) =>
                    setNewAddress({
                      ...newAddress,
                      address_line1: e.target.value,
                    })
                  }
                  required
                />
                <Input
                  label="Address Line 2 (Optional)"
                  value={newAddress.address_line2}
                  onChange={(e) =>
                    setNewAddress({
                      ...newAddress,
                      address_line2: e.target.value,
                    })
                  }
                />
                <div className="grid grid-cols-3 gap-4">
                  <Input
                    label="City"
                    value={newAddress.city}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, city: e.target.value })
                    }
                    required
                  />
                  <Input
                    label="State"
                    value={newAddress.state}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, state: e.target.value })
                    }
                    required
                  />
                  <Input
                    label="Postal Code"
                    value={newAddress.postal_code}
                    onChange={(e) =>
                      setNewAddress({
                        ...newAddress,
                        postal_code: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                <div className="flex gap-3">
                  <Button onClick={handleSaveAddress}>Save Address</Button>
                  {addresses.length > 0 && (
                    <Button
                      variant="ghost"
                      onClick={() => setShowNewAddress(false)}
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <CreditCard className="w-5 h-5 text-terracotta-600" />
              <h2 className="text-xl font-semibold text-earth-900">
                Payment Method
              </h2>
            </div>
            {country === "IN" ? (
              <p className="text-earth-600">
                Payment will be processed securely via Razorpay. You can pay using
                Credit/Debit Card, UPI, Net Banking, or Wallets.
              </p>
            ) : (
              <p className="text-earth-600">
                Payment will be processed securely via Stripe. You can pay using
                Credit/Debit Card.
              </p>
            )}
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl p-6 shadow-sm sticky top-24">
            <h2 className="text-xl font-semibold text-earth-900 mb-6">
              Order Summary
            </h2>

            {/* Items */}
            <div className="space-y-4 max-h-64 overflow-y-auto mb-4">
              {items.map((item) => (
                <div key={item.product.id} className="flex gap-3">
                  <div className="relative w-16 h-16 bg-earth-100 rounded-lg overflow-hidden flex-shrink-0">
                    <Image
                      src={item.product.images[0] || "/images/placeholder.jpg"}
                      alt={item.product.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-grow">
                    <p className="text-sm font-medium text-earth-900 line-clamp-1">
                      {item.product.name}
                    </p>
                    <p className="text-sm text-earth-500">
                      Qty: {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-medium text-earth-900">
                    {format(item.product.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="space-y-3 border-t border-earth-100 pt-4">
              <div className="flex justify-between text-earth-600">
                <span>Subtotal</span>
                <span>{format(subtotalINR)}</span>
              </div>
              <div className="flex justify-between text-earth-600">
                <span>Shipping</span>
                <span>
                  {shipping === 0 ? (
                    <span className="text-green-600">Free</span>
                  ) : (
                    format(shippingINR)
                  )}
                </span>
              </div>
              <div className="flex justify-between text-lg font-semibold text-earth-900 border-t border-earth-100 pt-3">
                <span>Total</span>
                <span>{format(totalINR)}</span>
              </div>
            </div>

            {/* Pay Button */}
            <Button
              className="w-full mt-6"
              size="lg"
              onClick={handleCheckout}
              isLoading={isLoading}
              disabled={!selectedAddress}
            >
              Pay {format(totalINR)}
            </Button>

            <p className="text-xs text-earth-500 text-center mt-4">
              By placing this order, you agree to our Terms of Service and
              Privacy Policy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
