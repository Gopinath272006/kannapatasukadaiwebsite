import { useCatalogCollection } from "./useCatalogCollection";
import type { Banner } from "../lib/types";

export default function useFirebaseBanners() {
  const { items, loading } = useCatalogCollection<Banner>("banners");
  return { banners: items, loading };
}
