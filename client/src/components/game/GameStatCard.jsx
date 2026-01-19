import React from "react";
import { Card } from "@/components/ui/card";
import { Star, Trophy, Clock, TrendingUp } from "lucide-react";

const GAME_LABELS = {
  gomoku5: "Caro (5)",
  gomoku4: "Caro (4)",
  gomoku3: "Caro (3)",
  snake: "Snake",
  memory: "Memory",
  match3: "Match3",
  drawing: "Drawing",
};

export default function GameStatCard({
  gameType,
  isFavorite = false,
  data = null, // optional pre-fetched data shape { scores: [...], global_rank }
  loading = false,
  // direct props (take precedence if provided)
  plays: playsProp = null,
  highScore: highProp = null,
  totalTime: totalTimeProp = null,
  rank: rankProp = null,
}) {
  const scores = data?.scores || [];
  const derivedPlays = (scores && scores.length) || 0;
  const derivedHigh = scores.length
    ? Math.max(...scores.map((s) => s.score || 0))
    : 0;
  const derivedTotalTime = scores.length
    ? scores.reduce((t, s) => t + (s.time_elapsed || 0), 0)
    : 0;
  const derivedRank = data?.global_rank ?? null;

  const plays = playsProp ?? (scores.length ? derivedPlays : null);
  const highScore =
    highProp !== null && highProp !== undefined
      ? highProp
      : scores.length
        ? derivedHigh
        : null;
  const totalPlayTime =
    totalTimeProp !== null && totalTimeProp !== undefined
      ? totalTimeProp
      : scores.length
        ? derivedTotalTime
        : null;
  const rank = rankProp ?? derivedRank;

  function formatSeconds(sec) {
    if (!sec && sec !== 0) return "-";
    const s = Math.floor(sec % 60);
    const m = Math.floor((sec / 60) % 60);
    const h = Math.floor(sec / 3600);
    if (h > 0)
      return `${h}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
    if (m > 0) return `${m}m ${String(s).padStart(2, "0")}s`;
    return `${s}s`;
  }

  return (
    <Card className="p-4 relative hover:shadow-lg transition-all duration-200">
      {isFavorite && (
        <div className="absolute -top-2 -right-2 bg-yellow-500 text-white rounded-full p-1.5 shadow-md">
          <Star className="h-3.5 w-3.5" fill="currentColor" />
        </div>
      )}

      <div className="flex items-center justify-between gap-4">
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-base">
              {GAME_LABELS[gameType] || gameType}
            </h3>
            {plays > 0 && (
              <span className="px-2 py-0.5 text-xs font-medium bg-muted text-muted-foreground rounded-full">
                {plays} {plays === 1 ? "play" : "plays"}
              </span>
            )}
          </div>

          <div className="space-y-1 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Trophy className="h-4 w-4" />
              <span>High Score:</span>
              <span className="font-semibold text-foreground">
                {loading ? "..." : (highScore ?? "—")}
              </span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>Play Time:</span>
              <span className="font-semibold text-foreground">
                {loading
                  ? "..."
                  : totalPlayTime
                    ? formatSeconds(totalPlayTime)
                    : "—"}
              </span>
            </div>
          </div>
        </div>

        <div className="text-center bg-muted rounded-lg px-3 py-2 min-w-17.5">
          <div className="flex items-center justify-center gap-1 mb-1">
            <TrendingUp className="h-3 w-3 text-muted-foreground" />
            <span className="text-xs font-medium text-muted-foreground">
              Rank
            </span>
          </div>
          <div className="text-xl font-bold">
            {loading ? "..." : rank !== null ? `#${rank}` : "—"}
          </div>
        </div>
      </div>
    </Card>
  );
}
