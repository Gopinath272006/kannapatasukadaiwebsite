// src/hooks/useFirebaseAnnouncements.ts
import { useCatalogCollection } from "./useCatalogCollection";
import type { Announcement } from "../lib/types";

const useFirebaseAnnouncements = () => {
  const { items, loading } = useCatalogCollection<Announcement>("announcements");
  return { announcements: items, loading };
};

export default useFirebaseAnnouncements;
