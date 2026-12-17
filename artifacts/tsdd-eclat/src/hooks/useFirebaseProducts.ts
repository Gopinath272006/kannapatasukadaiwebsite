// src/hooks/useFirebaseProducts.ts
import { useCatalogCollection } from "./useCatalogCollection";
import type { Product } from "../lib/types";

function mapProduct(data: any): Product {
  return {
    id: data.id,
    name: data.name ?? "",
    price: Number(data.price ?? 0),
    originalPrice: data.originalPrice ? Number(data.originalPrice) : undefined,
    category: data.category ?? "uncategorized",
    brand: data.brand ?? "",
    description: data.description ?? "",
    sizes: Array.isArray(data.sizes)
      ? data.sizes
      : typeof data.sizes === "string"
      ? data.sizes.split(",").map((s: string) => s.trim())
      : [],
    variants: Array.isArray(data.variants)
      ? data.variants
      : Array.isArray(data.sizes)
      ? data.sizes
      : typeof data.sizes === "string"
      ? data.sizes.split(",").map((s: string) => s.trim())
      : ["Single"],
    images: Array.isArray(data.images) ? data.images : data.images ? [data.images] : [],
    image: Array.isArray(data.images) && data.images.length > 0 ? data.images[0] : (data.image || ""),
    weight: data.weight ?? "",
    ingredients: data.ingredients ?? "",
    flavor: data.flavor ?? "",
    servingSuggestion: data.servingSuggestion ?? "",
    allergenInfo: data.allergenInfo ?? "",
    shelfLife: data.shelfLife ?? "",
    isNew: !!data.isNew,
    isBestseller: !!data.isBestseller || !!data.featured,
    isOnSale: !!data.isOnSale,
    inStock: data.inStock === undefined ? true : !!data.inStock,
    featured: !!data.featured,
    colors: Array.isArray(data.colors)
      ? data.colors
      : data.colors
      ? data.colors.split(",").map((c: string) => c.trim())
      : [],
    rating: Number(data.rating ?? 0),
    reviews: Number(data.reviews ?? 0),
    reviewCount: Number(data.reviewCount ?? data.reviews ?? 0),
    badge: data.badge ?? undefined,
    whatsInTheBox: Array.isArray(data.whatsInTheBox) ? data.whatsInTheBox : [],
    youtubeUrl: data.youtubeUrl ?? "",
    youtubeVideoId: data.youtubeVideoId ?? "",
    createdAt: data.createdAt ?? null,
    updatedAt: data.updatedAt ?? null,
    displayOrder: data.displayOrder ?? 0,
    collection: data.collection ?? "",
    material: data.material ?? "",
    fit: data.fit ?? "",
    occasion: data.occasion ?? "",
  } as Product;
}

export default function useFirebaseProducts() {
  const { items, loading, error, retry } = useCatalogCollection<Product>("products", mapProduct);
  return { products: items, loading, error, retry };
}
