import { useState } from 'react';
import { MenuItem, useGetMenuItemRatings, useCreateRating } from '@workspace/api-client-react';
import { StarRating } from '@/components/star-rating';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { getListMenuItemsQueryKey, getGetMenuSummaryQueryKey } from '@workspace/api-client-react';

interface MenuItemDetailProps {
  item: MenuItem;
}

export function MenuItemDetail({ item }: MenuItemDetailProps) {
  const [stars, setStars] = useState(5);
  const [reviewerName, setReviewerName] = useState('');
  const [comment, setComment] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: ratings, isLoading: ratingsLoading } = useGetMenuItemRatings(item.id);
  const createRating = useCreateRating();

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

  const handleSubmitRating = async () => {
    createRating.mutate(
      {
        data: {
          menuItemId: item.id,
          stars,
          reviewerName: reviewerName.trim() || undefined,
          comment: comment.trim() || undefined,
        },
      },
      {
        onSuccess: () => {
          toast({
            title: 'Rating submitted',
            description: 'Thank you for your feedback!',
          });
          setReviewerName('');
          setComment('');
          setStars(5);
          queryClient.invalidateQueries({ queryKey: getListMenuItemsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetMenuSummaryQueryKey() });
        },
        onError: () => {
          toast({
            title: 'Error',
            description: 'Failed to submit rating. Please try again.',
            variant: 'destructive',
          });
        },
      }
    );
  };

  return (
    <div className="grid md:grid-cols-2 gap-8" data-testid={`detail-item-${item.id}`}>
      <div className="space-y-4">
        <div className="relative aspect-square rounded-xl overflow-hidden bg-muted">
          <img
            src={item.imageUrl || getFallbackImage()}
            alt={item.name}
            className="w-full h-full object-cover"
            data-testid={`img-detail-${item.id}`}
          />
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <div className="flex items-start justify-between gap-4 mb-2">
            <h2 className="font-serif text-3xl font-bold text-foreground" data-testid={`text-detail-name-${item.id}`}>
              {item.name}
            </h2>
            <span className="font-bold text-primary text-2xl whitespace-nowrap" data-testid={`text-detail-price-${item.id}`}>
              ${item.price.toFixed(2)}
            </span>
          </div>
          <div className="flex items-center gap-3 mb-4">
            <Badge variant="outline" data-testid={`badge-detail-category-${item.id}`}>{item.categoryName}</Badge>
            {item.isFeatured && <Badge className="bg-primary text-primary-foreground" data-testid="badge-detail-featured">Featured</Badge>}
            {!item.isAvailable && <Badge variant="secondary" data-testid="badge-detail-unavailable">Unavailable</Badge>}
          </div>
          <p className="text-muted-foreground leading-relaxed" data-testid={`text-detail-description-${item.id}`}>
            {item.description}
          </p>
        </div>

        <div className="border-t border-border pt-6">
          <h3 className="font-serif text-xl font-semibold mb-3">Rate this item</h3>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <StarRating rating={stars} onRate={setStars} size="lg" />
              <span className="text-sm text-muted-foreground">{stars} star{stars !== 1 ? 's' : ''}</span>
            </div>
            <Input
              placeholder="Your name (optional)"
              value={reviewerName}
              onChange={(e) => setReviewerName(e.target.value)}
              data-testid="input-reviewer-name"
            />
            <Textarea
              placeholder="Share your thoughts (optional)"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              data-testid="input-comment"
            />
            <Button
              onClick={handleSubmitRating}
              disabled={createRating.isPending}
              className="w-full"
              data-testid="button-submit-rating"
            >
              {createRating.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Submit Rating
            </Button>
          </div>
        </div>

        <div className="border-t border-border pt-6">
          <h3 className="font-serif text-xl font-semibold mb-4">
            Customer Reviews ({item.ratingCount})
          </h3>
          {ratingsLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : ratings && ratings.length > 0 ? (
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {ratings.map((rating) => (
                <div key={rating.id} className="border-b border-border pb-4 last:border-0" data-testid={`review-${rating.id}`}>
                  <div className="flex items-center justify-between mb-2">
                    <StarRating rating={rating.stars} readonly size="sm" />
                    <span className="text-xs text-muted-foreground" data-testid={`text-review-date-${rating.id}`}>
                      {new Date(rating.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  {rating.reviewerName && (
                    <p className="font-medium text-sm mb-1" data-testid={`text-reviewer-${rating.id}`}>{rating.reviewerName}</p>
                  )}
                  {rating.comment && (
                    <p className="text-sm text-muted-foreground" data-testid={`text-review-comment-${rating.id}`}>{rating.comment}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm" data-testid="text-no-reviews">No reviews yet. Be the first to rate this item!</p>
          )}
        </div>
      </div>
    </div>
  );
}
