import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import ProductCard from "@/components/products/ProductCard";
import ProductFilters from "@/components/products/ProductFilters";

interface ProductsPageProps {
  searchParams: Promise<{
    category?: string;
    search?: string;
    sort?: string;
    featured?: string;
    minPrice?: string;
    maxPrice?: string;
  }>;
}

async function ProductList({
  searchParams,
}: {
  searchParams: {
    category?: string;
    search?: string;
    sort?: string;
    featured?: string;
    minPrice?: string;
    maxPrice?: string;
  };
}) {
  const supabase = await createClient();

  let query = supabase
    .from("products")
    .select("*, categories(name, slug)")
    .eq("is_active", true);

  // Apply filters
  if (searchParams.category) {
    const { data: category } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", searchParams.category)
      .single();

    if (category) {
      query = query.eq("category_id", category.id);
    }
  }

  if (searchParams.featured === "true") {
    query = query.eq("is_featured", true);
  }

  if (searchParams.search) {
    query = query.or(
      `name.ilike.%${searchParams.search}%,description.ilike.%${searchParams.search}%`
    );
  }

  if (searchParams.minPrice) {
    query = query.gte("price", parseInt(searchParams.minPrice));
  }

  if (searchParams.maxPrice) {
    query = query.lte("price", parseInt(searchParams.maxPrice));
  }

  // Apply sorting
  switch (searchParams.sort) {
    case "price_asc":
      query = query.order("price", { ascending: true });
      break;
    case "price_desc":
      query = query.order("price", { ascending: false });
      break;
    case "name_asc":
      query = query.order("name", { ascending: true });
      break;
    case "oldest":
      query = query.order("created_at", { ascending: true });
      break;
    default:
      query = query.order("created_at", { ascending: false });
  }

  const { data: products, error } = await query;

  if (error) {
    console.error("Error fetching products:", error);
    return (
      <div className="text-center py-12">
        <p className="text-earth-600">Error loading products. Please try again.</p>
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-earth-600 text-lg">No products found.</p>
        <p className="text-earth-500 mt-2">
          Try adjusting your filters or search terms.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const supabase = await createClient();

  // Fetch categories for filter
  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .order("name");

  const pageTitle = params.category
    ? `Shop ${params.category.charAt(0).toUpperCase() + params.category.slice(1).replace("-", " & ")}`
    : params.featured === "true"
    ? "Featured Products"
    : params.search
    ? `Search: "${params.search}"`
    : "All Products";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="section-title">{pageTitle}</h1>
        <p className="mt-2 text-earth-600">
          Discover our handcrafted pottery collection
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Filters Sidebar */}
        <aside className="w-full lg:w-64 flex-shrink-0">
          <ProductFilters categories={categories || []} />
        </aside>

        {/* Products Grid */}
        <div className="flex-grow">
          <Suspense
            fallback={
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {[...Array(8)].map((_, i) => (
                  <div
                    key={i}
                    className="bg-earth-100 rounded-xl h-80 animate-pulse"
                  ></div>
                ))}
              </div>
            }
          >
            <ProductList searchParams={params} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
