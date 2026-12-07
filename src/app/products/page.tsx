import type { Metadata } from "next";
import Link from "next/link";
import { X } from "lucide-react";
import { ProductGrid } from "@/components/catalog/product-grid";
import {
  CatalogSearchAutocomplete,
  type SearchSuggestionItem,
} from "@/components/catalog/catalog-search-autocomplete";
import { EmptyState } from "@/components/catalog/empty-state";
import { FitmentFinder } from "@/components/fitment/fitment-finder";
import { formatLkr } from "@/lib/money";
import { buildVehicleQuery, resolveVehicleFromParams } from "@/server/catalog/fitment";
import {
  getCategoryBySlug,
  listProducts,
} from "@/server/catalog/repository";
import { getStore } from "@/server/storage/json-store";


export const metadata: Metadata = {
  title: "Shop parts",
  description: "Browse automobile parts by category, search term, or vehicle fitment.",
};

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const raw = await searchParams;
  const params = Object.fromEntries(
    Object.entries(raw).map(([key, value]) => [key, first(value)]),
  );
  const { catalog, runtime } = await getStore().readSnapshot();
  const categorySlug = params.category;
  const category = categorySlug ? getCategoryBySlug(catalog, categorySlug) : undefined;
  const vehicle = resolveVehicleFromParams(catalog.vehicles, params);
  const query = params.q ?? "";
  const compatibleOnly = params.compatible === "1" && Boolean(vehicle);
  const hasPartialVehicle = Boolean(params.make || params.model || params.year) && !vehicle;
  const vehicleParams = vehicle ? buildVehicleQuery(vehicle) : new URLSearchParams();
  const products =
    categorySlug && !category
      ? []
      : listProducts(catalog, runtime, {
          categorySlug,
          query,
          vehicle,
          compatibleOnly,
        });
  const categories = [...catalog.categories].sort((a, b) => a.sortOrder - b.sortOrder);
  const searchItems: SearchSuggestionItem[] = catalog.products
    .filter((product) => product.status === "active")
    .map((product) => ({
      id: product.id,
      slug: product.slug,
      name: product.name,
      sku: product.sku,
      partNumber: product.partNumber,
      shortDescription: product.shortDescription,
      priceFormatted: formatLkr(product.priceCents),
      imagePath: product.images[0]?.path ?? "/products/placeholder.svg",
      imageAlt: product.images[0]?.alt ?? product.name,
    }));
  const searchFilters = {
    categorySlug,
    make: vehicleParams.get("make") ?? undefined,
    model: vehicleParams.get("model") ?? undefined,
    year: vehicleParams.get("year") ?? undefined,
    engine: vehicleParams.get("engine") ?? undefined,
    variant: vehicleParams.get("variant") ?? undefined,
    compatibleOnly,
  };

  function categoryHref(slug?: string): string {
    const next = new URLSearchParams();
    if (slug) next.set("category", slug);
    if (query) next.set("q", query);
    vehicleParams.forEach((value, key) => next.set(key, value));
    // compatible filter is NOT carried over when switching categories
    const value = next.toString();
    return value ? `/products?${value}` : "/products";
  }

  function compatibleHref(): string {
    const next = new URLSearchParams();
    if (categorySlug) next.set("category", categorySlug);
    if (query) next.set("q", query);
    vehicleParams.forEach((value, key) => next.set(key, value));
    if (!compatibleOnly) next.set("compatible", "1");
    const value = next.toString();
    return value ? `/products?${value}` : "/products";
  }

  function clearSearchHref(): string {
    const next = new URLSearchParams();
    if (categorySlug) next.set("category", categorySlug);
    vehicleParams.forEach((value, key) => next.set(key, value));
    if (compatibleOnly) next.set("compatible", "1");
    const value = next.toString();
    return value ? `/products?${value}` : "/products";
  }

  const emptyTitle = categorySlug && !category ? "That category is not available" : "No parts found";
  const emptyMessage =
    categorySlug && !category
      ? "The category link may be outdated. Browse the full catalog to continue."
      : query
        ? `No parts match “${query}”. Try a different name or SKU.`
        : compatibleOnly
          ? "No compatible parts are available for this vehicle yet. Change or clear the vehicle to browse everything."
          : "There are no parts in this view yet. Clear the filters to see the full catalog.";

  return (
    <div className="container">
      <section className="catalog-hero-banner">
        <div className="catalog-hero-accent-bar" aria-hidden="true" />
        <div className="catalog-hero-content">
          <h1 className="catalog-hero-heading">
            {category ? (
              category.name
            ) : (
              <>
                Parts that fit the way you <span className="highlight-red">drive.</span>
              </>
            )}
          </h1>
          <p className="catalog-hero-subtext">
            {category
              ? category.description
              : "Use search, categories, or the fitment finder. Compatibility results update from the prepared vehicle data."}
          </p>
        </div>
      </section>

      <div className="catalog-layout" style={{ paddingBottom: 52 }}>
        <aside className="catalog-sidebar">
          <div className="panel filter-panel" aria-label="Catalog filters">
            <CatalogSearchAutocomplete
              items={searchItems}
              initialQuery={query}
              filters={searchFilters}
              variant="sidebar"
              inputId="sidebar-catalog-search"
              placeholder="Search parts or SKU..."
            />
            <h2>Browse</h2>
            <div className="filter-group">
              <Link
                className="filter-link"
                href={categoryHref()}
                data-active={!categorySlug}
                scroll={false}
                prefetch={true}
              >
                <span>All parts</span>
              </Link>
              {categories.map((entry) => (
                <Link
                  key={entry.id}
                  className="filter-link"
                  href={categoryHref(entry.slug)}
                  data-active={entry.slug === categorySlug}
                  scroll={false}
                  prefetch={true}
                >
                  <span>{entry.name}</span>
                </Link>
              ))}
            </div>

            {hasPartialVehicle ? (
              <div className="alert alert-warning" style={{ marginBottom: 16 }}>
                <span>Complete make, model, and year to check fitment.</span>
              </div>
            ) : null}

            <FitmentFinder
              vehicles={catalog.vehicles}
              redirectPath="/products"
              title={vehicle ? "Change vehicle" : "Fitment finder"}
            />
          </div>
        </aside>

        <section aria-label="Products">
          <div className="catalog-toolbar">
            <CatalogSearchAutocomplete
              items={searchItems}
              initialQuery={query}
              filters={searchFilters}
              variant="toolbar"
              inputId="catalog-search"
              placeholder="Search name or SKU"
            />
          </div>

          {vehicle || query.trim() ? (
            <div className="catalog-toolbar" style={{ marginBottom: 14 }}>
              <div className="flex flex-wrap items-center gap-2">
                {vehicle ? (
                  <Link
                    className={`button button-sm ${compatibleOnly ? "button-primary" : "button-secondary"}`}
                    href={compatibleHref()}
                    scroll={false}
                    prefetch={true}
                  >
                    {compatibleOnly ? "Showing compatible only" : "Show compatible only"}
                  </Link>
                ) : null}
                {query.trim() ? (
                  <Link
                    className="active-search-chip"
                    href={clearSearchHref()}
                    scroll={false}
                    prefetch={true}
                    aria-label={`Cancel search for ${query.trim()} and show all products`}
                  >
                    <span>Search: &ldquo;{query.trim()}&rdquo;</span>
                    <X size={14} aria-hidden="true" />
                  </Link>
                ) : null}
              </div>
              <Link className="link-arrow" href="/products" scroll={false}>
                Clear filters
              </Link>
            </div>
          ) : null}

          {products.length === 0 ? (
            <EmptyState
              title={emptyTitle}
              message={emptyMessage}
              actionLabel="Browse all parts"
              actionHref="/products"
            />
          ) : (
            <ProductGrid
              products={products}
              hrefForProduct={(product) => {
                const next = new URLSearchParams(vehicleParams);
                const value = next.toString();
                return `/products/${product.slug}${value ? `?${value}` : ""}`;
              }}
            />
          )}
        </section>
      </div>
    </div>
  );
}
