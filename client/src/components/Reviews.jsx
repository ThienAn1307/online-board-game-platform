import React, { useState } from "react";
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

const ITEMS_PER_PAGE = 2;

/**
 * Reviews Component
 *
 * Displays a paginated list of user reviews with a summary header.
 *
 * @param {Object} props
 * @param {Array<{
 *   id: number|string,
 *   name: string,
 *   time: string,
 *   avatar: string,
 *   fallback?: string,
 *   rating: number,
 *   text: string
 * }>} [props.reviews] - Array of review objects.
 * @param {number} [props.averageRating] - Average rating score.
 * @param {number} [props.totalReviews] - Total count of reviews.
 * @param {function} [props.onAddReview] - Callback function when a new review is submitted.
 */
const Reviews = ({
  reviews = [],
  averageRating = 4.8,
  totalReviews = 1248,
  onAddReview,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [isWritingReview, setIsWritingReview] = useState(false);

  const totalPages = Math.ceil(reviews.length / ITEMS_PER_PAGE);

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  const handleAddReview = (reviewData) => {
    if (onAddReview) {
      onAddReview(reviewData);
      setIsWritingReview(false);
    }
  };

  const currentReviews = reviews.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  return (
    <div className="w-full bg-white dark:bg-zinc-900 p-8 rounded-3xl text-zinc-900 dark:text-white font-sans shadow-sm">
      <ReviewHeader
        averageRating={averageRating}
        totalReviews={totalReviews}
        isWritingReview={isWritingReview}
        setIsWritingReview={setIsWritingReview}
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
            onAddReview={handleAddReview}
            onClose={() => setIsWritingReview(false)}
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {currentReviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>

          {/* Pagination */}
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
        </div>
      </div>
    </div>
  );
};

export default Reviews;
