import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Truck, Shield, Award, RefreshCw } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import ProductCard from "@/components/products/ProductCard";
import Button from "@/components/ui/Button";
import { SITE_NAME, POTTERY_CATEGORIES } from "@/lib/constants";

export default async function HomePage() {
  const supabase = await createClient();

  // Fetch featured products
  const { data: featuredProducts } = await supabase
    .from("products")
    .select("*")
    .eq("is_featured", true)
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .limit(4);

  // Fetch latest products
  const { data: latestProducts } = await supabase
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .limit(8);

  // Fetch categories
  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .limit(6);

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-clay-100 via-earth-50 to-terracotta-50 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-earth-900 leading-tight">
                Handcrafted
                <span className="text-terracotta-600"> Pottery</span>
                <br />
                Made with Love
              </h1>
              <p className="mt-6 text-lg text-earth-600 max-w-lg">
                Discover unique, artisan-crafted pottery pieces that bring
                warmth and character to your home. Each piece tells a story of
                tradition and craftsmanship.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link href="/products">
                  <Button size="lg">
                    Shop Collection
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                <Link href="/products?category=vases">
                  <Button variant="outline" size="lg">
                    Explore Vases
                  </Button>
                </Link>
              </div>
            </div>
            <div className="relative h-64 md:h-[500px]">
              <div className="absolute inset-0 bg-gradient-to-br from-terracotta-200 to-earth-200 rounded-3xl transform rotate-3"></div>
              <div className="relative h-full bg-earth-100 rounded-3xl overflow-hidden">
                <Image
                  src="https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=600&h=800&fit=crop"
                  alt="Handcrafted pottery vase"
                  fill
                  className="object-cover"
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 bg-white border-b border-earth-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="flex items-center gap-3 p-4">
              <div className="bg-terracotta-100 p-3 rounded-full">
                <Truck className="w-6 h-6 text-terracotta-600" />
              </div>
              <div>
                <h3 className="font-medium text-earth-900">Free Shipping</h3>
                <p className="text-sm text-earth-500">On orders over ₹2000</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4">
              <div className="bg-terracotta-100 p-3 rounded-full">
                <Shield className="w-6 h-6 text-terracotta-600" />
              </div>
              <div>
                <h3 className="font-medium text-earth-900">Secure Payment</h3>
                <p className="text-sm text-earth-500">100% protected</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4">
              <div className="bg-terracotta-100 p-3 rounded-full">
                <Award className="w-6 h-6 text-terracotta-600" />
              </div>
              <div>
                <h3 className="font-medium text-earth-900">Quality Promise</h3>
                <p className="text-sm text-earth-500">Handcrafted with care</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4">
              <div className="bg-terracotta-100 p-3 rounded-full">
                <RefreshCw className="w-6 h-6 text-terracotta-600" />
              </div>
              <div>
                <h3 className="font-medium text-earth-900">Easy Returns</h3>
                <p className="text-sm text-earth-500">30-day return policy</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 bg-clay-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="section-title">Shop by Category</h2>
            <p className="mt-4 text-earth-600 max-w-2xl mx-auto">
              Explore our curated collection of handcrafted pottery, organized
              by type for easy browsing.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {(categories || POTTERY_CATEGORIES).map((category, index) => (
              <Link
                key={category.slug || index}
                href={`/products?category=${category.slug}`}
                className="group"
              >
                <div className="bg-white rounded-xl p-6 text-center hover:shadow-lg transition-shadow duration-200">
                  <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-terracotta-100 to-earth-100 rounded-full flex items-center justify-center group-hover:from-terracotta-200 group-hover:to-earth-200 transition-colors">
                    <span className="text-2xl">🏺</span>
                  </div>
                  <h3 className="font-medium text-earth-900 group-hover:text-terracotta-600 transition-colors">
                    {category.name}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      {featuredProducts && featuredProducts.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center mb-8">
              <h2 className="section-title">Featured Collection</h2>
              <Link
                href="/products?featured=true"
                className="text-terracotta-600 hover:text-terracotta-700 font-medium flex items-center"
              >
                View All
                <ArrowRight className="ml-1 w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Latest Products Section */}
      {latestProducts && latestProducts.length > 0 && (
        <section className="py-16 bg-clay-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center mb-8">
              <h2 className="section-title">New Arrivals</h2>
              <Link
                href="/products"
                className="text-terracotta-600 hover:text-terracotta-700 font-medium flex items-center"
              >
                Shop All
                <ArrowRight className="ml-1 w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {latestProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* About Section */}
      <section className="py-16 bg-earth-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-display text-3xl md:text-4xl font-bold mb-6">
                The Art of Handmade Pottery
              </h2>
              <p className="text-earth-300 mb-6">
                At {SITE_NAME}, we believe in preserving the ancient art of
                pottery making. Each piece in our collection is carefully
                handcrafted by skilled artisans who have inherited their craft
                through generations.
              </p>
              <p className="text-earth-300 mb-6">
                From the selection of clay to the final glaze, every step is
                performed with meticulous attention to detail, ensuring that
                each piece is not just functional, but a work of art.
              </p>
              <Link href="/products">
                <Button variant="outline" className="border-white text-white hover:bg-white hover:text-earth-900">
                  Discover Our Story
                </Button>
              </Link>
            </div>
            <div className="relative h-64 md:h-96">
              <div className="absolute inset-0 bg-gradient-to-br from-terracotta-600 to-earth-600 rounded-3xl transform -rotate-3"></div>
              <div className="relative h-full bg-earth-800 rounded-3xl overflow-hidden">
                <Image
                  src="https://images.unsplash.com/photo-1493106641515-6b5631de4bb9?w=600&h=400&fit=crop"
                  alt="Pottery making process"
                  fill
                  className="object-cover opacity-80"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-16 bg-terracotta-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-3xl font-bold text-earth-900 mb-4">
            Join Our Community
          </h2>
          <p className="text-earth-600 mb-8 max-w-lg mx-auto">
            Subscribe to our newsletter for exclusive offers, new arrivals, and
            pottery care tips.
          </p>
          <form className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-grow px-4 py-3 rounded-lg border border-earth-300 focus:ring-2 focus:ring-terracotta-500 focus:border-transparent outline-none"
            />
            <Button type="submit">Subscribe</Button>
          </form>
        </div>
      </section>
    </div>
  );
}
