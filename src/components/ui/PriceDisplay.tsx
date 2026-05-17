"use client";

import { usePrice } from "@/hooks/usePrice";

interface PriceDisplayProps {
  priceINR: number;
  className?: string;
}

export default function PriceDisplay({ priceINR, className }: PriceDisplayProps) {
  const { format } = usePrice();
  return <span className={className}>{format(priceINR)}</span>;
}
