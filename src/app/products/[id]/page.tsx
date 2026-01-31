import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Star, Truck, RefreshCw, Shield } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/constants";
import AddToCartButton from "@/components/products/AddToCartButton";
import ProductReviews from "@/components/products/ProductReviews";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  // Fetch product with category
  const { data: product, error } = await supabase
    .from("products")
    .select("*, categories(name, slug)")
    .eq("id", id)
    .eq("is_active", true)
    .single();

  if (error || !product) {
    notFound();
  }

  // Fetch reviews
  const { data: reviews } = await supabase
    .from("reviews")
    .select("*, profiles(full_name, avatar_url)")
    .eq("product_id", id)
    .eq("is_approved", true)
    .order("created_at", { ascending: false });

  // Calculate average rating
  const averageRating =
    reviews && reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

  // Fetch related products
  const { data: relatedProducts } = await supabase
    .from("products")
    .select("*")
    .eq("category_id", product.category_id)
    .neq("id", id)
    .eq("is_active", true)
    .limit(4);

  const discountPercentage = product.compare_at_price
    ? Math.round(
        ((product.compare_at_price - product.price) / product.compare_at_price) *
          100
      )
    : 0;

  const category = product.categories as { name: string; slug: string } | null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center space-x-2 text-sm text-earth-500 mb-8">
        <Link href="/" className="hover:text-terracotta-600">
          Home
        </Link>
        <span>/</span>
        <Link href="/products" className="hover:text-terracotta-600">
          Products
        </Link>
        {category && (
          <>
            <span>/</span>
            <Link
              href={`/products?category=${category.slug}`}
              className="hover:text-terracotta-600"
            >
              {category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-earth-700">{product.name}</span>
      </nav>

      {/* Back Button */}
      <Link
        href="/products"
        className="inline-flex items-center text-earth-600 hover:text-terracotta-600 mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Products
      </Link>

      {/* Product Details */}
      <div className="grid lg:grid-cols-2 gap-12">
        {/* Product Images */}
        <div className="space-y-4">
          <div className="relative aspect-square bg-earth-100 rounded-2xl overflow-hidden">
            <Image
              src={product.images[0] || "/images/placeholder.jpg"}
              alt={product.name}
              fill
              className="object-cover"
              priority
            />
            {discountPercentage > 0 && (
              <span className="absolute top-4 left-4 bg-terracotta-600 text-white text-sm font-medium px-3 py-1 rounded-lg">
                {discountPercentage}% OFF
              </span>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-4">
              {product.images.slice(0, 4).map((image, index) => (
                <div
                  key={index}
                  className="relative aspect-square bg-earth-100 rounded-lg overflow-hidden cursor-pointer hover:opacity-80 transition-opacity"
                >
                  <Image
                    src={image}
                    alt={`${product.name} ${index + 1}`}
                    fill
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-earth-900 mb-4">
            {product.name}
          </h1>

          {/* Rating */}
          {reviews && reviews.length > 0 && (
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-5 h-5 ${
                      i < Math.round(averageRating)
                        ? "text-yellow-400 fill-yellow-400"
                        : "text-earth-300"
                    }`}
                  />
                ))}
              </div>
              <span className="text-earth-600">
                {averageRating.toFixed(1)} ({reviews.length} reviews)
              </span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-center gap-4 mb-6">
            <span className="text-3xl font-bold text-terracotta-700">
              {formatPrice(product.price)}
            </span>
            {product.compare_at_price && (
              <span className="text-xl text-earth-400 line-through">
                {formatPrice(product.compare_at_price)}
              </span>
            )}
          </div>

          {/* Stock Status */}
          <div className="mb-6">
            {product.stock_quantity > product.low_stock_threshold ? (
              <span className="inline-flex items-center text-green-600 bg-green-50 px-3 py-1 rounded-full text-sm">
                In Stock
              </span>
            ) : product.stock_quantity > 0 ? (
              <span className="inline-flex items-center text-yellow-600 bg-yellow-50 px-3 py-1 rounded-full text-sm">
                Only {product.stock_quantity} left
              </span>
            ) : (
              <span className="inline-flex items-center text-red-600 bg-red-50 px-3 py-1 rounded-full text-sm">
                Out of Stock
              </span>
            )}
          </div>

          {/* Description */}
          <p className="text-earth-600 mb-8 leading-relaxed">
            {product.description}
          </p>

          {/* Add to Cart */}
          <AddToCartButton
            product={product}
            disabled={product.stock_quantity === 0}
          />

          {/* Features */}
          <div className="mt-8 space-y-4">
            <div className="flex items-center gap-3 text-earth-600">
              <Truck className="w-5 h-5 text-terracotta-600" />
              <span>Free shipping on orders over ₹2000</span>
            </div>
            <div className="flex items-center gap-3 text-earth-600">
              <RefreshCw className="w-5 h-5 text-terracotta-600" />
              <span>30-day easy returns</span>
            </div>
            <div className="flex items-center gap-3 text-earth-600">
              <Shield className="w-5 h-5 text-terracotta-600" />
              <span>Secure checkout</span>
            </div>
          </div>

          {/* Product Details */}
          {product.dimensions && (
            <div className="mt-8 border-t border-earth-200 pt-8">
              <h3 className="font-semibold text-earth-900 mb-4">
                Product Details
              </h3>
              <dl className="space-y-2 text-sm">
                {typeof product.dimensions === "object" &&
                  Object.entries(product.dimensions).map(([key, value]) => (
                    <div key={key} className="flex">
                      <dt className="w-32 text-earth-500 capitalize">{key}:</dt>
                      <dd className="text-earth-700">{String(value)}</dd>
                    </div>
                  ))}
                {product.weight && (
                  <div className="flex">
                    <dt className="w-32 text-earth-500">Weight:</dt>
                    <dd className="text-earth-700">{product.weight}g</dd>
                  </div>
                )}
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* Reviews Section */}
      <ProductReviews
        productId={product.id}
        reviews={reviews || []}
        averageRating={averageRating}
      />

      {/* Related Products */}
      {relatedProducts && relatedProducts.length > 0 && (
        <section className="mt-16">
          <h2 className="section-title mb-8">You May Also Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((relatedProduct) => (
              <Link key={relatedProduct.id} href={`/products/${relatedProduct.id}`}>
                <div className="card group cursor-pointer">
                  <div className="relative aspect-square overflow-hidden bg-earth-100">
                    <Image
                      src={relatedProduct.images[0] || "/images/placeholder.jpg"}
                      alt={relatedProduct.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-medium text-earth-900 group-hover:text-terracotta-600 transition-colors">
                      {relatedProduct.name}
                    </h3>
                    <p className="text-lg font-semibold text-terracotta-700 mt-1">
                      {formatPrice(relatedProduct.price)}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
