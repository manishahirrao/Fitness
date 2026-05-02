import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Star, FileText } from 'lucide-react';

export const metadata = {
  title: 'My Reviews | Stuti Creation Fitness',
  description: 'View and manage your product reviews',
};

export default async function ReviewsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?redirect=/account/reviews');
  }

  // Fetch user's reviews
  const { data: reviews, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  const reviewsList = reviews || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-1">My Reviews</h2>
            <p className="text-muted-foreground">
              View and manage your product reviews
            </p>
          </div>
          <FileText className="w-12 h-12 text-gray-300" />
        </div>
      </div>

      {/* Reviews List */}
      {reviewsList.length === 0 ? (
        // Empty State
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <Star className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-semibold mb-2">No reviews yet</h3>
          <p className="text-muted-foreground mb-6">
            You haven't written any reviews yet. Purchase products and share your experience!
          </p>
          <Button asChild>
            <a href="/">Start Shopping</a>
          </Button>
        </div>
      ) : (
        // Reviews List
        <div className="space-y-4">
          {reviewsList.map((review: any) => (
            <div key={review.id} className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < review.rating
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  {review.title && (
                    <h3 className="font-semibold mb-1">{review.title}</h3>
                  )}
                </div>
                <div className="flex gap-2">
                  {review.is_verified_purchase && (
                    <Badge variant="default" className="text-xs">
                      Verified Purchase
                    </Badge>
                  )}
                  <Badge
                    variant={review.is_approved ? 'default' : 'secondary'}
                    className="text-xs"
                  >
                    {review.is_approved ? 'Approved' : 'Pending'}
                  </Badge>
                </div>
              </div>

              {review.body && (
                <p className="text-sm text-muted-foreground mb-3">{review.body}</p>
              )}

              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  {new Date(review.created_at).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
                {review.helpful_count > 0 && (
                  <span>{review.helpful_count} people found this helpful</span>
                )}
              </div>

              {review.admin_reply && (
                <div className="mt-4 pt-4 border-t bg-gray-50 -mx-6 -mb-6 px-6 py-4 rounded-b-lg">
                  <p className="text-sm font-medium mb-1">Store Response:</p>
                  <p className="text-sm text-muted-foreground">{review.admin_reply}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
