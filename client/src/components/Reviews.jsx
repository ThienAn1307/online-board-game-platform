import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star } from "lucide-react";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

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
 */
const Reviews = ({
  reviews = [],
  averageRating = 4.8,
  totalReviews = 1248,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.ceil(reviews.length / ITEMS_PER_PAGE);

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  const currentReviews = reviews.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  return (
    <div className="w-full bg-white dark:bg-zinc-900 p-8 rounded-3xl text-zinc-900 dark:text-white font-sans shadow-sm">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-6">
        <div>
          <h3 className="text-gray-400 text-sm font-semibold tracking-wider uppercase mb-1">
            Community Feedback
          </h3>
          <h2 className="text-3xl font-bold">Player Reviews</h2>
        </div>

        <div className="flex items-center gap-8 bg-secondary/50 px-6 py-3 rounded-xl border border-border shadow-inner">
          <div className="flex flex-col items-center">
            <div className="text-3xl font-bold leading-none text-center">
              {averageRating}
            </div>
            <div className="flex gap-1 text-yellow-400 mt-1">
              {[1, 2, 3, 4].map((i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
              <div className="relative">
                <Star className="w-4 h-4 text-gray-600 fill-current" />
                <div className="absolute top-0 left-0 overflow-hidden w-[80%]">
                  <Star className="w-4 h-4 text-yellow-400 fill-current" />
                </div>
              </div>
            </div>
          </div>

          <div className="h-10 w-px bg-border mx-2 hidden md:block"></div>

          <div className="flex flex-col">
            <span className="text-muted-foreground text-xs uppercase tracking-wider">
              Total Reviews
            </span>
            <span className="text-xl font-bold">
              {totalReviews.toLocaleString()}
            </span>
          </div>

          <Button className="bg-[#10B981] hover:bg-[#059669] text-white font-semibold rounded-lg px-6 ml-4">
            Post a Review
          </Button>
        </div>
      </div>

      {/* Reviews Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {currentReviews.map((review) => (
          <div
            key={review.id}
            className="bg-secondary/30 p-6 rounded-2xl border border-border hover:border-primary/50 transition-colors"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <Avatar className="w-10 h-10 border border-border">
                  <AvatarImage src={review.avatar} alt={review.name} />
                  <AvatarFallback className="bg-[#10B981] text-white">
                    {review.fallback || review.name[0]}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h4 className="font-semibold text-sm leading-tight">
                    {review.name}
                  </h4>
                  <p className="text-muted-foreground text-xs uppercase font-medium mt-0.5">
                    {review.time}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 text-yellow-400">
                <Star className="w-4 h-4 fill-current" />
                <span className="text-foreground text-sm font-semibold ml-0.5">
                  {review.rating.toFixed(1)}
                </span>
              </div>
            </div>
            <p className="text-muted-foreground text-sm italic leading-relaxed">
              {review.text}
            </p>
          </div>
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
  );
};

export default Reviews;
