import Link from "next/link";
import { Mail, Phone, MapPin, Instagram, Facebook } from "lucide-react";
import { SITE_NAME } from "@/lib/constants";

export default function Footer() {
  return (
    <footer className="bg-earth-900 text-earth-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <h3 className="font-display text-2xl font-bold text-white mb-4">
              {SITE_NAME}
            </h3>
            <p className="text-earth-300 mb-4 max-w-md">
              Handcrafted pottery made with love and tradition. Each piece tells
              a story of artisan craftsmanship passed down through generations.
            </p>
            <div className="flex space-x-4">
              <a
                href="#"
                className="text-earth-300 hover:text-terracotta-400 transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="text-earth-300 hover:text-terracotta-400 transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-white mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/products"
                  className="text-earth-300 hover:text-terracotta-400 transition-colors"
                >
                  Shop All
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=vases"
                  className="text-earth-300 hover:text-terracotta-400 transition-colors"
                >
                  Vases
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=bowls"
                  className="text-earth-300 hover:text-terracotta-400 transition-colors"
                >
                  Bowls
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=mugs-cups"
                  className="text-earth-300 hover:text-terracotta-400 transition-colors"
                >
                  Mugs & Cups
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-white mb-4">Contact Us</h4>
            <ul className="space-y-3">
              <li className="flex items-center text-earth-300">
                <Mail className="w-4 h-4 mr-2" />
                <a
                  href="mailto:hello@artisanpottery.com"
                  className="hover:text-terracotta-400 transition-colors"
                >
                  hello@artisanpottery.com
                </a>
              </li>
              <li className="flex items-center text-earth-300">
                <Phone className="w-4 h-4 mr-2" />
                <a
                  href="tel:+919876543210"
                  className="hover:text-terracotta-400 transition-colors"
                >
                  +91 98765 43210
                </a>
              </li>
              <li className="flex items-start text-earth-300">
                <MapPin className="w-4 h-4 mr-2 mt-1 flex-shrink-0" />
                <span>
                  123 Pottery Lane, Artisan District,
                  <br />
                  Mumbai 400001, India
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-earth-800 mt-8 pt-8 text-center text-earth-400 text-sm">
          <p>© {new Date().getFullYear()} {SITE_NAME}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
