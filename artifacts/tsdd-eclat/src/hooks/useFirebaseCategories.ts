// src/hooks/useFirebaseCategories.ts
import { useCatalogCollection } from "./useCatalogCollection";
import type { Category } from "../lib/types";

function mapCategory(data: any): Category {
  return {
    ...data,
    id: data.id,
    name: data.name ?? "",
    slug: data.slug ?? "",
    image: data.image ?? undefined,
    description: data.description ?? "",
    count: data.count ?? 0,
    displayOrder: data.displayOrder ?? 0,
  } as Category;
}

export default function useFirebaseCategories() {
  const { items, loading, error, retry } = useCatalogCollection<Category>("categories", mapCategory);
  return { categories: items, loading, error, retry };
}
