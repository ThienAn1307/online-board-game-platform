import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star } from "lucide-react";

const ReviewCard = ({ review }) => {
  return (
    <div className="bg-secondary/30 p-6 rounded-2xl border border-border hover:border-primary/50 transition-colors">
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
        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-1 text-yellow-400">
            <Star className="w-4 h-4 fill-current" />
            <span className="text-foreground text-sm font-semibold ml-0.5">
              {review.rating.toFixed(1)}
            </span>
          </div>
          {review.playtime_hours && (
            <p className="text-muted-foreground text-xs">
              {review.playtime_hours} hours
            </p>
          )}
        </div>
      </div>
      <p className="text-muted-foreground text-sm italic leading-relaxed">
        {review.text}
      </p>
    </div>
  );
};

export default ReviewCard;
