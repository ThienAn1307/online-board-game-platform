import { useEffect, useState } from "react";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { getLeaderboard, GAME_TYPES } from "@/lib/api/leaderboards";

export default function Leaderboards() {
  const [boards, setBoards] = useState({});
  const [loadingMap, setLoadingMap] = useState({});
  const [errorMap, setErrorMap] = useState({});
  const [selected, setSelected] = useState(GAME_TYPES[0]);

  useEffect(() => {
    fetchLeaderboard(selected);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  async function fetchLeaderboard(game) {
    if (boards[game] !== undefined) return; // cached
    setLoadingMap((s) => ({ ...s, [game]: true }));
    setErrorMap((s) => ({ ...s, [game]: undefined }));
    try {
      const data = await getLeaderboard(game, 10);
      setBoards((b) => ({ ...b, [game]: data }));
    } catch (err) {
      console.error("Error fetching leaderboard", err);
      setBoards((b) => ({ ...b, [game]: [] }));
      setErrorMap((s) => ({ ...s, [game]: err.message || "Failed to load leaderboard" }));
    } finally {
      setLoadingMap((s) => ({ ...s, [game]: false }));
    }
  }

  const entries = boards[selected] || [];
  const loading = !!loadingMap[selected];

  return (
    <div className="container mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Leaderboards</h1>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">{selected.replace("-"," ")} ▼</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuRadioGroup value={selected} onValueChange={(v) => setSelected(v)}>
              {GAME_TYPES.map((g) => (
                <DropdownMenuRadioItem key={g} value={g}>
                  {g.replace("-"," ")}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <section className="p-4 border rounded-md bg-white">
        <h2 className="text-xl font-semibold capitalize mb-3">{selected.replace("-"," ")}</h2>

        {loading ? (
          <div className="text-sm text-gray-500">Loading...</div>
        ) : errorMap[selected] ? (
          <div className="text-sm text-red-600 flex items-center justify-between">
            <div>{errorMap[selected]}</div>
            <Button size="sm" variant="ghost" onClick={() => { setErrorMap((s) => ({ ...s, [selected]: undefined })); fetchLeaderboard(selected); }}>
              Retry
            </Button>
          </div>
        ) : entries.length > 0 ? (
          <ol className="list-decimal list-inside space-y-2">
            {entries.map((entry, idx) => (
              <li key={entry.id || idx} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-8 text-lg font-bold mr-3">{idx + 1}</div>
                  {entry.user?.avatar_url ? (
                    <img src={entry.user.avatar_url} alt="avatar" className="w-10 h-10 rounded-full mr-3 object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gray-200 mr-3" />
                  )}
                  <div>
                    <div className="font-medium">{entry.user?.display_name || entry.display_name || entry.username || "Unknown"}</div>
                    <div className="text-sm text-gray-500">{entry.user?.username || entry.username || ""}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold">{entry.score}</div>
                  {entry.time_elapsed !== undefined && (
                    <div className="text-xs text-gray-500">{entry.time_elapsed}s</div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <div className="text-sm text-gray-500">No entries yet.</div>
        )}
      </section>
    </div>
  );
}
