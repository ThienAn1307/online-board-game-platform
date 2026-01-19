import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

const ReviewListSkeleton = () => {
  return (
    <div className="overflow-hidden h-full flex flex-col">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="bg-secondary/30 p-6 rounded-2xl border border-border h-[180px] flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div>
                  <Skeleton className="h-3.5 w-24 mb-1.5" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
              <Skeleton className="h-4 w-12" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-[90%]" />
              <Skeleton className="h-3.5 w-[60%]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReviewListSkeleton;
