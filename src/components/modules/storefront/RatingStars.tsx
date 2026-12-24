'use client';

import { Star, StarHalf } from 'lucide-react';

interface RatingStarsProps {
  rating: number;
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'h-3 w-3',
  md: 'h-4 w-4',
  lg: 'h-5 w-5',
};

export function RatingStars({
  rating = 0,
  size = 'md',
  showText = false,
  className,
}: RatingStarsProps) {
  const fullStars = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalf ? 1 : 0);

  return (
    <div className={['flex items-center gap-1', className].filter(Boolean).join(' ')}>
      {[...Array(fullStars)].map((_, i) => (
        <Star key={i} className={SIZE_CLASSES[size]} fill="currentColor" />
      ))}
      {hasHalf && <StarHalf className={SIZE_CLASSES[size]} fill="currentColor" />}
      {[...Array(emptyStars)].map((_, i) => (
        <Star
          key={`empty-${i}`}
          className={SIZE_CLASSES[size]}
          fill="none"
          stroke="currentColor"
        />
      ))}
      {showText && (
        <span className="ml-1 text-xs text-muted-foreground">({rating.toFixed(1)})</span>
      )}
    </div>
  );
}
