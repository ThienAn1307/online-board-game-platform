import React from "react";
import { Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DialogClose } from "@/components/ui/dialog";

const ReviewHeader = ({
  averageRating,
  totalReviews,
  isWritingReview,
  setIsWritingReview,
}) => {
  return (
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

        <Button
          onClick={() => setIsWritingReview(!isWritingReview)}
          className={`bg-[#10B981] hover:bg-[#059669] text-white font-semibold rounded-lg px-6 ml-4 transition-all duration-300 ease-in-out overflow-hidden ${
            isWritingReview ? "w-[90px]" : "w-[150px]"
          }`}
        >
          {isWritingReview ? "Close" : "Post a Review"}
        </Button>
      </div>
      <div className="absolute top-0 right-0 translate-y-5 -translate-x-5">
        <DialogClose asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 text-muted-foreground hover:text-foreground bg-secondary/80 hover:bg-secondary rounded-full"
          >
            <X className="w-4 h-4" />
          </Button>
        </DialogClose>
      </div>
    </div>
  );
};

export default ReviewHeader;
