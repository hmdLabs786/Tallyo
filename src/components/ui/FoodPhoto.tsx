import { useState } from 'react';
import { cn } from '../../utils';

export interface FoodPhotoProps {
  src?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
}

const KEYWORD_PHOTOS: [string, string][] = [
  ['zinger', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=85'],
  ['beef', 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=600&q=85'],
  ['burger', 'https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=600&q=85'],
  ['roll', 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=600&q=85'],
  ['wrap', 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=600&q=85'],
  ['loaded fries', 'https://images.unsplash.com/photo-1585109649139-366815a0d713?auto=format&fit=crop&w=600&q=85'],
  ['fries', 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=85'],
  ['wings', 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&w=600&q=85'],
  ['tenders', 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=600&q=85'],
  ['margarita', 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=85'],
  ['drink', 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=600&q=85'],
  ['deal', 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=600&q=85'],
  ['box', 'https://images.unsplash.com/photo-1551782450-a2132b4ba21d?auto=format&fit=crop&w=600&q=85'],
];

const DEFAULT_FOOD_PHOTO =
  'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=85';

function resolvePhotoUrl(src: string | undefined, alt: string): string {
  if (src && src.startsWith('http')) return src;
  const lower = alt.toLowerCase();
  for (const [keyword, url] of KEYWORD_PHOTOS) {
    if (lower.includes(keyword)) return url;
  }
  return DEFAULT_FOOD_PHOTO;
}

export function FoodPhoto({ src, alt, className, imgClassName }: FoodPhotoProps) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  const resolvedSrc = resolvePhotoUrl(src, alt);
  const initials = alt
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  if (error) {
    return (
      <div
        className={cn(
          'bg-gradient-to-br from-[#FF6B4A]/20 via-amber-100 to-orange-100 flex items-center justify-center text-[#E85334] font-display font-bold text-sm select-none',
          className,
        )}
      >
        {initials}
      </div>
    );
  }

  return (
    <div className={cn('relative overflow-hidden bg-stone-100', className)}>
      {!loaded && (
        <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-stone-100 to-orange-50" />
      )}
      <img
        src={resolvedSrc}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => setError(true)}
        className={cn(
          'h-full w-full object-cover transition-all duration-300 group-hover:scale-105',
          loaded ? 'opacity-100' : 'opacity-0',
          imgClassName,
        )}
      />
    </div>
  );
}
