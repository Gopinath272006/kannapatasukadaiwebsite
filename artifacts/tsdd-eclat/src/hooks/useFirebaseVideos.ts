// src/hooks/useFirebaseVideos.ts
import { useCatalogCollection } from "./useCatalogCollection";
import type { TestingVideo } from "../lib/types";

function mapVideo(data: any): TestingVideo {
  return {
    id: data.id,
    title: data.title ?? "",
    youtubeUrl: data.youtubeUrl ?? "",
    youtubeVideoId: data.youtubeVideoId ?? data.videoId ?? "",
    videoId: data.videoId ?? "",
    thumbnailUrl: data.thumbnailUrl ?? data.thumbnail ?? "",
    thumbnail: data.thumbnail ?? "",
    duration: data.duration ?? "",
    badgeText: data.badgeText ?? "",
    highlightText: data.highlightText ?? "",
    isActive: data.isActive !== false,
    displayOrder: data.displayOrder ?? 0,
    startDate: data.startDate ?? "",
    endDate: data.endDate ?? "",
    createdAt: data.createdAt ?? null,
    updatedAt: data.updatedAt ?? null,
  } as TestingVideo;
}

export default function useFirebaseVideos() {
  const { items, loading, error, retry } = useCatalogCollection<TestingVideo>("testingVideos", mapVideo);
  return { videos: items, loading, error, retry };
}
