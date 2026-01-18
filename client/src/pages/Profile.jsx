import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import GameStatCard from "@/components/game/GameStatCard";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { GAME_TYPES } from "@/lib/api/leaderboards";
import { fetchProfileOverview } from "@/lib/profile";
import { updateUser } from "@/lib/api/users";

export default function Profile() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const data = await fetchProfileOverview();
        if (!mounted) return;
        setOverview(data);
      } catch (err) {
        console.error("Profile load error", err);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => (mounted = false);
  }, []);

  // Overview stats
  const agg = overview?.aggregatedStats ?? null;
  const totalGamesPlayed = agg?.games_played ?? overview?.totalGamesPlayed ?? 0;
  const totalScore = agg?.total_score ?? overview?.totalScore ?? 0;
  const highestRank = overview?.highestRank ?? null;
  const favoriteGame = overview?.favoriteGame ?? null;
  const achievementsCount = agg?.achievements ?? 0;
  const friendsCount = agg?.friends ?? 0;

  const user = overview?.user ?? null;

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    display_name: "",
    avatar_url: "",
    bio: "",
    location: "",
    phone: "",
    birthdate: "",
  });

  useEffect(() => {
    if (overview?.user) {
      setForm({
        display_name: overview.user.display_name || "",
        avatar_url: overview.user.avatar_url || "",
        bio: overview.user.bio || "",
        location: overview.user.location || "",
        phone: overview.user.phone || "",
        birthdate: overview.user.birth_date ? overview.user.birth_date.split("T")[0] : "",
      });
    }
  }, [overview]);

  function handleLogout() {
    localStorage.removeItem("token");
    navigate("/");
    window.location.reload();
  }

  return (
    <>
    <div className="container mx-auto p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section>
          <Card className="p-6 bg-white border border-gray-200">
            <div className="flex flex-col items-center text-center gap-4">
              <Avatar className="w-28 h-28">
                {user?.avatar_url ? <AvatarImage src={user.avatar_url} /> : <AvatarFallback className="bg-gray-200 text-gray-700">{(user?.display_name || "U")[0]}</AvatarFallback>}
              </Avatar>
              <div>
                <div className="text-2xl font-bold text-slate-900">{user?.display_name || "Unknown"}</div>
                <div className="text-sm text-gray-600">{user?.username ? `@${user.username}` : ""}</div>
                <div className="mt-2 text-sm text-gray-600">{user?.email}</div>
                <div className="mt-2 flex items-center gap-2 justify-center">
                  <div className={`px-2 py-1 text-xs rounded-full ${user?.is_admin ? "bg-yellow-100 text-yellow-800" : "bg-gray-100 text-gray-700"}`}>
                    {user?.is_admin ? "Admin" : "Player"}
                  </div>
                </div>
                {user?.bio && <div className="mt-2 text-sm text-gray-600">{user.bio}</div>}
                {user?.location && <div className="mt-1 text-sm text-gray-600">{user.location}</div>}
                {user?.phone && <div className="mt-1 text-sm text-gray-600">{user.phone}</div>}
                {user?.birth_date && <div className="mt-1 text-sm text-gray-600">{new Date(user.birth_date).toLocaleDateString()}</div>}
              </div>

              <div className="flex gap-3 mt-4">
                <Button variant="default" onClick={() => setEditing(true)}>Edit Profile</Button>
                <Button variant="default" onClick={() => navigate('/friends')}>Friends</Button>
                <Button variant="default" onClick={() => navigate('/achievements')}>Achievements</Button>
                <Button variant="destructive" onClick={handleLogout}>Logout</Button>
              </div>
            </div>
          </Card>
        </section>

        <section>
          <Card className="p-6 bg-white border border-gray-200">
            <h2 className="text-xl font-bold mb-4 text-slate-900">Overview</h2>
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 bg-gray-100 rounded-lg text-center">
                <div className="text-sm text-gray-600">🏆 Total Plays</div>
                <div className="text-2xl font-bold text-slate-900">{loading ? "..." : totalGamesPlayed}</div>
              </div>
              <div className="p-4 bg-gray-100 rounded-lg text-center">
                <div className="text-sm text-gray-600">⭐ Total Score</div>
                <div className="text-2xl font-bold text-slate-900">{loading ? "..." : totalScore}</div>
              </div>
              <div className="p-4 bg-gray-100 rounded-lg text-center">
                <div className="text-sm text-gray-600">👑 Highest Rank</div>
                <div className="text-2xl font-bold text-slate-900">{loading ? "..." : (highestRank ? `Top ${highestRank}` : "—")}</div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4">
              <div className="p-3 bg-gray-50 rounded-lg text-center">
                <button onClick={()=>navigate('/achievements')} className="w-full">
                  <div className="text-sm text-gray-600">🏅 Achievements</div>
                  <div className="text-xl font-bold text-slate-900">{loading ? "..." : achievementsCount}</div>
                </button>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg text-center">
                <button onClick={()=>navigate('/friends')} className="w-full">
                  <div className="text-sm text-gray-600">👥 Friends</div>
                  <div className="text-xl font-bold text-slate-900">{loading ? "..." : friendsCount}</div>
                </button>
              </div>
            </div>

            <h3 className="text-lg font-semibold mt-6 text-slate-900">Game Mastery</h3>
            <div className="space-y-3 max-h-[520px] overflow-y-auto pr-2">
              {(() => {
                const ordered = favoriteGame ? [favoriteGame, ...GAME_TYPES.filter((g) => g !== favoriteGame)] : GAME_TYPES;
                return ordered.map((g) => {
                  const gd = overview?.games?.[g] ?? null;
                  const plays = (gd?.scores && gd.scores.length) || 0;
                  const high = (gd?.scores && gd.scores.length) ? Math.max(...gd.scores.map((s) => s.score || 0)) : null;
                  const totalTime = (gd?.scores && gd.scores.length) ? gd.scores.reduce((t, s) => t + (s.time_elapsed || 0), 0) : null;
                  return (
                    <GameStatCard key={g} gameType={g} plays={plays} highScore={high} totalTime={totalTime} rank={gd?.global_rank ?? null} isFavorite={favoriteGame === g} />
                  );
                });
              })()}
            </div>
          </Card>
        </section>
      </div>
    </div>
    {editing && (
      <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
        <div className="w-full max-w-lg bg-white rounded-lg p-6 shadow-lg">
          <h3 className="text-lg font-semibold mb-4">Edit Profile</h3>
          <div className="grid grid-cols-1 gap-3">
            <label className="text-sm text-gray-700">Display name</label>
            <input value={form.display_name} onChange={(e)=>setForm((s)=>({...s, display_name:e.target.value}))} className="w-full border rounded px-3 py-2" />

            <label className="text-sm text-gray-700">Avatar URL</label>
            <input value={form.avatar_url} onChange={(e)=>setForm((s)=>({...s, avatar_url:e.target.value}))} className="w-full border rounded px-3 py-2" />

            <label className="text-sm text-gray-700">Bio</label>
            <textarea value={form.bio} onChange={(e)=>setForm((s)=>({...s, bio:e.target.value}))} className="w-full border rounded px-3 py-2" rows={3} />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-gray-700">Location</label>
                <input value={form.location} onChange={(e)=>setForm((s)=>({...s, location:e.target.value}))} className="w-full border rounded px-3 py-2" />
              </div>
              <div>
                <label className="text-sm text-gray-700">Phone</label>
                <input value={form.phone} onChange={(e)=>setForm((s)=>({...s, phone:e.target.value}))} className="w-full border rounded px-3 py-2" />
              </div>
            </div>

            <label className="text-sm text-gray-700">Birthdate</label>
            <input type="date" value={form.birthdate} onChange={(e)=>setForm((s)=>({...s, birthdate:e.target.value}))} className="w-full border rounded px-3 py-2" />
          </div>

          <div className="mt-4 flex justify-end gap-3">
            <button className="px-4 py-2 rounded bg-gray-100" onClick={()=>setEditing(false)} disabled={saving}>Cancel</button>
            <button className="px-4 py-2 rounded bg-blue-600 text-white" onClick={async ()=>{
              if (!user) return;
              setSaving(true);
              try {
                const payload = {
                  display_name: form.display_name,
                  avatar_url: form.avatar_url,
                  bio: form.bio,
                  location: form.location,
                  phone: form.phone,
                  birth_date: form.birthdate || null,
                };
                await updateUser(user.id, payload);
                const refreshed = await fetchProfileOverview();
                setOverview(refreshed);
                setEditing(false);
              } catch (err) {
                console.error("Save profile failed", err);
                alert("Failed to save profile");
              } finally {
                setSaving(false);
              }
            }} disabled={saving}>{saving?"Saving...":"Save"}</button>
          </div>
        </div>
      </div>
    )}

    </>
  );
}

