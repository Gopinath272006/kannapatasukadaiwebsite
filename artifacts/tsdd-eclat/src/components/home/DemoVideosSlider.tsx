import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, X, Sparkles } from 'lucide-react';
import useFirebaseVideos from '@/hooks/useFirebaseVideos';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';

export default function DemoVideosSlider() {
  const { videos, loading } = useFirebaseVideos();
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true }, [Autoplay({ delay: 5000, stopOnInteraction: false })]);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on('select', () => setCurrent(emblaApi.selectedScrollSnap()));
  }, [emblaApi]);

  const activeVideos = videos.filter(v => v.isActive !== false).sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

  if (!loading && activeVideos.length === 0) return null;

  return (
    <section className="pt-4 pb-2 bg-white">
      <div className="max-w-md md:max-w-7xl mx-auto px-3">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-black text-lg text-[#3E4A34] tracking-tight">Demo Videos</h3>
          <span className="text-[10px] uppercase tracking-widest text-[#7A8F63] font-bold">Watch & Learn</span>
        </div>

        {loading ? (
          <div className="relative aspect-[16/9] md:aspect-[21/9] lg:aspect-[24/9] bg-[#F4F6F1] rounded-2xl animate-pulse" />
        ) : (
          <>
            <div className="relative rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition-shadow border border-[#DDE5D3]/50" ref={emblaRef}>
              <div className="flex">
                {activeVideos.map((video) => (
                  <div 
                    key={video.id} 
                    onClick={() => setPlayingVideoId(video.youtubeVideoId || video.videoId || null)}
                    className="flex-none w-full relative aspect-[16/9] md:aspect-[21/9] lg:aspect-[24/9] bg-black overflow-hidden flex items-center justify-center cursor-pointer group"
                  >
                    {video.thumbnailUrl || video.thumbnail ? (
                      <img
                        src={video.thumbnailUrl || video.thumbnail}
                        alt={video.title}
                        className="w-full h-full object-cover object-center opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-transform duration-700"
                      />
                    ) : (
                      <div className="w-full h-full bg-[#3E4A34]" />
                    )}

                    {/* Centered Play Button */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-16 h-16 md:w-20 md:h-20 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/40 group-hover:bg-white/40 group-hover:scale-110 transition-all shadow-2xl">
                        <Play className="w-8 h-8 md:w-10 md:h-10 text-white ml-2" fill="currentColor" />
                      </div>
                    </div>

                    {/* Top Left Badge */}
                    {video.badgeText && (
                      <div className="absolute top-4 left-4 md:top-6 md:left-6 z-20">
                        <div className="bg-[#F05A61] text-white text-[10px] md:text-sm tracking-wider font-bold px-3 py-1 md:px-4 md:py-1.5 rounded shadow-sm uppercase">
                          {video.badgeText}
                        </div>
                      </div>
                    )}
                    
                    {/* Bottom Right Duration */}
                    {video.duration && (
                      <div className="absolute bottom-4 right-4 md:bottom-6 md:right-6 z-20">
                        <div className="bg-black/70 backdrop-blur-sm text-white text-[10px] md:text-xs font-bold px-2.5 py-1 md:px-3 md:py-1.5 rounded">
                          {video.duration}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-center gap-1.5 mt-3 mb-2">
              {activeVideos.map((_, i) => (
                <div key={i} onClick={() => emblaApi?.scrollTo(i)} className={`h-1.5 rounded-full transition-all cursor-pointer ${i === current ? 'w-4 bg-[#3E4A34]' : 'w-1.5 bg-[#DDE5D3]'}`} />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Video Player Modal */}
      <AnimatePresence>
        {playingVideoId && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-md flex items-center justify-center p-4 md:p-8"
            onClick={() => setPlayingVideoId(null)}
          >
            <button 
              onClick={() => setPlayingVideoId(null)} 
              className="absolute top-4 right-4 md:top-8 md:right-8 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors"
            >
              <X className="w-6 h-6 md:w-8 md:h-8" />
            </button>
            
            <motion.div 
              initial={{ scale: 0.95, y: 20 }} 
              animate={{ scale: 1, y: 0 }} 
              exit={{ scale: 0.95, y: 20 }}
              className="w-full max-w-4xl aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl relative"
              onClick={e => e.stopPropagation()}
            >
              <iframe
                width="100%"
                height="100%"
                src={`https://www.youtube.com/embed/${playingVideoId}?autoplay=1&rel=0`}
                title="YouTube video player"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 w-full h-full"
              ></iframe>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
