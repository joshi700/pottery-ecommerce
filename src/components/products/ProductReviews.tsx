"use client";

import { useState } from "react";
import { Star, User } from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { createClient } from "@/lib/supabase/client";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

interface Review {
  id: string;
  rating: number;
  title: string | null;
  comment: string | null;
  created_at: string;
  profiles: {
    full_name: string | null;
    avatar_url: string | null;
  } | null;
}

interface ProductReviewsProps {
  productId: string;
  reviews: Review[];
  averageRating: number;
}

export default function ProductReviews({
  productId,
  reviews,
  averageRating,
}: ProductReviewsProps) {
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const { user } = useAuthStore();
  const supabase = createClient();

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSubmitting(true);
    setError("");

    try {
      const { error: insertError } = await supabase.from("reviews").insert({
        product_id: productId,
        user_id: user.id,
        rating,
        title: title || null,
        comment: comment || null,
        is_approved: false,
      });

      if (insertError) throw insertError;

      setSuccess(true);
      setShowForm(false);
      setTitle("");
      setComment("");
      setRating(5);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit review");
    } finally {
      setIsSubmitting(false);
    }
  };

  const ratingDistribution = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
    percentage:
      reviews.length > 0
        ? (reviews.filter((r) => r.rating === star).length / reviews.length) *
          100
        : 0,
  }));

  return (
    <section className="mt-16 border-t border-earth-200 pt-12">
      <h2 className="section-title mb-8">Customer Reviews</h2>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Review Summary */}
        <div className="bg-earth-50 rounded-xl p-6">
          <div className="text-center mb-6">
            <div className="text-5xl font-bold text-earth-900">
              {averageRating.toFixed(1)}
            </div>
            <div className="flex justify-center my-2">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-5 h-5 ${
                    i < Math.round(averageRating)
                      ? "text-yellow-400 fill-yellow-400"
                      : "text-earth-300"
                  }`}
                />
              ))}
            </div>
            <p className="text-earth-600">Based on {reviews.length} reviews</p>
          </div>

          {/* Rating Distribution */}
          <div className="space-y-2">
            {ratingDistribution.map(({ star, count, percentage }) => (
              <div key={star} className="flex items-center gap-2">
                <span className="w-12 text-sm text-earth-600">
                  {star} star
                </span>
                <div className="flex-grow h-2 bg-earth-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-yellow-400 rounded-full"
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
                <span className="w-8 text-sm text-earth-500">{count}</span>
              </div>
            ))}
          </div>

          {/* Write Review Button */}
          {user && !showForm && (
            <Button
              onClick={() => setShowForm(true)}
              variant="outline"
              className="w-full mt-6"
            >
              Write a Review
            </Button>
          )}

          {!user && (
            <p className="text-center text-earth-500 text-sm mt-6">
              Please sign in to write a review
            </p>
          )}
        </div>

        {/* Reviews List */}
        <div className="lg:col-span-2 space-y-6">
          {/* Review Form */}
          {showForm && (
            <div className="bg-white border border-earth-200 rounded-xl p-6 animate-fade-in">
              <h3 className="font-semibold text-earth-900 mb-4">
                Write Your Review
              </h3>

              {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmitReview} className="space-y-4">
                {/* Star Rating */}
                <div>
                  <label className="block text-sm font-medium text-earth-700 mb-2">
                    Rating
                  </label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="p-1"
                      >
                        <Star
                          className={`w-8 h-8 transition-colors ${
                            star <= rating
                              ? "text-yellow-400 fill-yellow-400"
                              : "text-earth-300 hover:text-yellow-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <Input
                  label="Review Title (optional)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Summarize your experience"
                />

                <div>
                  <label className="block text-sm font-medium text-earth-700 mb-1">
                    Your Review
                  </label>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Tell us about your experience with this product"
                    rows={4}
                    className="w-full px-4 py-2 border border-earth-300 rounded-lg focus:ring-2 focus:ring-terracotta-500 focus:border-transparent outline-none transition-all duration-200 bg-white"
                  />
                </div>

                <div className="flex gap-3">
                  <Button type="submit" isLoading={isSubmitting}>
                    Submit Review
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setShowForm(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="bg-green-50 text-green-600 p-4 rounded-lg">
              Thank you for your review! It will be visible after approval.
            </div>
          )}

          {/* Reviews */}
          {reviews.length > 0 ? (
            reviews.map((review) => (
              <div
                key={review.id}
                className="border-b border-earth-100 pb-6 last:border-0"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-earth-200 flex items-center justify-center flex-shrink-0">
                    <User className="w-5 h-5 text-earth-500" />
                  </div>
                  <div className="flex-grow">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-earth-900">
                        {review.profiles?.full_name || "Anonymous"}
                      </span>
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < review.rating
                                ? "text-yellow-400 fill-yellow-400"
                                : "text-earth-300"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    {review.title && (
                      <h4 className="font-medium text-earth-800 mb-1">
                        {review.title}
                      </h4>
                    )}
                    {review.comment && (
                      <p className="text-earth-600">{review.comment}</p>
                    )}
                    <p className="text-sm text-earth-400 mt-2">
                      {new Date(review.created_at).toLocaleDateString("en-IN", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-earth-500">
              No reviews yet. Be the first to review this product!
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
