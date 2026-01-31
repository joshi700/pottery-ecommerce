"use client";

import { useState, useEffect } from "react";
import { Search, Mail, Phone, ShoppingBag } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Profile } from "@/types/database";
import { formatPrice } from "@/lib/constants";

interface CustomerWithOrders extends Profile {
  orders: { total: number }[];
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerWithOrders[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const supabase = createClient();

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    setIsLoading(true);
    const { data } = await supabase
      .from("profiles")
      .select("*, orders(total)")
      .eq("role", "customer")
      .order("created_at", { ascending: false });
    setCustomers((data as CustomerWithOrders[]) || []);
    setIsLoading(false);
  };

  const filteredCustomers = customers.filter(
    (customer) =>
      customer.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div>
      <h1 className="text-3xl font-bold text-earth-900 mb-8">Customers</h1>

      {/* Search */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-earth-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search customers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-earth-300 rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Customers Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-xl p-6 shadow-sm animate-pulse"
            >
              <div className="h-12 w-12 bg-earth-200 rounded-full mb-4"></div>
              <div className="h-4 bg-earth-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-earth-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      ) : filteredCustomers.length === 0 ? (
        <div className="bg-white rounded-xl p-8 text-center text-earth-500">
          No customers found
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCustomers.map((customer) => {
            const totalSpent = customer.orders?.reduce(
              (sum, order) => sum + order.total,
              0
            ) || 0;
            const orderCount = customer.orders?.length || 0;

            return (
              <div
                key={customer.id}
                className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-terracotta-100 rounded-full flex items-center justify-center">
                    <span className="text-terracotta-700 font-bold text-lg">
                      {customer.full_name?.[0]?.toUpperCase() ||
                        customer.email[0].toUpperCase()}
                    </span>
                  </div>
                  <span className="text-xs text-earth-500">
                    Joined{" "}
                    {new Date(customer.created_at).toLocaleDateString("en-IN", {
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>

                <h3 className="font-semibold text-earth-900 mb-1">
                  {customer.full_name || "No Name"}
                </h3>

                <div className="space-y-2 text-sm text-earth-600">
                  <div className="flex items-center">
                    <Mail className="w-4 h-4 mr-2 text-earth-400" />
                    {customer.email}
                  </div>
                  {customer.phone && (
                    <div className="flex items-center">
                      <Phone className="w-4 h-4 mr-2 text-earth-400" />
                      {customer.phone}
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-earth-100 flex justify-between">
                  <div className="flex items-center text-earth-600">
                    <ShoppingBag className="w-4 h-4 mr-1" />
                    <span className="text-sm">
                      {orderCount} {orderCount === 1 ? "order" : "orders"}
                    </span>
                  </div>
                  <div className="font-semibold text-earth-900">
                    {formatPrice(totalSpent)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
