import React from "react";
import { Card } from "@/components/ui/card";
import { Star } from "lucide-react";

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
  const derivedHigh = scores.length ? Math.max(...scores.map((s) => s.score || 0)) : 0;
  const derivedTotalTime = scores.length ? scores.reduce((t, s) => t + (s.time_elapsed || 0), 0) : 0;
  const derivedRank = data?.global_rank ?? null;

  const plays = playsProp ?? (scores.length ? derivedPlays : null);
  const highScore = (highProp !== null && highProp !== undefined) ? highProp : (scores.length ? derivedHigh : null);
  const totalPlayTime = (totalTimeProp !== null && totalTimeProp !== undefined) ? totalTimeProp : (scores.length ? derivedTotalTime : null);
  const rank = rankProp ?? derivedRank;

  function formatSeconds(sec) {
    if (!sec && sec !== 0) return "-";
    const s = Math.floor(sec % 60);
    const m = Math.floor((sec / 60) % 60);
    const h = Math.floor(sec / 3600);
    if (h > 0) return `${h}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
    if (m > 0) return `${m}m ${String(s).padStart(2, "0")}s`;
    return `${s}s`;
  }

  return (
    <Card className="p-4 mx-4 my-2 relative hover:scale-105 transform transition-all duration-150 bg-white border border-gray-200">
      {isFavorite && (
        <div className="absolute -top-2 -right-2 bg-yellow-400 text-black rounded-full p-1 shadow-sm">
          <Star size={14} />
        </div>
      )}

      <div className="flex items-center gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <div className="font-semibold text-slate-900">{GAME_LABELS[gameType] || gameType}</div>
          </div>
          <div className="text-sm text-gray-600">High Score: <span className="font-bold text-slate-900">{loading ? "..." : (highScore ?? "—")}</span></div>
          <div className="text-sm text-gray-500">Play Time: <span className="font-medium text-slate-900">{loading ? "..." : (totalPlayTime ? formatSeconds(totalPlayTime) : "—")}</span></div>
        </div>

        <div className="text-right">
          <div className="text-xs text-gray-600">Global Rank</div>
          <div className="text-lg font-bold text-slate-900">{loading ? "..." : (rank !== null ? `#${rank}` : "—")}</div>
        </div>
      </div>
    </Card>
  );
}
