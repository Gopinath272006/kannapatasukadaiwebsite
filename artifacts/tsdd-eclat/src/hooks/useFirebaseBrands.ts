// src/hooks/useFirebaseBrands.ts
import { useCatalogCollection } from "./useCatalogCollection";
import type { Brand } from "../lib/types";

function mapBrand(data: any): Brand {
  return {
    ...data,
    id: data.id,
    name: data.name ?? "",
    slug: data.slug ?? "",
    tagline: data.tagline ?? "",
    image: data.image ?? undefined,
    bg: data.bg ?? "#EEF2E8",
    displayOrder: data.displayOrder ?? 0,
  } as Brand;
}

export default function useFirebaseBrands() {
  const { items, loading, error, retry } = useCatalogCollection<Brand>("brands", mapBrand);
  return { brands: items, loading, error, retry };
}
