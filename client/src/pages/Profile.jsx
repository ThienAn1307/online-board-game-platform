import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast, Toaster } from "sonner";
import GameStatCard from "@/components/game/GameStatCard";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { fetchProfileOverview } from "@/lib/profile";
import { getFriends, getUserFriends } from "@/lib/api/friends";
import { updateUser } from "@/lib/api/users";
import { getPrivacySettings, updatePrivacySettings } from "@/lib/api/privacy";
import { fetchGames } from "@/lib/gamesCache";
import {
  User,
  Mail,
  MapPin,
  Phone,
  Calendar,
  Shield,
  Gamepad2,
  Trophy,
  Star,
  Users,
  Award,
  Heart,
  Edit,
  TrendingUp,
  ArrowLeft,
  Clock,
  Target,
  Lock,
  Eye,
  EyeOff,
  Settings,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function Profile() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [gameTypes, setGameTypes] = useState([]);
  const navigate = useNavigate();
  const { userId } = useParams(); // Get userId from URL params

  // Load games cache
  useEffect(() => {
    fetchGames()
      .then((games) => {
        setGameTypes(games.map((g) => g.type));
      })
      .catch((err) => {
        console.error("Failed to load games:", err);
      });
  }, []);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        // Fetch profile data - if userId exists, fetch that user's profile, otherwise current user
        const data = await fetchProfileOverview(userId);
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
  }, [userId]);

  // Overview stats
  const agg = overview?.aggregatedStats ?? null;
  const totalGamesPlayed = agg?.games_played ?? overview?.totalGamesPlayed ?? 0;
  const totalScore = agg?.total_score ?? overview?.totalScore ?? 0;
  const highestRank = overview?.highestRank ?? null;
  const favoriteGame = overview?.favoriteGame ?? null;
  const achievementsCount = agg?.achievements ?? 0;
  const friendsCount = agg?.friends ?? 0;

  const user = overview?.user ?? null;
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  const isOwnProfile = !userId || String(user?.id) === String(currentUser.id);

  const [editing, setEditing] = useState(false);
  const [editingPrivacy, setEditingPrivacy] = useState(false);
  const [showFriendsDialog, setShowFriendsDialog] = useState(false);
  const [friendsList, setFriendsList] = useState([]);
  const [friendsLoading, setFriendsLoading] = useState(false);
  const [friendsPage, setFriendsPage] = useState(1);
  const [friendsPagination, setFriendsPagination] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    display_name: "",
    avatar_url: "",
    bio: "",
    location: "",
    phone: "",
    birthdate: "",
  });
  const [_privacySettings, setPrivacySettings] = useState(null);
  const [privacyForm, setPrivacyForm] = useState({
    email_privacy: "private",
    phone_privacy: "private",
    birth_date_privacy: "private",
    location_privacy: "public",
    bio_privacy: "public",
    friends_list_privacy: "friends",
    achievements_privacy: "public",
  });

  useEffect(() => {
    if (overview?.user) {
      setForm({
        display_name: overview.user.display_name || "",
        avatar_url: overview.user.avatar_url || "",
        bio: overview.user.bio || "",
        location: overview.user.location || "",
        phone: overview.user.phone || "",
        birthdate: overview.user.birth_date
          ? overview.user.birth_date.split("T")[0]
          : "",
      });

      // Load privacy settings
      if (overview.user.id && isOwnProfile) {
        loadPrivacySettings(overview.user.id);
      } else {
        setPrivacySettings(null);
      }
    }
  }, [overview]);

  async function loadPrivacySettings(userId) {
    try {
      const settings = await getPrivacySettings(userId);
      setPrivacySettings(settings);
      setPrivacyForm({
        email_privacy: settings.email_privacy || "private",
        phone_privacy: settings.phone_privacy || "private",
        birth_date_privacy: settings.birth_date_privacy || "private",
        location_privacy: settings.location_privacy || "public",
        bio_privacy: settings.bio_privacy || "public",
        friends_list_privacy: settings.friends_list_privacy || "friends",
        achievements_privacy: settings.achievements_privacy || "public",
      });
    } catch (err) {
      console.error("Failed to load privacy settings", err);
    }
  }

  return (
    <>
      <Toaster position="top-center" richColors />
      <div className="max-w-7xl mx-auto">
        {/* User Profile Card */}
        <Card className="mb-6">
          <div className="p-6">
            <div className="flex flex-col md:flex-row gap-6">
              <Avatar className="h-24 w-24 border-2">
                {user?.avatar_url ? (
                  <AvatarImage src={user.avatar_url} />
                ) : (
                  <AvatarFallback className="bg-primary text-primary-foreground text-3xl">
                    {(user?.display_name || "U")[0]}
                  </AvatarFallback>
                )}
              </Avatar>

              <div className="flex-1 space-y-3">
                <div>
                  <div className="flex items-center gap-3">
                    <h2 className="text-2xl font-bold">
                      {user?.display_name || "Unknown"}
                    </h2>
                    {user?.is_admin && (
                      <div className="flex items-center gap-1 px-2 py-1 text-xs font-semibold bg-yellow-100 text-yellow-800 rounded-md">
                        <Shield className="h-3 w-3" />
                        Admin
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {user?.username ? `@${user.username}` : ""}
                  </p>
                </div>

                {user?.bio && (
                  <p className="text-sm text-muted-foreground italic">
                    "{user.bio}"
                  </p>
                )}

                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  {user?.email && (
                    <span className="flex items-center gap-1.5">
                      <Mail className="h-4 w-4" />
                      {user.email}
                    </span>
                  )}
                  {user?.location && (
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-4 w-4" />
                      {user.location}
                    </span>
                  )}
                  {user?.phone && (
                    <span className="flex items-center gap-1.5">
                      <Phone className="h-4 w-4" />
                      {user.phone}
                    </span>
                  )}
                  {user?.birth_date && (
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-4 w-4" />
                      {new Date(user.birth_date).toLocaleDateString()}
                    </span>
                  )}
                </div>

                <div className="pt-2">
                  {isOwnProfile && (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEditing(true)}
                        className="gap-2"
                      >
                        <Edit className="h-4 w-4" />
                        Edit Profile
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEditingPrivacy(true)}
                        className="gap-2 ml-2"
                      >
                        <Lock className="h-4 w-4" />
                        Privacy Settings
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <Gamepad2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Plays</p>
                <p className="text-xl font-bold">
                  {loading ? "..." : totalGamesPlayed}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-100 dark:bg-amber-900 rounded-lg">
                <Trophy className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Score</p>
                <p className="text-xl font-bold">
                  {loading ? "..." : totalScore.toLocaleString()}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                <TrendingUp className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Best Rank</p>
                <p className="text-xl font-bold">
                  {loading ? "..." : highestRank ? `#${highestRank}` : "—"}
                </p>
              </div>
            </div>
          </Card>

          <Card
            className="p-4 cursor-pointer hover:bg-accent transition-colors"
            onClick={() =>
              navigate(
                isOwnProfile
                  ? "/achievements"
                  : `/profile/${user?.id}/achievements`,
              )
            }
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                <Award className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Achievements</p>
                <p className="text-xl font-bold">
                  {loading ? "..." : achievementsCount}
                </p>
              </div>
            </div>
          </Card>

          <Card
            className="p-4 cursor-pointer hover:bg-accent transition-colors"
            onClick={async () => {
              setShowFriendsDialog(true);
              setFriendsPage(1);
              // fetch first page
              try {
                setFriendsLoading(true);
                const data = isOwnProfile
                  ? await getFriends(1, 5)
                  : await getUserFriends(user?.id, 1, 5);
                console.log("Friends data:", data);
                setFriendsList(data.friends || []);
                setFriendsPagination(data.pagination || null);
              } catch (err) {
                console.error("Failed to load friends", err);
                setFriendsList([]);
                setFriendsPagination(null);
              } finally {
                setFriendsLoading(false);
              }
            }}
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-pink-100 dark:bg-pink-900 rounded-lg">
                <Users className="h-5 w-5 text-pink-600 dark:text-pink-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Friends</p>
                <p className="text-xl font-bold">
                  {loading ? "..." : friendsCount}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-100 dark:bg-indigo-900 rounded-lg">
                <Heart className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Favorite</p>
                <p className="text-sm font-bold truncate">
                  {loading ? "..." : favoriteGame || "—"}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Game Mastery Section */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-6">
            <Target className="h-5 w-5" />
            <h2 className="text-xl font-bold">Game Mastery</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(() => {
              const GAME_TYPES = gameTypes; // Use dynamic game types from state
              const ordered = favoriteGame
                ? [
                    favoriteGame,
                    ...GAME_TYPES.filter((g) => g !== favoriteGame),
                  ]
                : GAME_TYPES;
              return ordered.map((g) => {
                const gd = overview?.games?.[g] ?? null;
                const plays = (gd?.scores && gd.scores.length) || 0;
                const high =
                  gd?.scores && gd.scores.length
                    ? Math.max(...gd.scores.map((s) => s.score || 0))
                    : null;
                const totalTime =
                  gd?.scores && gd.scores.length
                    ? gd.scores.reduce((t, s) => t + (s.time_elapsed || 0), 0)
                    : null;
                return (
                  <GameStatCard
                    key={g}
                    gameType={g}
                    plays={plays}
                    highScore={high}
                    totalTime={totalTime}
                    rank={gd?.global_rank ?? null}
                    isFavorite={favoriteGame === g}
                  />
                );
              });
            })()}
          </div>
        </Card>
      </div>

      {/* Edit Profile Dialog */}
      {editing && (
        <div className="fixed inset-0 bg-black/40 dark:bg-black/60 flex items-center justify-center z-50">
          <div className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-lg p-6 shadow-lg">
            <h3 className="text-lg font-semibold mb-4">Edit Profile</h3>
            <div className="grid grid-cols-1 gap-3">
              <label className="text-sm text-gray-700 dark:text-gray-300">
                Display name
              </label>
              <input
                value={form.display_name}
                onChange={(e) =>
                  setForm((s) => ({ ...s, display_name: e.target.value }))
                }
                className="w-full border dark:border-zinc-700 rounded px-3 py-2 bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-100"
              />

              <label className="text-sm text-gray-700 dark:text-gray-300">
                Avatar URL
              </label>
              <input
                value={form.avatar_url}
                onChange={(e) =>
                  setForm((s) => ({ ...s, avatar_url: e.target.value }))
                }
                className="w-full border dark:border-zinc-700 rounded px-3 py-2 bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-100"
              />

              <label className="text-sm text-gray-700 dark:text-gray-300">
                Bio
              </label>
              <textarea
                value={form.bio}
                onChange={(e) =>
                  setForm((s) => ({ ...s, bio: e.target.value }))
                }
                className="w-full border dark:border-zinc-700 rounded px-3 py-2 bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-100"
                rows={3}
              />

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm text-gray-700 dark:text-gray-300">
                    Location
                  </label>
                  <input
                    value={form.location}
                    onChange={(e) =>
                      setForm((s) => ({ ...s, location: e.target.value }))
                    }
                    className="w-full border dark:border-zinc-700 rounded px-3 py-2 bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-100"
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-700 dark:text-gray-300">
                    Phone
                  </label>
                  <input
                    value={form.phone}
                    onChange={(e) =>
                      setForm((s) => ({ ...s, phone: e.target.value }))
                    }
                    className="w-full border dark:border-zinc-700 rounded px-3 py-2 bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-100"
                  />
                </div>
              </div>

              <label className="text-sm text-gray-700 dark:text-gray-300">
                Birthdate
              </label>
              <input
                type="date"
                value={form.birthdate}
                onChange={(e) =>
                  setForm((s) => ({ ...s, birthdate: e.target.value }))
                }
                className="w-full border dark:border-zinc-700 rounded px-3 py-2 bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-100"
              />
            </div>

            <div className="mt-4 flex justify-end gap-3">
              <button
                className="px-4 py-2 rounded bg-gray-100 dark:bg-zinc-800 text-gray-900 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-zinc-700"
                onClick={() => setEditing(false)}
                disabled={saving}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 rounded bg-blue-600 dark:bg-blue-700 text-white hover:bg-blue-700 dark:hover:bg-blue-600"
                onClick={async () => {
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
                    toast.success("Profile updated successfully");
                  } catch (err) {
                    console.error("Save profile failed", err);
                    toast.error("Failed to save profile");
                  } finally {
                    setSaving(false);
                  }
                }}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Privacy Settings Dialog */}
      {editingPrivacy && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="w-full max-w-2xl bg-background rounded-lg p-6 shadow-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center gap-2 mb-4">
              <Lock className="h-5 w-5" />
              <h3 className="text-lg font-semibold">Privacy Settings</h3>
            </div>

            <p className="text-sm text-muted-foreground mb-6">
              Control who can see your profile information
            </p>

            <div className="space-y-4">
              {/* Email Privacy */}
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="font-medium">Email Address</p>
                    <p className="text-xs text-muted-foreground">
                      Who can see your email
                    </p>
                  </div>
                </div>
                <Select
                  value={privacyForm.email_privacy}
                  onValueChange={(value) =>
                    setPrivacyForm((s) => ({ ...s, email_privacy: value }))
                  }
                >
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public</SelectItem>
                    <SelectItem value="friends">Friends</SelectItem>
                    <SelectItem value="private">Private</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Phone Privacy */}
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="font-medium">Phone Number</p>
                    <p className="text-xs text-muted-foreground">
                      Who can see your phone
                    </p>
                  </div>
                </div>
                <Select
                  value={privacyForm.phone_privacy}
                  onValueChange={(value) =>
                    setPrivacyForm((s) => ({ ...s, phone_privacy: value }))
                  }
                >
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public</SelectItem>
                    <SelectItem value="friends">Friends</SelectItem>
                    <SelectItem value="private">Private</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Birth Date Privacy */}
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="font-medium">Birth Date</p>
                    <p className="text-xs text-muted-foreground">
                      Who can see your birthday
                    </p>
                  </div>
                </div>
                <Select
                  value={privacyForm.birth_date_privacy}
                  onValueChange={(value) =>
                    setPrivacyForm((s) => ({ ...s, birth_date_privacy: value }))
                  }
                >
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public</SelectItem>
                    <SelectItem value="friends">Friends</SelectItem>
                    <SelectItem value="private">Private</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Location Privacy */}
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="font-medium">Location</p>
                    <p className="text-xs text-muted-foreground">
                      Who can see your location
                    </p>
                  </div>
                </div>
                <Select
                  value={privacyForm.location_privacy}
                  onValueChange={(value) =>
                    setPrivacyForm((s) => ({ ...s, location_privacy: value }))
                  }
                >
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public</SelectItem>
                    <SelectItem value="friends">Friends</SelectItem>
                    <SelectItem value="private">Private</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Bio Privacy */}
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="font-medium">Bio</p>
                    <p className="text-xs text-muted-foreground">
                      Who can see your bio
                    </p>
                  </div>
                </div>
                <Select
                  value={privacyForm.bio_privacy}
                  onValueChange={(value) =>
                    setPrivacyForm((s) => ({ ...s, bio_privacy: value }))
                  }
                >
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public</SelectItem>
                    <SelectItem value="friends">Friends</SelectItem>
                    <SelectItem value="private">Private</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Friends List Privacy */}
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="font-medium">Friends List</p>
                    <p className="text-xs text-muted-foreground">
                      Who can see your friends
                    </p>
                  </div>
                </div>
                <Select
                  value={privacyForm.friends_list_privacy}
                  onValueChange={(value) =>
                    setPrivacyForm((s) => ({
                      ...s,
                      friends_list_privacy: value,
                    }))
                  }
                >
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public</SelectItem>
                    <SelectItem value="friends">Friends</SelectItem>
                    <SelectItem value="private">Private</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Achievements Privacy */}
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Award className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="font-medium">Achievements</p>
                    <p className="text-xs text-muted-foreground">
                      Who can see your achievements
                    </p>
                  </div>
                </div>
                <Select
                  value={privacyForm.achievements_privacy}
                  onValueChange={(value) =>
                    setPrivacyForm((s) => ({
                      ...s,
                      achievements_privacy: value,
                    }))
                  }
                >
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public</SelectItem>
                    <SelectItem value="friends">Friends</SelectItem>
                    <SelectItem value="private">Private</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setEditingPrivacy(false)}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button
                onClick={async () => {
                  if (!user) return;
                  setSaving(true);
                  try {
                    await updatePrivacySettings(user.id, privacyForm);
                    await loadPrivacySettings(user.id);
                    setEditingPrivacy(false);
                    toast.success("Privacy settings updated successfully");
                  } catch (err) {
                    console.error("Save privacy settings failed", err);
                    toast.error("Failed to save privacy settings");
                  } finally {
                    setSaving(false);
                  }
                }}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Friends Dialog */}
      {showFriendsDialog && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="w-full max-w-2xl bg-background rounded-lg p-6 shadow-lg max-h-[80vh] overflow-y-auto">
            <div className="flex items-center gap-4 mb-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowFriendsDialog(false)}
                className="shrink-0"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div>
                <h3 className="text-lg font-semibold">
                  {user?.display_name || user?.username}'s Friends
                </h3>
                <p className="text-sm text-muted-foreground">
                  People connected with this user
                </p>
              </div>
              {friendsPagination && (
                <div className="ml-auto text-sm text-muted-foreground">
                  {friendsPagination.total} Total
                </div>
              )}
            </div>

            <div>
              {friendsLoading ? (
                <div className="flex items-center justify-center py-12 text-muted-foreground">
                  Loading...
                </div>
              ) : friendsList.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <p className="text-sm">No friends found.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {friendsList.map((fs) => {
                    const friendId =
                      fs.friend?.id || fs.user_id || fs.friend_id;
                    const friend = fs.friend || {};
                    return (
                      <div
                        key={fs.id}
                        className="flex items-center justify-between gap-4 p-3 rounded-md hover:bg-accent/50"
                      >
                        <div
                          className="flex items-center gap-3 cursor-pointer"
                          onClick={() => {
                            setShowFriendsDialog(false);
                            navigate(`/profile/${friendId}`);
                          }}
                        >
                          <Avatar className="h-10 w-10">
                            {friend.avatar_url ? (
                              <AvatarImage src={friend.avatar_url} />
                            ) : (
                              <AvatarFallback>
                                {
                                  (friend.display_name ||
                                    friend.username ||
                                    "U")[0]
                                }
                              </AvatarFallback>
                            )}
                          </Avatar>
                          <div>
                            <div className="font-medium">
                              {friend.display_name || friend.username}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              @{friend.username}
                            </div>
                          </div>
                        </div>
                        <div>
                          {/* No actions when viewing other's friends; owner could have actions here */}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Pagination controls */}
              {friendsPagination && friendsPagination.totalPages > 1 && (
                <div className="mt-4 flex items-center justify-center gap-1">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={async () => {
                      setFriendsPage(1);
                      setFriendsLoading(true);
                      try {
                        const data = isOwnProfile
                          ? await getFriends(1, 5)
                          : await getUserFriends(user?.id, 1, 5);
                        setFriendsList(data.friends || []);
                        setFriendsPagination(data.pagination || null);
                      } catch (err) {
                        console.error(err);
                      }
                      setFriendsLoading(false);
                    }}
                    disabled={(friendsPage || 1) === 1}
                  >
                    «
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={async () => {
                      const next = Math.max(1, (friendsPage || 1) - 1);
                      setFriendsPage(next);
                      setFriendsLoading(true);
                      try {
                        const data = isOwnProfile
                          ? await getFriends(next, 5)
                          : await getUserFriends(user?.id, next, 5);
                        setFriendsList(data.friends || []);
                        setFriendsPagination(data.pagination || null);
                      } catch (err) {
                        console.error(err);
                      }
                      setFriendsLoading(false);
                    }}
                    disabled={(friendsPage || 1) <= 1}
                  >
                    ‹
                  </Button>

                  {Array.from(
                    { length: Math.min(5, friendsPagination.totalPages) },
                    (_, i) => {
                      let pageNum;
                      const currentPage = friendsPage || 1;
                      const totalPages = friendsPagination.totalPages;

                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }

                      return (
                        <Button
                          key={pageNum}
                          variant={
                            currentPage === pageNum ? "default" : "outline"
                          }
                          size="icon"
                          className="h-8 w-8"
                          onClick={async () => {
                            setFriendsPage(pageNum);
                            setFriendsLoading(true);
                            try {
                              const data = isOwnProfile
                                ? await getFriends(pageNum, 5)
                                : await getUserFriends(user?.id, pageNum, 5);
                              setFriendsList(data.friends || []);
                              setFriendsPagination(data.pagination || null);
                            } catch (err) {
                              console.error(err);
                            }
                            setFriendsLoading(false);
                          }}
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
                    onClick={async () => {
                      const next = Math.min(
                        friendsPagination.totalPages,
                        (friendsPage || 1) + 1,
                      );
                      setFriendsPage(next);
                      setFriendsLoading(true);
                      try {
                        const data = isOwnProfile
                          ? await getFriends(next, 5)
                          : await getUserFriends(user?.id, next, 5);
                        setFriendsList(data.friends || []);
                        setFriendsPagination(data.pagination || null);
                      } catch (err) {
                        console.error(err);
                      }
                      setFriendsLoading(false);
                    }}
                    disabled={
                      (friendsPage || 1) >= friendsPagination.totalPages
                    }
                  >
                    ›
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={async () => {
                      const lastPage = friendsPagination.totalPages;
                      setFriendsPage(lastPage);
                      setFriendsLoading(true);
                      try {
                        const data = isOwnProfile
                          ? await getFriends(lastPage, 5)
                          : await getUserFriends(user?.id, lastPage, 5);
                        setFriendsList(data.friends || []);
                        setFriendsPagination(data.pagination || null);
                      } catch (err) {
                        console.error(err);
                      }
                      setFriendsLoading(false);
                    }}
                    disabled={
                      (friendsPage || 1) >= friendsPagination.totalPages
                    }
                  >
                    »
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
