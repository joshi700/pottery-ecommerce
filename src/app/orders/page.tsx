import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Package, ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { ORDER_STATUS, PAYMENT_STATUS } from "@/lib/constants";
import PriceDisplay from "@/components/ui/PriceDisplay";

export default async function OrdersPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth?redirectTo=/orders");
  }

  const { data: orders } = await supabase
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
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (!orders || orders.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <Package className="w-16 h-16 text-earth-300 mx-auto mb-4" />
        <h1 className="section-title mb-4">No Orders Yet</h1>
        <p className="text-earth-600 mb-8">
          You haven&apos;t placed any orders yet. Start shopping to see your
          orders here.
        </p>
        <Link
          href="/products"
          className="btn-primary inline-flex items-center px-6 py-3"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="section-title mb-8">My Orders</h1>

      <div className="space-y-6">
        {orders.map((order) => {
          const orderStatus =
            ORDER_STATUS[order.status as keyof typeof ORDER_STATUS];
          const paymentStatus =
            PAYMENT_STATUS[order.payment_status as keyof typeof PAYMENT_STATUS];

          return (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="block bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="p-6">
                {/* Order Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                  <div>
                    <p className="text-sm text-earth-500">
                      Order #{order.id.slice(0, 8).toUpperCase()}
                    </p>
                    <p className="text-sm text-earth-500">
                      {new Date(order.created_at).toLocaleDateString("en-IN", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${orderStatus.color}`}
                    >
                      {orderStatus.label}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${paymentStatus.color}`}
                    >
                      {paymentStatus.label}
                    </span>
                  </div>
                </div>

                {/* Order Items Preview */}
                <div className="flex items-center gap-4">
                  <div className="flex -space-x-3">
                    {order.order_items.slice(0, 3).map((item, index) => (
                      <div
                        key={item.id}
                        className="relative w-12 h-12 bg-earth-100 rounded-lg overflow-hidden border-2 border-white"
                        style={{ zIndex: 3 - index }}
                      >
                        <Image
                          src={
                            item.products?.images?.[0] ||
                            "/images/placeholder.jpg"
                          }
                          alt={item.products?.name || "Product"}
                          fill
                          className="object-cover"
                        />
                      </div>
                    ))}
                    {order.order_items.length > 3 && (
                      <div className="w-12 h-12 bg-earth-200 rounded-lg flex items-center justify-center text-sm font-medium text-earth-600 border-2 border-white">
                        +{order.order_items.length - 3}
                      </div>
                    )}
                  </div>

                  <div className="flex-grow">
                    <p className="text-earth-700">
                      {order.order_items.length}{" "}
                      {order.order_items.length === 1 ? "item" : "items"}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-earth-900">
                      <PriceDisplay priceINR={order.total} />
                    </p>
                    <ChevronRight className="w-5 h-5 text-earth-400" />
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
