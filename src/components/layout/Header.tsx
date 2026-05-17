"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ShoppingCart,
  User,
  Menu,
  X,
  Search,
  LogOut,
  Package,
  LayoutDashboard,
} from "lucide-react";
import { useCartStore } from "@/store/cart";
import { useAuthStore } from "@/store/auth";
import { createClient } from "@/lib/supabase/client";
import { SITE_NAME } from "@/lib/constants";
import CountrySelector from "./CountrySelector";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);

  const router = useRouter();
  const itemCount = useCartStore((state) => state.getItemCount());
  const { user, profile, setUser, setProfile, setIsLoading } = useAuthStore();
  const supabase = createClient();

  useEffect(() => {
    setMounted(true);

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);

      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single();
        setProfile(profile);
      }

      setIsLoading(false);
    };

    getUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      setUser(session?.user ?? null);

      if (session?.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", session.user.id)
          .single();
        setProfile(profile);
      } else {
        setProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, [supabase, setUser, setProfile, setIsLoading]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setIsUserMenuOpen(false);
    router.push("/");
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-white/95 backdrop-blur-sm shadow-md"
          : "bg-clay-50"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <span className="font-display text-2xl md:text-3xl font-bold text-terracotta-700">
              {SITE_NAME}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link
              href="/products"
              className="text-earth-700 hover:text-terracotta-600 link-underline font-medium"
            >
              Shop All
            </Link>
            <Link
              href="/products?category=vases"
              className="text-earth-700 hover:text-terracotta-600 link-underline font-medium"
            >
              Vases
            </Link>
            <Link
              href="/products?category=bowls"
              className="text-earth-700 hover:text-terracotta-600 link-underline font-medium"
            >
              Bowls
            </Link>
            <Link
              href="/products?category=mugs-cups"
              className="text-earth-700 hover:text-terracotta-600 link-underline font-medium"
            >
              Mugs & Cups
            </Link>
          </nav>

          {/* Right Side Icons */}
          <div className="flex items-center space-x-4">
            {/* Country Selector */}
            <CountrySelector />

            {/* Search */}
            <button
              className="p-2 text-earth-600 hover:text-terracotta-600 transition-colors"
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="p-2 text-earth-600 hover:text-terracotta-600 transition-colors"
                aria-label="User menu"
              >
                <User className="w-5 h-5" />
              </button>

              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 animate-fade-in">
                  {user ? (
                    <>
                      <div className="px-4 py-2 border-b border-earth-100">
                        <p className="text-sm font-medium text-earth-900">
                          {profile?.full_name || user.email}
                        </p>
                        <p className="text-xs text-earth-500">{user.email}</p>
                      </div>
                      {profile?.role === "admin" && (
                        <Link
                          href="/admin"
                          className="flex items-center px-4 py-2 text-sm text-earth-700 hover:bg-earth-50"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          <LayoutDashboard className="w-4 h-4 mr-2" />
                          Admin Dashboard
                        </Link>
                      )}
                      <Link
                        href="/orders"
                        className="flex items-center px-4 py-2 text-sm text-earth-700 hover:bg-earth-50"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        <Package className="w-4 h-4 mr-2" />
                        My Orders
                      </Link>
                      <button
                        onClick={handleSignOut}
                        className="flex items-center w-full px-4 py-2 text-sm text-earth-700 hover:bg-earth-50"
                      >
                        <LogOut className="w-4 h-4 mr-2" />
                        Sign Out
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/auth"
                        className="block px-4 py-2 text-sm text-earth-700 hover:bg-earth-50"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        Sign In
                      </Link>
                      <Link
                        href="/auth?mode=signup"
                        className="block px-4 py-2 text-sm text-earth-700 hover:bg-earth-50"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        Create Account
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Cart */}
            <Link
              href="/cart"
              className="relative p-2 text-earth-600 hover:text-terracotta-600 transition-colors"
              aria-label="Shopping cart"
            >
              <ShoppingCart className="w-5 h-5" />
              {mounted && itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-terracotta-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-medium">
                  {itemCount}
                </span>
              )}
            </Link>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2 text-earth-600 hover:text-terracotta-600 transition-colors"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle menu"
            >
              {isMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <nav className="md:hidden py-4 border-t border-earth-200 animate-slide-in">
            <div className="flex flex-col space-y-4">
              <Link
                href="/products"
                className="text-earth-700 hover:text-terracotta-600 font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                Shop All
              </Link>
              <Link
                href="/products?category=vases"
                className="text-earth-700 hover:text-terracotta-600 font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                Vases
              </Link>
              <Link
                href="/products?category=bowls"
                className="text-earth-700 hover:text-terracotta-600 font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                Bowls
              </Link>
              <Link
                href="/products?category=mugs-cups"
                className="text-earth-700 hover:text-terracotta-600 font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                Mugs & Cups
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
