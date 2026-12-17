// src/hooks/useFirebaseOffers.ts
import { useCatalogCollection } from "./useCatalogCollection";
import type { Offer } from "../lib/types";

const useFirebaseOffers = () => {
  const { items, loading } = useCatalogCollection<Offer>("offers");
  return { offers: items, loading };
};

export default useFirebaseOffers;
