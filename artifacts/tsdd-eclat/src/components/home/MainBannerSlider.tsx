import { useState, useEffect } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { Link } from 'wouter';
import useFirebaseBanners from '@/hooks/useFirebaseBanners';

export default function MainBannerSlider() {
  const { banners, loading } = useFirebaseBanners();
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true }, [Autoplay({ delay: 5000, stopOnInteraction: false })]);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on('select', () => setCurrent(emblaApi.selectedScrollSnap()));
  }, [emblaApi]);

  const activeBanners = banners?.filter(b => b.isActive) || [];

  if (loading) {
    return (
      <div className="w-full bg-[#F4F6F1] aspect-[4/5] md:aspect-[21/9] animate-pulse" />
    );
  }

  if (activeBanners.length === 0) {
    return null;
  }

  return (
    <div className="w-full bg-white relative">
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex">
          {activeBanners.map((banner) => (
            <div key={banner.id} className="flex-none w-full relative">
              {banner.link ? (
                <Link href={banner.link} className="block w-full h-full">
                  <picture>
                    <source media="(min-width: 768px)" srcSet={banner.desktopImageUrl} />
                    <img 
                      src={banner.mobileImageUrl || banner.desktopImageUrl} 
                      alt="Banner" 
                      className="w-full object-cover aspect-[4/5] md:aspect-[21/9]"
                    />
                  </picture>
                </Link>
              ) : (
                <picture>
                  <source media="(min-width: 768px)" srcSet={banner.desktopImageUrl} />
                  <img 
                    src={banner.mobileImageUrl || banner.desktopImageUrl} 
                    alt="Banner" 
                    className="w-full object-cover aspect-[4/5] md:aspect-[21/9]"
                  />
                </picture>
              )}
            </div>
          ))}
        </div>
      </div>

      {activeBanners.length > 1 && (
        <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2 z-10">
          {activeBanners.map((_, i) => (
            <button
              key={i}
              onClick={() => emblaApi?.scrollTo(i)}
              className={`h-1.5 rounded-full transition-all ${
                i === current ? 'w-6 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'
              }`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
