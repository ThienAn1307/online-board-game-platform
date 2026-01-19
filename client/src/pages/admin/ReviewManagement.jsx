import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { toast } from "sonner";
import {
  getAllReviews,
  deleteReview,
  getReviewStats,
  getStats,
} from "@/lib/api/admin";
import { StatsCard } from "@/components/admin/StatsCard";
import {
  MessageSquare,
  Star,
  TrendingUp,
  Trash2,
  Search,
  MoreVertical,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export default function ReviewManagement() {
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState([]);
  const [games, setGames] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({
    search: "",
    game_id: "all",
    rating: "all",
    sort: "newest",
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 5,
    total: 0,
    total_pages: 0,
  });
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    reviewId: null,
    reviewInfo: null,
  });

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [pagination.page, filters]);

  const fetchInitialData = async () => {
    try {
      // Fetch stats and games list
      const [statsData, gamesData] = await Promise.all([
        getReviewStats(),
        getStats("all"),
      ]);

      setStats(statsData);
      setGames(gamesData.games_with_interactions || []);
    } catch (error) {
      console.error("Error fetching initial data:", error);
      toast.error(error.message || "Failed to load data");
    }
  };

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
        game_id: filters.game_id === "all" ? "" : filters.game_id,
        rating: filters.rating === "all" ? "" : filters.rating,
      };

      const data = await getAllReviews(params);
      setReviews(data.reviews || []);
      setPagination((prev) => ({
        ...prev,
        total: data.pagination.total,
        total_pages: data.pagination.total_pages,
      }));
    } catch (error) {
      console.error("Error fetching reviews:", error);
      toast.error(error.message || "Failed to load reviews");
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPagination((prev) => ({ ...prev, page: 1 })); // Reset to page 1
  };

  const handleDelete = (review) => {
    setConfirmDialog({
      open: true,
      reviewId: review.id,
      reviewInfo: {
        user: review.user.username,
        game: review.game.name,
        rating: review.rating,
      },
    });
  };

  const confirmDelete = async () => {
    try {
      await deleteReview(confirmDialog.reviewId);
      toast.success("Review deleted successfully");
      setConfirmDialog({ open: false, reviewId: null, reviewInfo: null });
      fetchReviews();
      fetchInitialData(); // Refresh stats
    } catch (error) {
      console.error("Error deleting review:", error);
      toast.error(error.message || "Failed to delete review");
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (loading && reviews.length === 0) {
    return (
      <div className="flex h-[calc(100vh-12rem)] items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-sm text-muted-foreground">Loading reviews...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Review Management</h2>
        <p className="text-muted-foreground">
          Manage user reviews and ratings across all games
        </p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid gap-4 md:grid-cols-3">
          <StatsCard
            title="Total Reviews"
            value={stats.total_reviews || 0}
            icon={MessageSquare}
            colorClass="text-blue-500"
            description="All time"
          />
          <StatsCard
            title="Average Rating"
            value={stats.average_rating?.toFixed(1) || "0.0"}
            icon={Star}
            colorClass="text-yellow-500"
            description="Across all games"
          />
          <StatsCard
            title="This Week"
            value={stats.reviews_this_week || 0}
            icon={TrendingUp}
            colorClass="text-green-500"
            description="New reviews"
          />
        </div>
      )}

      {/* Filters */}
      <Card className="p-4">
        <div className="grid gap-4 md:grid-cols-4">
          {/* Search */}
          <div className="space-y-2">
            <Label htmlFor="search">Search</Label>
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                id="search"
                placeholder="Search comments, users..."
                value={filters.search}
                onChange={(e) => handleFilterChange("search", e.target.value)}
                className="pl-8"
              />
            </div>
          </div>

          {/* Game Filter */}
          <div className="space-y-2">
            <Label htmlFor="game">Game</Label>
            <Select
              value={filters.game_id}
              onValueChange={(value) => handleFilterChange("game_id", value)}
            >
              <SelectTrigger id="game">
                <SelectValue placeholder="All Games" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Games</SelectItem>
                {games
                  .filter((game) => game.id && game.id.toString().trim() !== "")
                  .map((game) => (
                    <SelectItem key={game.id} value={game.id.toString()}>
                      {game.name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          {/* Rating Filter */}
          <div className="space-y-2">
            <Label htmlFor="rating">Rating</Label>
            <Select
              value={filters.rating}
              onValueChange={(value) => handleFilterChange("rating", value)}
            >
              <SelectTrigger id="rating">
                <SelectValue placeholder="All Ratings" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Ratings</SelectItem>
                <SelectItem value="5">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-3 w-3 fill-yellow-400 text-yellow-400"
                      />
                    ))}
                    <span className="ml-1">(5)</span>
                  </div>
                </SelectItem>
                <SelectItem value="4">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-3 w-3 fill-yellow-400 text-yellow-400"
                      />
                    ))}
                    <span className="ml-1">(4)</span>
                  </div>
                </SelectItem>
                <SelectItem value="3">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-3 w-3 fill-yellow-400 text-yellow-400"
                      />
                    ))}
                    <span className="ml-1">(3)</span>
                  </div>
                </SelectItem>
                <SelectItem value="2">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 2 }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-3 w-3 fill-yellow-400 text-yellow-400"
                      />
                    ))}
                    <span className="ml-1">(2)</span>
                  </div>
                </SelectItem>
                <SelectItem value="1">
                  <div className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    <span className="ml-1">(1)</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Sort */}
          <div className="space-y-2">
            <Label htmlFor="sort">Sort By</Label>
            <Select
              value={filters.sort}
              onValueChange={(value) => handleFilterChange("sort", value)}
            >
              <SelectTrigger id="sort">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="oldest">Oldest First</SelectItem>
                <SelectItem value="highest">Highest Rating</SelectItem>
                <SelectItem value="lowest">Lowest Rating</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {/* Reviews Table */}
      <Card className="overflow-hidden pt-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-left px-4 py-3 font-semibold text-sm text-foreground">
                  Game
                </th>
                <th className="text-left px-4 py-3 font-semibold text-sm text-foreground">
                  User
                </th>
                <th className="text-left px-4 py-3 font-semibold text-sm text-foreground">
                  Rating
                </th>
                <th className="text-left px-4 py-3 font-semibold text-sm text-foreground">
                  Comment
                </th>
                <th className="text-left px-4 py-3 font-semibold text-sm text-foreground">
                  Date
                </th>
                <th className="text-center px-4 py-3 font-semibold text-sm text-foreground"></th>
              </tr>
            </thead>
            <tbody>
              {reviews.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="text-center p-8 text-muted-foreground"
                  >
                    No reviews found
                  </td>
                </tr>
              ) : (
                reviews.map((review, index) => (
                  <tr
                    key={review.id}
                    className={cn(
                      "hover:bg-muted/50 transition-colors",
                      index !== reviews.length - 1 && "border-b border-border",
                    )}
                  >
                    <td className="px-4 py-3">
                      <div className="font-medium">{review.game.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {review.game.type}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-sm">
                          {review.user.username?.[0]?.toUpperCase() || "U"}
                        </div>
                        <div>
                          <p className="font-medium text-sm">
                            {review.user.display_name || review.user.username}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            @{review.user.username}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: review.rating }).map((_, i) => (
                          <Star
                            key={i}
                            className="h-4 w-4 fill-yellow-400 text-yellow-400"
                          />
                        ))}
                        <span className="ml-1 text-sm text-muted-foreground">
                          ({review.rating})
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="max-w-xs">
                        {review.title && (
                          <div className="font-medium text-sm mb-1">
                            {review.title}
                          </div>
                        )}
                        <div className="text-sm text-muted-foreground line-clamp-2">
                          {review.comment}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm text-muted-foreground">
                        {formatDate(review.created_at)}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => handleDelete(review)}
                            className="text-destructive focus:text-destructive"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.total_pages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-border">
            <div className="text-sm text-muted-foreground">
              Showing{" "}
              {Math.min(pagination.page * pagination.limit, pagination.total)} /{" "}
              {pagination.total} reviews
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => setPagination((prev) => ({ ...prev, page: 1 }))}
                disabled={pagination.page === 1}
              >
                «
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() =>
                  setPagination((prev) => ({ ...prev, page: prev.page - 1 }))
                }
                disabled={pagination.page === 1}
              >
                ‹
              </Button>

              {/* Page numbers */}
              {Array.from(
                { length: Math.min(5, pagination.total_pages) },
                (_, i) => {
                  let pageNum;
                  if (pagination.total_pages <= 5) {
                    pageNum = i + 1;
                  } else if (pagination.page <= 3) {
                    pageNum = i + 1;
                  } else if (pagination.page >= pagination.total_pages - 2) {
                    pageNum = pagination.total_pages - 4 + i;
                  } else {
                    pageNum = pagination.page - 2 + i;
                  }

                  return (
                    <Button
                      key={pageNum}
                      variant={
                        pagination.page === pageNum ? "default" : "outline"
                      }
                      size="icon"
                      className="h-8 w-8"
                      onClick={() =>
                        setPagination((prev) => ({ ...prev, page: pageNum }))
                      }
                    >
                      {pageNum}
                    </Button>
                  );
                },
              )}

              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() =>
                  setPagination((prev) => ({ ...prev, page: prev.page + 1 }))
                }
                disabled={pagination.page === pagination.total_pages}
              >
                ›
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() =>
                  setPagination((prev) => ({
                    ...prev,
                    page: pagination.total_pages,
                  }))
                }
                disabled={pagination.page === pagination.total_pages}
              >
                »
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        open={confirmDialog.open}
        onOpenChange={(open) => setConfirmDialog({ ...confirmDialog, open })}
        title="Delete Review"
        description={
          confirmDialog.reviewInfo ? (
            <div className="space-y-2">
              <p>
                Are you sure you want to delete this review? This action cannot
                be undone.
              </p>
              <div className="mt-4 p-3 bg-muted rounded-md text-sm">
                <div>
                  <strong>User:</strong> {confirmDialog.reviewInfo.user}
                </div>
                <div>
                  <strong>Game:</strong> {confirmDialog.reviewInfo.game}
                </div>
                <div className="flex items-center gap-1">
                  <strong>Rating:</strong>
                  {Array.from({ length: confirmDialog.reviewInfo.rating }).map(
                    (_, i) => (
                      <Star
                        key={i}
                        className="h-3 w-3 fill-yellow-400 text-yellow-400"
                      />
                    ),
                  )}
                </div>
              </div>
            </div>
          ) : (
            "Are you sure you want to delete this review?"
          )
        }
        onConfirm={confirmDelete}
      />
    </div>
  );
}
