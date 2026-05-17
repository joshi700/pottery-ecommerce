import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CountryCode = "IN" | "US";

interface CountryConfig {
  code: CountryCode;
  name: string;
  currency: string;
  currencySymbol: string;
  locale: string;
  flag: string;
  shippingRate: number;
  freeShippingThreshold: number;
  paymentGateway: "razorpay" | "stripe";
}

export const COUNTRY_CONFIGS: Record<CountryCode, CountryConfig> = {
  IN: {
    code: "IN",
    name: "India",
    currency: "INR",
    currencySymbol: "₹",
    locale: "en-IN",
    flag: "🇮🇳",
    shippingRate: 99,
    freeShippingThreshold: 2000,
    paymentGateway: "razorpay",
  },
  US: {
    code: "US",
    name: "United States",
    currency: "USD",
    currencySymbol: "$",
    locale: "en-US",
    flag: "🇺🇸",
    shippingRate: 8,
    freeShippingThreshold: 50,
    paymentGateway: "stripe",
  },
};

const INR_TO_USD_RATE = 0.012;

export function convertPrice(priceInINR: number, targetCountry: CountryCode): number {
  if (targetCountry === "IN") return priceInINR;
  return Math.round(priceInINR * INR_TO_USD_RATE * 100) / 100;
}

export function formatPrice(priceInINR: number, countryCode: CountryCode): string {
  const config = COUNTRY_CONFIGS[countryCode];
  const convertedPrice = convertPrice(priceInINR, countryCode);

  return new Intl.NumberFormat(config.locale, {
    style: "currency",
    currency: config.currency,
    minimumFractionDigits: countryCode === "IN" ? 0 : 2,
    maximumFractionDigits: countryCode === "IN" ? 0 : 2,
  }).format(convertedPrice);
}

interface CountryState {
  country: CountryCode;
  setCountry: (country: CountryCode) => void;
  getConfig: () => CountryConfig;
  getShippingRate: () => number;
  getFreeShippingThreshold: () => number;
}

export const useCountryStore = create<CountryState>()(
  persist(
    (set, get) => ({
      country: "IN",

      setCountry: (country: CountryCode) => set({ country }),

      getConfig: () => COUNTRY_CONFIGS[get().country],

      getShippingRate: () => COUNTRY_CONFIGS[get().country].shippingRate,

      getFreeShippingThreshold: () => COUNTRY_CONFIGS[get().country].freeShippingThreshold,
    }),
    {
      name: "pottery-country",
    }
  )
);
