"use client";

import { useCountryStore, formatPrice, convertPrice } from "@/store/country";

export function usePrice() {
  const country = useCountryStore((state) => state.country);

  return {
    format: (priceInINR: number) => formatPrice(priceInINR, country),
    convert: (priceInINR: number) => convertPrice(priceInINR, country),
    country,
  };
}
