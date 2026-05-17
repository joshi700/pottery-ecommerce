"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { useCountryStore, COUNTRY_CONFIGS, CountryCode } from "@/store/country";

export default function CountrySelector() {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { country, setCountry } = useCountryStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center gap-1 px-2 py-1 text-sm text-earth-600">
        <span>🇮🇳</span>
        <span className="hidden sm:inline">INR</span>
      </div>
    );
  }

  const currentConfig = COUNTRY_CONFIGS[country];

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1 px-2 py-1 rounded-md text-sm text-earth-600 hover:text-terracotta-600 hover:bg-earth-50 transition-colors"
        aria-label="Select country"
      >
        <span>{currentConfig.flag}</span>
        <span className="hidden sm:inline">{currentConfig.currency}</span>
        <ChevronDown className="w-3 h-3" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-1 animate-fade-in z-50">
          {(Object.keys(COUNTRY_CONFIGS) as CountryCode[]).map((code) => {
            const config = COUNTRY_CONFIGS[code];
            return (
              <button
                key={code}
                onClick={() => {
                  setCountry(code);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-2 text-sm transition-colors ${
                  country === code
                    ? "bg-terracotta-50 text-terracotta-700"
                    : "text-earth-700 hover:bg-earth-50"
                }`}
              >
                <span className="text-lg">{config.flag}</span>
                <div className="text-left">
                  <p className="font-medium">{config.name}</p>
                  <p className="text-xs text-earth-500">
                    {config.currencySymbol} {config.currency}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
