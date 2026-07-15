import { useState } from 'react';
import { MenuItem } from '@workspace/api-client-react';
import { StarRating } from '@/components/star-rating';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

interface MenuItemCardProps {
  item: MenuItem;
  onViewDetails: (item: MenuItem) => void;
}

export function MenuItemCard({ item, onViewDetails }: MenuItemCardProps) {
  const fallbackImages: Record<string, string> = {
    'pastries': '/attached_assets/generated_images/pastries.jpg',
    'breads': '/attached_assets/generated_images/breads.jpg',
    'bread': '/attached_assets/generated_images/breads.jpg',
    'cakes': '/attached_assets/generated_images/cakes.jpg',
    'cake': '/attached_assets/generated_images/cakes.jpg',
    'cookies': '/attached_assets/generated_images/cookies.jpg',
    'cookies & biscuits': '/attached_assets/generated_images/cookies.jpg',
    'arabic sweets': '/attached_assets/generated_images/arabic-sweets.jpg',
    'arabic-sweets': '/attached_assets/generated_images/arabic-sweets.jpg',
  };

  const getFallbackImage = () => {
    const categorySlug = item.categoryName.toLowerCase();
    return fallbackImages[categorySlug] || '/attached_assets/generated_images/pastries.jpg';
  };

  return (
    <div
      className="group bg-card border border-card-border rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer"
      onClick={() => onViewDetails(item)}
      data-testid={`card-menu-item-${item.id}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <img
          src={item.imageUrl || getFallbackImage()}
          alt={item.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          data-testid={`img-item-${item.id}`}
        />
        {item.isFeatured && (
          <Badge className="absolute top-3 right-3 bg-primary text-primary-foreground" data-testid="badge-featured">
            Featured
          </Badge>
        )}
        {!item.isAvailable && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <Badge variant="secondary" className="text-sm" data-testid="badge-unavailable">
              Currently Unavailable
            </Badge>
          </div>
        )}
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-2">
          <h3 className="font-serif text-xl font-semibold text-foreground group-hover:text-primary transition-colors" data-testid={`text-item-name-${item.id}`}>
            {item.name}
          </h3>
          <span className="font-bold text-primary text-lg whitespace-nowrap" data-testid={`text-price-${item.id}`}>
            ${item.price.toFixed(2)}
          </span>
        </div>

        <p className="text-muted-foreground text-sm mb-3 line-clamp-2" data-testid={`text-description-${item.id}`}>
          {item.description}
        </p>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <StarRating rating={item.averageRating} readonly size="sm" />
            <span className="text-sm text-muted-foreground" data-testid={`text-rating-count-${item.id}`}>
              ({item.ratingCount})
            </span>
          </div>
          <Badge variant="outline" className="text-xs" data-testid={`badge-category-${item.id}`}>
            {item.categoryName}
          </Badge>
        </div>
      </div>
    </div>
  );
}
