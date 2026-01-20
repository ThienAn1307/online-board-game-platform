import { useEffect, useState } from "react";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { getLeaderboard, getFriendsScores, getUserScores, getCurrentUser, GAME_TYPES } from "@/lib/api/leaderboards";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function Leaderboards() {
  const [mode, setMode] = useState("system"); // system | friends | me
  const [boards, setBoards] = useState({ system: {}, friends: {}, me: {} });
  const [loadingMap, setLoadingMap] = useState({});
  const [errorMap, setErrorMap] = useState({});
  const [selected, setSelected] = useState(GAME_TYPES[0]);
  const [currentUser, setCurrentUser] = useState(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    // fetch when selected, mode or page changes
    fetchLeaderboard(selected, mode, page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, mode, page]);

  useEffect(() => {
    // load current user when component mounts (used for "me" mode)
    getCurrentUser().then((u) => setCurrentUser(u)).catch(() => {});
  }, []);

  async function fetchLeaderboard(game, modeToFetch = "system", pageToFetch = 1) {
    const cacheKey = `${modeToFetch}:${game}:p${pageToFetch}`;
    const existing = boards[modeToFetch] && boards[modeToFetch][game];
    if (existing && existing.meta && existing.meta.pagination && existing.meta.pagination.page === pageToFetch) return; // cached
    setLoadingMap((s) => ({ ...s, [cacheKey]: true }));
    setErrorMap((s) => ({ ...s, [cacheKey]: undefined }));
    try {
      if (modeToFetch === "system") {
        const data = await getLeaderboard(game, 10, true, pageToFetch);
        const items = data?.leaderboard || [];
        const meta = { self_rank: data?.self_rank ?? null, game_type: data?.game_type, pagination: data?.pagination };
        setBoards((b) => ({ ...b, system: { ...b.system, [game]: { items, meta } } }));
      } else if (modeToFetch === "friends") {
        const data = await getFriendsScores(game, 10, true, pageToFetch);
        const items = data?.scores || [];
        const meta = { self_rank_within_friends: data?.self_rank_within_friends ?? null, game_type: data?.game_type, pagination: data?.pagination };
        setBoards((b) => ({ ...b, friends: { ...b.friends, [game]: { items, meta } } }));
      } else if (modeToFetch === "me") {
        if (!currentUser) {
          const u = await getCurrentUser();
          setCurrentUser(u);
        }
        const uid = (currentUser && currentUser.id) || (await getCurrentUser())?.id;
        if (!uid) throw new Error("Not authenticated");
        const data = await getUserScores(uid, game);
        const items = data?.scores || [];
        const meta = { global_rank: data?.global_rank ?? null };
        setBoards((b) => ({ ...b, me: { ...b.me, [game]: { items, meta } } }));
      }
    } catch (err) {
      console.error("Error fetching leaderboard", err);
      setBoards((b) => ({ ...b, [modeToFetch]: { ...(b[modeToFetch] || {}), [game]: { items: [], meta: {} } } }));
      setErrorMap((s) => ({ ...s, [cacheKey]: err.message || "Failed to load leaderboard" }));
    } finally {
      setLoadingMap((s) => ({ ...s, [cacheKey]: false }));
    }
  }

  const dataObj = (boards[mode] && boards[mode][selected]) || { items: [], meta: {} };
  const entries = dataObj.items || [];
  const meta = dataObj.meta || {};
  const cacheKey = `${mode}:${selected}:p${page}`;
  const loading = !!loadingMap[cacheKey];
  const error = errorMap[cacheKey];

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-zinc-950">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Leaderboards</h1>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">{selected.replace("-"," ")} ▼</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuRadioGroup value={selected} onValueChange={(v) => { setSelected(v); setPage(1); }}>
                {GAME_TYPES.map((g) => (
                  <DropdownMenuRadioItem key={g} value={g}>
                    {g.replace("-"," ")}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <section className="p-4 border rounded-md bg-white dark:bg-zinc-900">
          <h2 className="text-xl font-semibold capitalize mb-3">{selected.replace("-"," ")}</h2>

          <div className="mb-4 flex items-center justify-between">
            <div className="space-x-2">
              <Button size="sm" variant={mode === "system" ? "default" : "ghost"} onClick={() => { setPage(1); setMode("system"); }}>
                System
              </Button>
              <Button size="sm" variant={mode === "friends" ? "default" : "ghost"} onClick={() => { setPage(1); setMode("friends"); }}>
                Friends
              </Button>
              <Button size="sm" variant={mode === "me" ? "default" : "ghost"} onClick={() => { setPage(1); setMode("me"); }}>
                Me
              </Button>
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {mode === "system" && meta?.self_rank !== null ? `Your rank: ${meta.self_rank}` : null}
              {mode === "friends" && meta?.self_rank_within_friends !== null ? `Your rank: ${meta.self_rank_within_friends}` : null}
              {mode === "me" && meta?.global_rank !== null ? `Your global rank: ${meta.global_rank}` : null}
            </div>
          </div>

          {loading ? (
            <div className="text-sm text-gray-500">Loading...</div>
          ) : error ? (
            <div className="text-sm text-red-600 flex items-center justify-between">
              <div>{error}</div>
              <Button size="sm" variant="ghost" onClick={() => { setErrorMap((s) => ({ ...s, [cacheKey]: undefined })); fetchLeaderboard(selected, mode, page); }}>
                Retry
              </Button>
            </div>
          ) : entries.length > 0 ? (
            <ol className="list-decimal list-inside space-y-2">
              {entries.map((entry, idx) => (
                <li key={entry.id || idx} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-8 text-lg font-bold mr-3">{entry.rank || idx + 1}</div>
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
          {/* Pagination controls */}
          {meta?.pagination && (
            <div className="mt-4 flex items-center justify-center space-x-4">
              <Button size="sm" variant="ghost" onClick={() => setPage(Math.max(1, page - 1))} disabled={page <= 1}>
                Prev
              </Button>
              <div className="text-sm">Page {meta.pagination.page} / {meta.pagination.pages || Math.ceil((meta.pagination.total || 0) / (meta.pagination.limit || 10))}</div>
              <Button size="sm" variant="ghost" onClick={() => setPage(page + 1)} disabled={page >= (meta.pagination.pages || Math.ceil((meta.pagination.total || 0) / (meta.pagination.limit || 10)))}>
                Next
              </Button>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
