import React, { useState, use, Suspense } from "react";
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
import ReviewsSkeleton from "./reviews/ReviewsSkeleton";
import ReviewListSkeleton from "./reviews/ReviewListSkeleton";

const ITEMS_PER_PAGE = 2;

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
export const fetchStats = async (gameId) => {
  const ratingRes = await api.get(`/games/${gameId}/rating`);
  return {
    rating: ratingRes.data ? ratingRes.data.average_rating || 0 : 0,
    totalReviewsStats: ratingRes.data ? ratingRes.data.total_reviews || 0 : 0,
  };
};

const fetchReviewsPage = async (gameId, page) => {
  const reviewsRes = await api.get(
    `/games/${gameId}/reviews?page=${page}&limit=${ITEMS_PER_PAGE}`,
  );
  return {
    reviews: reviewsRes.data.reviews || [],
    pagination: reviewsRes.data.pagination || {
      total_pages: 1,
      total: 0,
    },
  };
};

const ReviewList = ({ reviewsPromise, setTotalPages }) => {
  const { reviews, pagination } = use(reviewsPromise);

  // Sync totalPages to parent to keep pagination persistent
  // Using useEffect because we are rendering inside Suspense and updating parent state
  React.useEffect(() => {
    if (pagination && pagination.total_pages) {
      setTotalPages(pagination.total_pages);
    }
  }, [pagination, setTotalPages]);

  return (
    <div className="overflow-hidden flex flex-col h-full">
      {reviews.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {reviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={{
                id: review.id,
                name:
                  review.user?.display_name || review.username || "Anonymous",
                time: new Date(review.created_at).toLocaleDateString(),
                avatar: review.user?.avatar_url || "",
                fallback: (review.user?.display_name || review.username || "A")
                  .substring(0, 2)
                  .toUpperCase(),
                rating: review.rating,
                text: review.comment || "",
                playtime_hours: review.playtime_hours,
              }}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          No reviews yet. Be the first to add one!
        </div>
      )}
    </div>
  );
};

const ReviewsInner = ({
  gameId,
  statsPromise,
  reviewsPromise,
  onAddReview,
  onWritingStateChange,
  isReviewDialogOpen,
  setIsReviewDialogOpen,
  updatePromise,
  updateStats,
  currentPage,
  setCurrentPage,
}) => {
  const { rating, totalReviewsStats } = use(statsPromise);
  const [totalPages, setTotalPages] = useState(1);

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    updatePromise(page);
  };

  const handleSetIsReviewDialogOpen = (isOpen) => {
    setIsReviewDialogOpen(isOpen);
    if (onWritingStateChange) {
      onWritingStateChange(isOpen);
    }
  };

  const handleAddReviewSubmit = async (reviewData) => {
    try {
      await api.post(`/games/${gameId}/reviews`, {
        rating: reviewData.rating,
        comment: reviewData.text,
        title: "Player Review",
      });

      toast.success("Review posted successfully!");
      handleSetIsReviewDialogOpen(false);

      if (onAddReview) {
        onAddReview();
      }

      // Refresh data
      updatePromise(1);
      updateStats();
      setCurrentPage(1);
    } catch (err) {
      console.error("Failed to post review:", err);
      toast.error(
        err.response?.data?.message ||
          "Failed to post review. You may have already reviewed this game.",
      );
    }
  };

  return (
    <div className="w-[900px] h-[477px] bg-white dark:bg-zinc-900 p-8 px-16 rounded-3xl text-zinc-900 dark:text-white font-sans shadow-sm flex flex-col">
      <ReviewHeader
        averageRating={rating}
        totalReviews={totalReviewsStats}
        isReviewDialogOpen={isReviewDialogOpen}
        setIsReviewDialogOpen={handleSetIsReviewDialogOpen}
      />

      <div
        className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-in-out ${
          isReviewDialogOpen
            ? "grid-rows-[1fr] opacity-100 mb-8"
            : "grid-rows-[0fr] opacity-0 mb-0"
        }`}
      >
        <div className="overflow-hidden">
          <ReviewForm
            onAddReview={handleAddReviewSubmit}
            onClose={() => handleSetIsReviewDialogOpen(false)}
          />
        </div>
      </div>

      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
          !isReviewDialogOpen
            ? "grid-rows-[1fr] opacity-100 flex-1 min-h-0"
            : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="flex flex-col h-full overflow-hidden">
          <div className="flex-1 overflow-hidden min-h-0">
            <Suspense fallback={<ReviewListSkeleton />}>
              <ReviewList
                reviewsPromise={reviewsPromise}
                setTotalPages={setTotalPages}
              />
            </Suspense>
          </div>

          <div className="mt-auto pt-4 shrink-0">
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
    </div>
  );
};

const Reviews = ({ gameId, onAddReview, onWritingStateChange }) => {
  // Stats promise (only updates on new review)
  const [statsPromise, setStatsPromise] = useState(() => fetchStats(gameId));

  // Reviews promise (updates on pagination OR new review)
  const [reviewsPromise, setReviewsPromise] = useState(() =>
    fetchReviewsPage(gameId, 1),
  );

  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const updatePromise = (page) => {
    setReviewsPromise(fetchReviewsPage(gameId, page));
  };

  const updateStats = () => {
    setStatsPromise(fetchStats(gameId));
  };

  return (
    <Suspense fallback={<ReviewsSkeleton />}>
      <ReviewsInner
        gameId={gameId}
        statsPromise={statsPromise}
        reviewsPromise={reviewsPromise}
        onAddReview={onAddReview}
        onWritingStateChange={onWritingStateChange}
        isReviewDialogOpen={isReviewDialogOpen}
        setIsReviewDialogOpen={setIsReviewDialogOpen}
        updatePromise={updatePromise}
        updateStats={updateStats}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
      />
    </Suspense>
  );
};

export default Reviews;
