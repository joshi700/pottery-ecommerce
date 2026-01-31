"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, Eye, ChevronDown } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Order, Profile } from "@/types/database";
import { formatPrice, ORDER_STATUS, PAYMENT_STATUS } from "@/lib/constants";

type OrderWithProfile = Order & { profiles: Profile | null };

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderWithProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const supabase = createClient();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setIsLoading(true);
    const { data } = await supabase
      .from("orders")
      .select("*, profiles(*)")
      .order("created_at", { ascending: false });
    setOrders((data as OrderWithProfile[]) || []);
    setIsLoading(false);
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    await supabase.from("orders").update({ status }).eq("id", orderId);
    fetchOrders();
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.profiles?.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.profiles?.full_name?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = !statusFilter || order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div>
      <h1 className="text-3xl font-bold text-earth-900 mb-8">Orders</h1>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-6">
        <div className="relative flex-grow max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-earth-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search orders..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-earth-300 rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border border-earth-300 rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent"
        >
          <option value="">All Status</option>
          {Object.entries(ORDER_STATUS).map(([key, value]) => (
            <option key={key} value={key}>
              {value.label}
            </option>
          ))}
        </select>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-terracotta-600 mx-auto"></div>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-8 text-center text-earth-500">No orders found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-earth-50 border-b border-earth-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-earth-500 uppercase tracking-wider">
                    Order ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-earth-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-earth-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-earth-500 uppercase tracking-wider">
                    Total
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-earth-500 uppercase tracking-wider">
                    Payment
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-earth-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-earth-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-earth-100">
                {filteredOrders.map((order) => {
                  const orderStatus =
                    ORDER_STATUS[order.status as keyof typeof ORDER_STATUS];
                  const paymentStatus =
                    PAYMENT_STATUS[
                      order.payment_status as keyof typeof PAYMENT_STATUS
                    ];

                  return (
                    <tr key={order.id} className="hover:bg-earth-50">
                      <td className="px-6 py-4">
                        <p className="font-medium text-earth-900">
                          #{order.id.slice(0, 8).toUpperCase()}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-earth-900">
                          {order.profiles?.full_name || "N/A"}
                        </p>
                        <p className="text-sm text-earth-500">
                          {order.profiles?.email}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-earth-600">
                          {new Date(order.created_at).toLocaleDateString(
                            "en-IN",
                            {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            }
                          )}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium text-earth-900">
                          {formatPrice(order.total)}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${paymentStatus.color}`}
                        >
                          {paymentStatus.label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="relative">
                          <select
                            value={order.status}
                            onChange={(e) =>
                              updateOrderStatus(order.id, e.target.value)
                            }
                            className={`appearance-none px-3 py-1 rounded-full text-xs font-medium ${orderStatus.color} border-0 cursor-pointer pr-8`}
                          >
                            {Object.entries(ORDER_STATUS).map(([key, value]) => (
                              <option key={key} value={key}>
                                {value.label}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 w-3 h-3 pointer-events-none" />
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="text-earth-600 hover:text-terracotta-600 p-2 inline-block"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
