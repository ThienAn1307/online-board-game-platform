import React, { useState, useEffect } from "react";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import ReviewHeader from "./reviews/ReviewHeader";
import ReviewForm from "./reviews/ReviewForm";
import ReviewCard from "./reviews/ReviewCard";
import { toast } from "sonner";
import api from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";

const ITEMS_PER_PAGE = 2; // Keep as per existing design, or adjust if API pagination is different

/**
 * Reviews Component
 *
 * Displays a list of user reviews fetched from the API for a specific game.
 *
 * @param {Object} props
 * @param {string} props.gameId - The unique identifier for the game (e.g. 'gomoku5').
 * @param {function} [props.onAddReview] - Optional callback after review is added (e.g. to refresh parent).
 * @param {React.ReactNode} [props.headerAction] - Optional action element to render in header (e.g. close button).
 */
const Reviews = ({ gameId, onAddReview, onWritingStateChange }) => {
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [isWritingReview, setIsWritingReview] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Computed total pages based on frontend pagination of API results
  // Ideally, the API handles pagination, but for now we'll fetch paginated data from API directly
  // or handle client-side if we fetch all. The API supports pagination.
  // The API response returns `pagination.total_pages`. we can use that.
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    if (!gameId) return;

    const fetchReviews = async () => {
      setLoading(true);
      try {
        const response = await api.get(
          `/games/${gameId}/reviews?page=${currentPage}&limit=${ITEMS_PER_PAGE}`,
        );
        setReviews(response.data.reviews || []);
        if (response.data.pagination) {
          setTotalPages(response.data.pagination.total_pages);
          setTotalReviews(response.data.pagination.total);
        }

        // Fetch rating summary separately if not included in reviews response
        const ratingResponse = await api.get(`/games/${gameId}/rating`);
        if (ratingResponse.data) {
          setAverageRating(ratingResponse.data.average_rating || 0);
          if (!response.data.pagination) {
            // Fallback if pagination doesn't give total
            setTotalReviews(ratingResponse.data.total_reviews || 0);
          }
        }
      } catch (err) {
        console.error("Failed to fetch reviews:", err);
        setError("Failed to load reviews.");
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, [gameId, currentPage]);

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  const handleSetIsWritingReview = (isWriting) => {
    setIsWritingReview(isWriting);
    if (onWritingStateChange) {
      onWritingStateChange(isWriting);
    }
  };

  const handleAddReviewSubmit = async (reviewData) => {
    try {
      await api.post(`/games/${gameId}/reviews`, {
        rating: reviewData.rating,
        comment: reviewData.text, // Backend expects 'comment', frontend form uses 'text'
        title: "Player Review", // Default title if not provided by form
      });

      toast.success("Review posted successfully!");
      handleSetIsWritingReview(false);

      // Refresh reviews
      const response = await api.get(
        `/games/${gameId}/reviews?page=1&limit=${ITEMS_PER_PAGE}`,
      );
      setReviews(response.data.reviews || []);
      if (response.data.pagination) {
        setTotalPages(response.data.pagination.total_pages);
        setTotalReviews(response.data.pagination.total);
      }
      // Refresh rating
      const ratingResponse = await api.get(`/games/${gameId}/rating`);
      setAverageRating(ratingResponse.data.average_rating || 0);

      // Reset to first page to see the new review
      setCurrentPage(1);

      if (onAddReview) {
        onAddReview();
      }
    } catch (err) {
      console.error("Failed to post review:", err);
      toast.error(
        err.response?.data?.message ||
          "Failed to post review. You may have already reviewed this game.",
      );
    }
  };

  if (loading && reviews.length === 0) {
    return (
      <div className="w-[750px] h-[477px] bg-white dark:bg-zinc-900 p-8 px-16 rounded-3xl text-zinc-900 dark:text-white font-sans shadow-sm">
        {/* Header Skeleton */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-6">
          <div>
            <Skeleton className="h-4 w-32 mb-2" />
            <Skeleton className="h-8 w-48" />
          </div>
          <Skeleton className="h-[72px] w-[300px] rounded-xl" />
        </div>

        {/* Reviews Grid Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="p-6 rounded-2xl bg-secondary/20 border border-border/50"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div>
                    <Skeleton className="h-4 w-24 mb-1" />
                    <Skeleton className="h-3 w-16" />
                  </div>
                </div>
                <Skeleton className="h-4 w-20" />
              </div>
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white dark:bg-zinc-900 p-8 px-16 rounded-3xl text-zinc-900 dark:text-white font-sans shadow-sm">
      <ReviewHeader
        averageRating={averageRating}
        totalReviews={totalReviews}
        isWritingReview={isWritingReview}
        setIsWritingReview={handleSetIsWritingReview}
      />

      <div
        className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-in-out ${
          isWritingReview
            ? "grid-rows-[1fr] opacity-100 mb-8"
            : "grid-rows-[0fr] opacity-0 mb-0"
        }`}
      >
        <div className="overflow-hidden">
          <ReviewForm
            onAddReview={handleAddReviewSubmit}
            onClose={() => handleSetIsWritingReview(false)}
          />
        </div>
      </div>

      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
          !isWritingReview
            ? "grid-rows-[1fr] opacity-100"
            : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          {/* Reviews Grid */}
          {reviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              {reviews.map((review) => (
                <ReviewCard
                  key={review.id}
                  review={{
                    id: review.id,
                    name:
                      review.user?.display_name ||
                      review.username ||
                      "Anonymous",
                    time: new Date(review.created_at).toLocaleDateString(), // Format date
                    avatar: review.user?.avatar_url || "",
                    fallback: (
                      review.user?.display_name ||
                      review.username ||
                      "A"
                    )
                      .substring(0, 2)
                      .toUpperCase(),
                    rating: review.rating,
                    text: review.comment || "",
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              No reviews yet. Be the first to add one!
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <Pagination className="text-foreground">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      handlePageChange(currentPage - 1);
                    }}
                    className={
                      currentPage === 1
                        ? "pointer-events-none opacity-50"
                        : "cursor-pointer"
                    }
                  />
                </PaginationItem>

                {Array.from({ length: totalPages }).map((_, i) => (
                  <PaginationItem key={i + 1}>
                    <PaginationLink
                      href="#"
                      isActive={currentPage === i + 1}
                      onClick={(e) => {
                        e.preventDefault();
                        handlePageChange(i + 1);
                      }}
                      className="border-transparent hover:bg-secondary"
                    >
                      {i + 1}
                    </PaginationLink>
                  </PaginationItem>
                ))}

                <PaginationItem>
                  <PaginationNext
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      handlePageChange(currentPage + 1);
                    }}
                    className={
                      currentPage === totalPages
                        ? "pointer-events-none opacity-50"
                        : "cursor-pointer"
                    }
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reviews;
