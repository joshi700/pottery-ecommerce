"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingCart, Star } from "lucide-react";
import { Product } from "@/types/database";
import { useCartStore } from "@/store/cart";
import { usePrice } from "@/hooks/usePrice";
import Button from "@/components/ui/Button";

interface ProductCardProps {
  product: Product;
  averageRating?: number;
  reviewCount?: number;
}

export default function ProductCard({
  product,
  averageRating = 0,
  reviewCount = 0,
}: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);
  const { format } = usePrice();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product);
  };

  const discountPercentage = product.compare_at_price
    ? Math.round(
        ((product.compare_at_price - product.price) / product.compare_at_price) *
          100
      )
    : 0;

  return (
    <Link href={`/products/${product.id}`}>
      <div className="card group cursor-pointer">
        <div className="relative aspect-square overflow-hidden bg-earth-100">
          <Image
            src={product.images[0] || "/images/placeholder.jpg"}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
          {discountPercentage > 0 && (
            <span className="absolute top-2 left-2 bg-terracotta-600 text-white text-xs font-medium px-2 py-1 rounded">
              {discountPercentage}% OFF
            </span>
          )}
          {product.stock_quantity <= product.low_stock_threshold &&
            product.stock_quantity > 0 && (
              <span className="absolute top-2 right-2 bg-yellow-500 text-white text-xs font-medium px-2 py-1 rounded">
                Low Stock
              </span>
            )}
          {product.stock_quantity === 0 && (
            <span className="absolute top-2 right-2 bg-red-500 text-white text-xs font-medium px-2 py-1 rounded">
              Out of Stock
            </span>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-medium text-earth-900 group-hover:text-terracotta-600 transition-colors line-clamp-1">
            {product.name}
          </h3>

          {reviewCount > 0 && (
            <div className="flex items-center mt-1">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3 h-3 ${
                      i < Math.round(averageRating)
                        ? "text-yellow-400 fill-yellow-400"
                        : "text-earth-300"
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs text-earth-500 ml-1">
                ({reviewCount})
              </span>
            </div>
          )}

          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-2">
              <span className="text-lg font-semibold text-terracotta-700">
                {format(product.price)}
              </span>
              {product.compare_at_price && (
                <span className="text-sm text-earth-400 line-through">
                  {format(product.compare_at_price)}
                </span>
              )}
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            className="w-full mt-3"
            onClick={handleAddToCart}
            disabled={product.stock_quantity === 0}
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            {product.stock_quantity === 0 ? "Out of Stock" : "Add to Cart"}
          </Button>
        </div>
      </div>
    </Link>
  );
}
