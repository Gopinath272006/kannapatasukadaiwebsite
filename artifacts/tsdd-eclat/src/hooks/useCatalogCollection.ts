import { useCallback, useEffect, useState } from "react";
import {
  fetchStorefrontCatalog,
  type StorefrontCatalogResponse,
} from "../lib/apiClient";

export function useCatalogCollection<T>(
  key: keyof StorefrontCatalogResponse,
  mapItem?: (raw: any) => T,
) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<any>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const retry = useCallback(() => {
    setError(null);
    setLoading(true);
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const load = async (forceRefresh = false) => {
      try {
        setLoading(true);
        setError(null);
        const catalog = await fetchStorefrontCatalog(forceRefresh);
        if (cancelled) return;
        const rawList = Array.isArray(catalog[key]) ? catalog[key] : [];
        setItems(mapItem ? rawList.map(mapItem) : (rawList as T[]));
        setLoading(false);
      } catch (err) {
        if (!cancelled) {
          setError(err);
          setLoading(false);
        }
      }
    };

    load(reloadTick > 0);

    const onUpdated = () => {
      load(true);
    };
    window.addEventListener("eclat:catalog-updated", onUpdated);
    return () => {
      cancelled = true;
      window.removeEventListener("eclat:catalog-updated", onUpdated);
    };
  }, [key, reloadTick]);

  return { items, loading, error, retry };
}
