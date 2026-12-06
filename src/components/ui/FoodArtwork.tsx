import type { MenuCategory } from '../../types';
import { cn } from '../../utils';

export interface FoodArtworkProps {
  category: MenuCategory;
  name?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const CATEGORY_GRADIENTS: Record<MenuCategory, string> = {
  Burgers: 'from-amber-100 via-orange-50 to-orange-100/80',
  'Wraps & Rolls': 'from-emerald-50 via-amber-50 to-orange-50',
  'Loaded Fries': 'from-yellow-100 via-amber-50 to-orange-100/70',
  'Wings & Sides': 'from-rose-100 via-orange-50 to-amber-100/80',
  Beverages: 'from-cyan-100 via-teal-50 to-emerald-100/80',
  Deals: 'from-orange-100 via-rose-50 to-amber-100',
};

const SIZE_CLASSES = {
  sm: 'h-10 w-10 rounded-xl p-1.5',
  md: 'h-16 w-16 rounded-2xl p-2.5',
  lg: 'h-24 w-full rounded-xl p-3',
};

export function FoodArtwork({
  category,
  size = 'md',
  className,
}: FoodArtworkProps) {
  return (
    <div
      className={cn(
        'bg-gradient-to-br flex items-center justify-center shrink-0 border border-black/5',
        CATEGORY_GRADIENTS[category],
        SIZE_CLASSES[size],
        className,
      )}
    >
      {category === 'Burgers' && (
        <svg viewBox="0 0 64 64" className="h-full w-full drop-shadow-xs">
          {/* Top Sesame Bun */}
          <path d="M12 28C12 16 20 10 32 10C44 10 52 16 52 28H12Z" fill="#F59E0B" />
          <ellipse cx="24" cy="18" rx="2" ry="1.2" fill="#FEF3C7" />
          <ellipse cx="34" cy="15" rx="2" ry="1.2" fill="#FEF3C7" />
          <ellipse cx="42" cy="20" rx="2" ry="1.2" fill="#FEF3C7" />
          {/* Lettuce */}
          <path
            d="M10 30C14 27 18 33 22 30C26 27 30 33 34 30C38 27 42 33 46 30C50 27 54 31 54 31L52 34H12L10 30Z"
            fill="#16A34A"
          />
          {/* Cheese */}
          <path d="M13 34H51L46 40L32 36L18 40L13 34Z" fill="#FACC15" />
          {/* Crispy Patty */}
          <rect x="11" y="37" width="42" height="9" rx="4.5" fill="#9A3412" />
          {/* Bottom Bun */}
          <path d="M13 47H51C51 52 46 55 32 55C18 55 13 52 13 47Z" fill="#D97706" />
        </svg>
      )}

      {category === 'Wraps & Rolls' && (
        <svg viewBox="0 0 64 64" className="h-full w-full drop-shadow-xs">
          <g transform="rotate(-20 32 32)">
            <rect x="18" y="12" width="28" height="42" rx="10" fill="#FDE68A" />
            <path d="M18 28L46 20V38L18 46V28Z" fill="#F59E0B" opacity="0.35" />
            <circle cx="26" cy="16" r="4" fill="#16A34A" />
            <circle cx="34" cy="15" r="4" fill="#EF4444" />
            <circle cx="39" cy="18" r="3.5" fill="#FACC15" />
          </g>
        </svg>
      )}

      {category === 'Loaded Fries' && (
        <svg viewBox="0 0 64 64" className="h-full w-full drop-shadow-xs">
          <rect x="19" y="12" width="5" height="22" rx="2" fill="#FACC15" />
          <rect x="26" y="9" width="5" height="25" rx="2" fill="#FBBF24" />
          <rect x="33" y="11" width="5" height="23" rx="2" fill="#FACC15" />
          <rect x="40" y="14" width="5" height="20" rx="2" fill="#F59E0B" />
          {/* Cup */}
          <path d="M15 28H49L44 54H20L15 28Z" fill="#EA580C" />
          <path d="M19 34H45L43 44H21L19 34Z" fill="#FFF7ED" opacity="0.25" />
        </svg>
      )}

      {category === 'Wings & Sides' && (
        <svg viewBox="0 0 64 64" className="h-full w-full drop-shadow-xs">
          <path
            d="M16 38C16 24 28 16 40 20C48 23 50 32 44 40C38 48 22 48 16 38Z"
            fill="#EA580C"
          />
          <circle cx="46" cy="18" r="5" fill="#FEF3C7" />
          <path d="M22 30C26 24 34 22 40 25" stroke="#FDBA74" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )}

      {category === 'Beverages' && (
        <svg viewBox="0 0 64 64" className="h-full w-full drop-shadow-xs">
          {/* Straw */}
          <path d="M36 10L32 24" stroke="#EA580C" strokeWidth="3.5" strokeLinecap="round" />
          {/* Glass */}
          <path d="M18 20H46L41 54H23L18 20Z" fill="#06B6D4" opacity="0.85" />
          <path d="M20 26H44L41 52H23L20 26Z" fill="#10B981" opacity="0.55" />
          {/* Lime */}
          <circle cx="44" cy="20" r="6" fill="#22C55E" />
          <circle cx="44" cy="20" r="3.5" fill="#BBF7D0" />
        </svg>
      )}

      {category === 'Deals' && (
        <svg viewBox="0 0 64 64" className="h-full w-full drop-shadow-xs">
          <rect x="12" y="24" width="40" height="28" rx="6" fill="#EA580C" />
          <path d="M10 20H54V27H10V20Z" fill="#C2410C" />
          <rect x="28" y="20" width="8" height="32" fill="#FACC15" />
          <circle cx="32" cy="16" r="5" fill="#FACC15" />
        </svg>
      )}
    </div>
  );
}
