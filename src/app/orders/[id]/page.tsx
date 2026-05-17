import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, CheckCircle, Package, Truck, MapPin } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { ORDER_STATUS, PAYMENT_STATUS } from "@/lib/constants";
import PriceDisplay from "@/components/ui/PriceDisplay";

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ success?: string }>;
}

export default async function OrderDetailPage({
  params,
  searchParams,
}: OrderDetailPageProps) {
  const { id } = await params;
  const { success } = await searchParams;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth?redirectTo=/orders");
  }

  const { data: order, error } = await supabase
    .from("orders")
    .select(
      `
      *,
      order_items (
        *,
        products (*)
      )
    `
    )
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error || !order) {
    notFound();
  }

  const orderStatus = ORDER_STATUS[order.status as keyof typeof ORDER_STATUS];
  const paymentStatus =
    PAYMENT_STATUS[order.payment_status as keyof typeof PAYMENT_STATUS];
  const shippingAddress = order.shipping_address as {
    full_name: string;
    phone: string;
    address_line1: string;
    address_line2?: string;
    city: string;
    state: string;
    postal_code: string;
  };

  // Order status timeline
  const statusTimeline = [
    { status: "confirmed", label: "Confirmed", icon: CheckCircle },
    { status: "processing", label: "Processing", icon: Package },
    { status: "shipped", label: "Shipped", icon: Truck },
    { status: "delivered", label: "Delivered", icon: MapPin },
  ];

  const currentStatusIndex = statusTimeline.findIndex(
    (s) => s.status === order.status
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Success Message */}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-xl mb-6 animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5" />
            <span className="font-medium">
              Order placed successfully! Thank you for your purchase.
            </span>
          </div>
        </div>
      )}

      {/* Back Button */}
      <Link
        href="/orders"
        className="inline-flex items-center text-earth-600 hover:text-terracotta-600 mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Orders
      </Link>

      {/* Order Header */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="section-title">
              Order #{order.id.slice(0, 8).toUpperCase()}
            </h1>
            <p className="text-earth-500 mt-1">
              Placed on{" "}
              {new Date(order.created_at).toLocaleDateString("en-IN", {
                year: "numeric",
                month: "long",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`px-4 py-2 rounded-full text-sm font-medium ${orderStatus.color}`}
            >
              {orderStatus.label}
            </span>
            <span
              className={`px-4 py-2 rounded-full text-sm font-medium ${paymentStatus.color}`}
            >
              Payment: {paymentStatus.label}
            </span>
          </div>
        </div>

        {/* Order Status Timeline */}
        {order.status !== "cancelled" && order.payment_status === "paid" && (
          <div className="mt-8">
            <div className="flex items-center justify-between">
              {statusTimeline.map((step, index) => {
                const Icon = step.icon;
                const isCompleted = index <= currentStatusIndex;
                const isCurrent = index === currentStatusIndex;

                return (
                  <div key={step.status} className="flex-1 relative">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          isCompleted
                            ? "bg-green-500 text-white"
                            : "bg-earth-200 text-earth-500"
                        } ${isCurrent ? "ring-4 ring-green-100" : ""}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span
                        className={`mt-2 text-sm ${
                          isCompleted
                            ? "text-green-600 font-medium"
                            : "text-earth-500"
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                    {index < statusTimeline.length - 1 && (
                      <div
                        className={`absolute top-5 left-1/2 w-full h-0.5 ${
                          index < currentStatusIndex
                            ? "bg-green-500"
                            : "bg-earth-200"
                        }`}
                      ></div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Order Items */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-semibold text-earth-900 mb-6">
              Order Items
            </h2>

            <div className="space-y-4">
              {order.order_items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-4 pb-4 border-b border-earth-100 last:border-0 last:pb-0"
                >
                  <Link href={`/products/${item.product_id}`}>
                    <div className="relative w-20 h-20 bg-earth-100 rounded-lg overflow-hidden flex-shrink-0">
                      <Image
                        src={
                          item.products?.images?.[0] || "/images/placeholder.jpg"
                        }
                        alt={item.products?.name || "Product"}
                        fill
                        className="object-cover"
                      />
                    </div>
                  </Link>
                  <div className="flex-grow">
                    <Link href={`/products/${item.product_id}`}>
                      <h3 className="font-medium text-earth-900 hover:text-terracotta-600 transition-colors">
                        {item.products?.name}
                      </h3>
                    </Link>
                    <p className="text-earth-500 text-sm mt-1">
                      Quantity: {item.quantity}
                    </p>
                    <p className="text-terracotta-700 font-medium mt-1">
                      <PriceDisplay priceINR={item.price} /> each
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-earth-900">
                      <PriceDisplay priceINR={item.price * item.quantity} />
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Order Summary & Address */}
        <div className="space-y-6">
          {/* Order Summary */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-semibold text-earth-900 mb-4">
              Order Summary
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between text-earth-600">
                <span>Subtotal</span>
                <span><PriceDisplay priceINR={order.subtotal} /></span>
              </div>
              {order.discount_amount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-<PriceDisplay priceINR={order.discount_amount} /></span>
                </div>
              )}
              <div className="flex justify-between text-earth-600">
                <span>Shipping</span>
                <span>
                  {order.shipping_amount === 0 ? (
                    <span className="text-green-600">Free</span>
                  ) : (
                    <PriceDisplay priceINR={order.shipping_amount} />
                  )}
                </span>
              </div>
              <div className="flex justify-between text-lg font-semibold text-earth-900 border-t border-earth-100 pt-3">
                <span>Total</span>
                <span><PriceDisplay priceINR={order.total} /></span>
              </div>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-semibold text-earth-900 mb-4">
              Shipping Address
            </h2>
            <div className="text-earth-600">
              <p className="font-medium text-earth-900">
                {shippingAddress.full_name}
              </p>
              <p className="mt-1">{shippingAddress.address_line1}</p>
              {shippingAddress.address_line2 && (
                <p>{shippingAddress.address_line2}</p>
              )}
              <p>
                {shippingAddress.city}, {shippingAddress.state}{" "}
                {shippingAddress.postal_code}
              </p>
              <p className="mt-2">{shippingAddress.phone}</p>
            </div>
          </div>

          {/* Payment Info */}
          {order.payment_id && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-semibold text-earth-900 mb-4">
                Payment Information
              </h2>
              <div className="text-earth-600">
                <p>
                  <span className="text-earth-500">Payment ID:</span>{" "}
                  {order.payment_id}
                </p>
                <p className="mt-1">
                  <span className="text-earth-500">Method:</span> Razorpay
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
