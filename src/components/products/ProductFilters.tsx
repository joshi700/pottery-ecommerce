"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useCallback, Suspense } from "react";
import { Category } from "@/types/database";
import Button from "@/components/ui/Button";
import { SlidersHorizontal, X } from "lucide-react";

interface ProductFiltersProps {
  categories: Category[];
}

function ProductFiltersContent({ categories }: ProductFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isOpen, setIsOpen] = useState(false);

  const currentCategory = searchParams.get("category") || "";
  const currentSort = searchParams.get("sort") || "newest";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";

  const updateFilters = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());

      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }

      router.push(`/products?${params.toString()}`);
    },
    [router, searchParams]
  );

  const clearFilters = () => {
    router.push("/products");
  };

  const hasActiveFilters =
    currentCategory || minPrice || maxPrice || currentSort !== "newest";

  return (
    <>
      {/* Mobile Filter Toggle */}
      <div className="lg:hidden mb-4">
        <Button
          variant="outline"
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-center"
        >
          <SlidersHorizontal className="w-4 h-4 mr-2" />
          Filters
        </Button>
      </div>

      {/* Filters Panel */}
      <div
        className={`${
          isOpen ? "block" : "hidden"
        } lg:block bg-white rounded-xl p-6 shadow-sm`}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-semibold text-earth-900 text-lg">Filters</h2>
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="text-sm text-terracotta-600 hover:text-terracotta-700 flex items-center"
            >
              <X className="w-3 h-3 mr-1" />
              Clear all
            </button>
          )}
        </div>

        {/* Categories */}
        <div className="mb-6">
          <h3 className="font-medium text-earth-800 mb-3">Category</h3>
          <div className="space-y-2">
            <label className="flex items-center cursor-pointer group">
              <input
                type="radio"
                name="category"
                checked={!currentCategory}
                onChange={() => updateFilters("category", "")}
                className="w-4 h-4 text-terracotta-600 focus:ring-terracotta-500 border-earth-300"
              />
              <span className="ml-2 text-earth-700 group-hover:text-terracotta-600 transition-colors">
                All Categories
              </span>
            </label>
            {categories.map((category) => (
              <label
                key={category.id}
                className="flex items-center cursor-pointer group"
              >
                <input
                  type="radio"
                  name="category"
                  checked={currentCategory === category.slug}
                  onChange={() => updateFilters("category", category.slug)}
                  className="w-4 h-4 text-terracotta-600 focus:ring-terracotta-500 border-earth-300"
                />
                <span className="ml-2 text-earth-700 group-hover:text-terracotta-600 transition-colors">
                  {category.name}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Price Range */}
        <div className="mb-6">
          <h3 className="font-medium text-earth-800 mb-3">Price Range</h3>
          <div className="flex items-center gap-2">
            <input
              type="number"
              placeholder="Min"
              value={minPrice}
              onChange={(e) => updateFilters("minPrice", e.target.value)}
              className="w-full px-3 py-2 border border-earth-300 rounded-lg text-sm focus:ring-2 focus:ring-terracotta-500 focus:border-transparent outline-none"
            />
            <span className="text-earth-400">-</span>
            <input
              type="number"
              placeholder="Max"
              value={maxPrice}
              onChange={(e) => updateFilters("maxPrice", e.target.value)}
              className="w-full px-3 py-2 border border-earth-300 rounded-lg text-sm focus:ring-2 focus:ring-terracotta-500 focus:border-transparent outline-none"
            />
          </div>
        </div>

        {/* Sort */}
        <div className="mb-6">
          <h3 className="font-medium text-earth-800 mb-3">Sort By</h3>
          <select
            value={currentSort}
            onChange={(e) => updateFilters("sort", e.target.value)}
            className="w-full px-3 py-2 border border-earth-300 rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent outline-none bg-white"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name_asc">Name: A to Z</option>
          </select>
        </div>

        {/* Mobile Close Button */}
        <div className="lg:hidden">
          <Button
            variant="primary"
            onClick={() => setIsOpen(false)}
            className="w-full"
          >
            Apply Filters
          </Button>
        </div>
      </div>
    </>
  );
}

export default function ProductFilters({ categories }: ProductFiltersProps) {
  return (
    <Suspense fallback={<div className="bg-earth-100 rounded-xl h-96 animate-pulse"></div>}>
      <ProductFiltersContent categories={categories} />
    </Suspense>
  );
}
