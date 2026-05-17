export const SITE_NAME = "Artisan Pottery";
export const SITE_DESCRIPTION = "Handcrafted pottery made with love and tradition";

export const SHIPPING_RATE = 99; // Default flat rate shipping in INR (overridden by country store)
export const FREE_SHIPPING_THRESHOLD = 2000; // Default free shipping threshold in INR (overridden by country store)

export const ORDER_STATUS = {
  pending: { label: "Pending", color: "bg-yellow-100 text-yellow-800" },
  confirmed: { label: "Confirmed", color: "bg-blue-100 text-blue-800" },
  processing: { label: "Processing", color: "bg-purple-100 text-purple-800" },
  shipped: { label: "Shipped", color: "bg-indigo-100 text-indigo-800" },
  delivered: { label: "Delivered", color: "bg-green-100 text-green-800" },
  cancelled: { label: "Cancelled", color: "bg-red-100 text-red-800" },
} as const;

export const PAYMENT_STATUS = {
  pending: { label: "Pending", color: "bg-yellow-100 text-yellow-800" },
  paid: { label: "Paid", color: "bg-green-100 text-green-800" },
  failed: { label: "Failed", color: "bg-red-100 text-red-800" },
  refunded: { label: "Refunded", color: "bg-gray-100 text-gray-800" },
} as const;

export const CURRENCY = "INR";
export const CURRENCY_SYMBOL = "₹";

export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: CURRENCY,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

export const POTTERY_CATEGORIES = [
  { name: "Vases", slug: "vases", description: "Beautiful decorative vases" },
  { name: "Bowls", slug: "bowls", description: "Handcrafted serving and decorative bowls" },
  { name: "Plates", slug: "plates", description: "Artisan dinner and decorative plates" },
  { name: "Mugs & Cups", slug: "mugs-cups", description: "Handmade ceramic mugs and cups" },
  { name: "Planters", slug: "planters", description: "Ceramic planters for your garden" },
  { name: "Decorative", slug: "decorative", description: "Decorative pottery pieces" },
];
