import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

const ReviewsSkeleton = () => {
  return (
    <div className="w-[900px] h-[477px] bg-white dark:bg-zinc-900 p-8 px-16 rounded-3xl text-zinc-900 dark:text-white font-sans shadow-sm flex flex-col">
      {/* Header Skeleton */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-6">
        <div>
          <Skeleton className="h-4 w-32 mb-2" />
          <Skeleton className="h-8 w-48" />
        </div>
        <Skeleton className="h-[72px] w-[300px] rounded-xl" />
      </div>

      <div className="overflow-hidden flex-1 min-h-0">
        {/* Reviews Grid Skeleton */}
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

        {/* Pagination Skeleton */}
        <div className="flex items-center justify-center gap-1">
          <Skeleton className="h-9 w-9 rounded-md" />
          <div className="flex gap-1">
            <Skeleton className="h-9 w-9 rounded-md" />
            <Skeleton className="h-9 w-9 rounded-md" />
            <Skeleton className="h-9 w-9 rounded-md" />
          </div>
          <Skeleton className="h-9 w-9 rounded-md" />
        </div>
      </div>
    </div>
  );
};

export default ReviewsSkeleton;
