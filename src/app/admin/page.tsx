import {
  Package,
  ShoppingCart,
  Users,
  IndianRupee,
  TrendingUp,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/constants";

export default async function AdminDashboard() {
  const supabase = await createClient();

  // Fetch stats
  const [
    { count: productsCount },
    { count: ordersCount },
    { count: customersCount },
    { data: recentOrders },
    { data: lowStockProducts },
    { data: totalRevenue },
  ] = await Promise.all([
    supabase.from("products").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("*", { count: "exact", head: true }),
    supabase
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("role", "customer"),
    supabase
      .from("orders")
      .select("*, profiles(full_name, email)")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("products")
      .select("*")
      .lte("stock_quantity", 10)
      .eq("is_active", true)
      .order("stock_quantity", { ascending: true })
      .limit(5),
    supabase
      .from("orders")
      .select("total")
      .eq("payment_status", "paid"),
  ]);

  const revenue = totalRevenue?.reduce((sum, order) => sum + order.total, 0) || 0;

  const stats = [
    {
      label: "Total Products",
      value: productsCount || 0,
      icon: Package,
      color: "bg-blue-500",
      href: "/admin/products",
    },
    {
      label: "Total Orders",
      value: ordersCount || 0,
      icon: ShoppingCart,
      color: "bg-green-500",
      href: "/admin/orders",
    },
    {
      label: "Total Customers",
      value: customersCount || 0,
      icon: Users,
      color: "bg-purple-500",
      href: "/admin/customers",
    },
    {
      label: "Total Revenue",
      value: formatPrice(revenue),
      icon: IndianRupee,
      color: "bg-terracotta-500",
      href: "/admin/orders",
    },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-earth-900 mb-8">Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-earth-500 text-sm">{stat.label}</p>
                  <p className="text-2xl font-bold text-earth-900 mt-1">
                    {stat.value}
                  </p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Recent Orders */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-earth-900">
              Recent Orders
            </h2>
            <Link
              href="/admin/orders"
              className="text-terracotta-600 hover:text-terracotta-700 text-sm font-medium"
            >
              View All
            </Link>
          </div>

          {recentOrders && recentOrders.length > 0 ? (
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <Link
                  key={order.id}
                  href={`/admin/orders/${order.id}`}
                  className="flex items-center justify-between p-3 hover:bg-earth-50 rounded-lg transition-colors"
                >
                  <div>
                    <p className="font-medium text-earth-900">
                      #{order.id.slice(0, 8).toUpperCase()}
                    </p>
                    <p className="text-sm text-earth-500">
                      {(order.profiles as { full_name?: string; email?: string })?.full_name ||
                        (order.profiles as { full_name?: string; email?: string })?.email}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-earth-900">
                      {formatPrice(order.total)}
                    </p>
                    <p className="text-sm text-earth-500 capitalize">
                      {order.status}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-earth-500 text-center py-8">No orders yet</p>
          )}
        </div>

        {/* Low Stock Alert */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-yellow-500" />
              <h2 className="text-xl font-semibold text-earth-900">
                Low Stock Alert
              </h2>
            </div>
            <Link
              href="/admin/products"
              className="text-terracotta-600 hover:text-terracotta-700 text-sm font-medium"
            >
              View All
            </Link>
          </div>

          {lowStockProducts && lowStockProducts.length > 0 ? (
            <div className="space-y-4">
              {lowStockProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-earth-900">{product.name}</p>
                    <p className="text-sm text-earth-500">
                      {formatPrice(product.price)}
                    </p>
                  </div>
                  <div
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      product.stock_quantity === 0
                        ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {product.stock_quantity} left
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-earth-500 text-center py-8">
              All products are well stocked
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
