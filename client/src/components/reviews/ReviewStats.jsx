import React, { useState, useEffect } from "react";
import { Star } from "lucide-react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import Reviews, { fetchStats } from "@/components/Reviews";

export default function ReviewStats({ gameId, isDialogOpen, setIsDialogOpen }) {
  const [stats, setStats] = useState({ rating: 0, totalReviewsStats: 0 });

  useEffect(() => {
    fetchStats(gameId).then(setStats);
  }, [gameId]);

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex items-center gap-1.5 bg-secondary/50 px-3 py-1.5 rounded-lg border border-border/50">
        <span className="font-bold text-sm">{stats.rating.toFixed(2)}</span>
        <Star className="w-3.5 h-3.5 text-yellow-400 fill-current" />
        <span className="text-xs text-muted-foreground ml-1">
          ({stats.totalReviewsStats} reviews)
        </span>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <Button
            variant="ghost"
            className="text-primary hover:text-primary/80 p-0 h-auto font-medium text-sm hover:bg-transparent underline underline-offset-4"
          >
            Review Details
          </Button>
        </DialogTrigger>
        <DialogContent className="p-0 bg-transparent border-none shadow-none w-auto max-w-[90vw] md:max-w-5xl">
          <DialogTitle className="hidden">Reviews</DialogTitle>
          <div className="w-full">
            <Reviews
              gameId={gameId}
              onWritingStateChange={setIsDialogOpen}
              onAddReview={() => fetchStats(gameId).then(setStats)}
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
