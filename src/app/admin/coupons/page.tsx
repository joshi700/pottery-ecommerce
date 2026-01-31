"use client";

import { useState, useEffect } from "react";
import { Plus, Pencil, Trash2, Tag } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Coupon } from "@/types/database";
import { formatPrice } from "@/lib/constants";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);

  const [formData, setFormData] = useState({
    code: "",
    description: "",
    discount_type: "percentage" as "percentage" | "fixed",
    discount_value: "",
    min_order_amount: "",
    max_discount_amount: "",
    usage_limit: "",
    starts_at: new Date().toISOString().split("T")[0],
    expires_at: "",
    is_active: true,
  });

  const supabase = createClient();

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    setIsLoading(true);
    const { data } = await supabase
      .from("coupons")
      .select("*")
      .order("created_at", { ascending: false });
    setCoupons(data || []);
    setIsLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const couponData = {
      code: formData.code.toUpperCase(),
      description: formData.description || null,
      discount_type: formData.discount_type,
      discount_value: parseFloat(formData.discount_value),
      min_order_amount: formData.min_order_amount
        ? parseFloat(formData.min_order_amount)
        : null,
      max_discount_amount: formData.max_discount_amount
        ? parseFloat(formData.max_discount_amount)
        : null,
      usage_limit: formData.usage_limit
        ? parseInt(formData.usage_limit)
        : null,
      starts_at: new Date(formData.starts_at).toISOString(),
      expires_at: formData.expires_at
        ? new Date(formData.expires_at).toISOString()
        : null,
      is_active: formData.is_active,
    };

    if (editingCoupon) {
      await supabase
        .from("coupons")
        .update(couponData)
        .eq("id", editingCoupon.id);
    } else {
      await supabase.from("coupons").insert(couponData);
    }

    setShowModal(false);
    resetForm();
    fetchCoupons();
  };

  const handleEdit = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    setFormData({
      code: coupon.code,
      description: coupon.description || "",
      discount_type: coupon.discount_type,
      discount_value: coupon.discount_value.toString(),
      min_order_amount: coupon.min_order_amount?.toString() || "",
      max_discount_amount: coupon.max_discount_amount?.toString() || "",
      usage_limit: coupon.usage_limit?.toString() || "",
      starts_at: new Date(coupon.starts_at).toISOString().split("T")[0],
      expires_at: coupon.expires_at
        ? new Date(coupon.expires_at).toISOString().split("T")[0]
        : "",
      is_active: coupon.is_active,
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this coupon?")) {
      await supabase.from("coupons").delete().eq("id", id);
      fetchCoupons();
    }
  };

  const resetForm = () => {
    setEditingCoupon(null);
    setFormData({
      code: "",
      description: "",
      discount_type: "percentage",
      discount_value: "",
      min_order_amount: "",
      max_discount_amount: "",
      usage_limit: "",
      starts_at: new Date().toISOString().split("T")[0],
      expires_at: "",
      is_active: true,
    });
  };

  const toggleCouponStatus = async (id: string, currentStatus: boolean) => {
    await supabase
      .from("coupons")
      .update({ is_active: !currentStatus })
      .eq("id", id);
    fetchCoupons();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-earth-900">Coupons</h1>
        <Button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Coupon
        </Button>
      </div>

      {/* Coupons Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-terracotta-600 mx-auto"></div>
          </div>
        ) : coupons.length === 0 ? (
          <div className="p-8 text-center text-earth-500">
            <Tag className="w-12 h-12 mx-auto mb-4 text-earth-300" />
            <p>No coupons yet. Create your first coupon!</p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-earth-50 border-b border-earth-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-earth-500 uppercase tracking-wider">
                  Code
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-earth-500 uppercase tracking-wider">
                  Discount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-earth-500 uppercase tracking-wider">
                  Usage
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-earth-500 uppercase tracking-wider">
                  Valid Period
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
              {coupons.map((coupon) => {
                const isExpired =
                  coupon.expires_at && new Date(coupon.expires_at) < new Date();

                return (
                  <tr key={coupon.id} className="hover:bg-earth-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <Tag className="w-4 h-4 mr-2 text-terracotta-600" />
                        <span className="font-mono font-medium text-earth-900">
                          {coupon.code}
                        </span>
                      </div>
                      {coupon.description && (
                        <p className="text-sm text-earth-500 mt-1">
                          {coupon.description}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-earth-900">
                        {coupon.discount_type === "percentage"
                          ? `${coupon.discount_value}%`
                          : formatPrice(coupon.discount_value)}
                      </p>
                      {coupon.min_order_amount && (
                        <p className="text-xs text-earth-500">
                          Min: {formatPrice(coupon.min_order_amount)}
                        </p>
                      )}
                      {coupon.max_discount_amount && (
                        <p className="text-xs text-earth-500">
                          Max: {formatPrice(coupon.max_discount_amount)}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-earth-600">
                        {coupon.used_count}
                        {coupon.usage_limit && ` / ${coupon.usage_limit}`}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-earth-600">
                        {new Date(coupon.starts_at).toLocaleDateString("en-IN")}
                        {coupon.expires_at && (
                          <>
                            {" - "}
                            {new Date(coupon.expires_at).toLocaleDateString(
                              "en-IN"
                            )}
                          </>
                        )}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() =>
                          toggleCouponStatus(coupon.id, coupon.is_active)
                        }
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          isExpired
                            ? "bg-gray-100 text-gray-700"
                            : coupon.is_active
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {isExpired
                          ? "Expired"
                          : coupon.is_active
                          ? "Active"
                          : "Inactive"}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleEdit(coupon)}
                        className="text-earth-600 hover:text-terracotta-600 p-2"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(coupon.id)}
                        className="text-earth-600 hover:text-red-600 p-2"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-earth-200">
              <h2 className="text-xl font-semibold text-earth-900">
                {editingCoupon ? "Edit Coupon" : "Add Coupon"}
              </h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <Input
                label="Coupon Code"
                value={formData.code}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    code: e.target.value.toUpperCase(),
                  })
                }
                placeholder="e.g., SAVE20"
                required
              />

              <Input
                label="Description (optional)"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="e.g., 20% off your first order"
              />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-earth-700 mb-1">
                    Discount Type
                  </label>
                  <select
                    value={formData.discount_type}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        discount_type: e.target.value as "percentage" | "fixed",
                      })
                    }
                    className="w-full px-4 py-2 border border-earth-300 rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent"
                  >
                    <option value="percentage">Percentage</option>
                    <option value="fixed">Fixed Amount</option>
                  </select>
                </div>
                <Input
                  label={`Discount Value ${
                    formData.discount_type === "percentage" ? "(%)" : "(₹)"
                  }`}
                  type="number"
                  value={formData.discount_value}
                  onChange={(e) =>
                    setFormData({ ...formData, discount_value: e.target.value })
                  }
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Minimum Order (₹)"
                  type="number"
                  value={formData.min_order_amount}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      min_order_amount: e.target.value,
                    })
                  }
                />
                {formData.discount_type === "percentage" && (
                  <Input
                    label="Maximum Discount (₹)"
                    type="number"
                    value={formData.max_discount_amount}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        max_discount_amount: e.target.value,
                      })
                    }
                  />
                )}
              </div>

              <Input
                label="Usage Limit (optional)"
                type="number"
                value={formData.usage_limit}
                onChange={(e) =>
                  setFormData({ ...formData, usage_limit: e.target.value })
                }
                placeholder="Leave empty for unlimited"
              />

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Start Date"
                  type="date"
                  value={formData.starts_at}
                  onChange={(e) =>
                    setFormData({ ...formData, starts_at: e.target.value })
                  }
                  required
                />
                <Input
                  label="Expiry Date (optional)"
                  type="date"
                  value={formData.expires_at}
                  onChange={(e) =>
                    setFormData({ ...formData, expires_at: e.target.value })
                  }
                />
              </div>

              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(e) =>
                    setFormData({ ...formData, is_active: e.target.checked })
                  }
                  className="w-4 h-4 text-terracotta-600 focus:ring-terracotta-500 border-earth-300 rounded"
                />
                <span className="ml-2 text-earth-700">Active</span>
              </label>

              <div className="flex justify-end gap-3 pt-4 border-t border-earth-200">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  {editingCoupon ? "Update Coupon" : "Create Coupon"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
