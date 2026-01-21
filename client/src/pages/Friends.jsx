import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  getFriends,
  removeFriend,
  sendFriendRequest,
  getPendingRequests,
  acceptFriendRequest,
  rejectFriendRequest,
} from "@/lib/api/friends";

export default function Friends() {
  const navigate = useNavigate();
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const LIMIT = 5;

  const [reqPage, setReqPage] = useState(1);
  const [reqTotalPages, setReqTotalPages] = useState(1);
  const [activeTab, setActiveTab] = useState("friends");

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    getFriends(page, LIMIT)
      .then((data) => {
        if (!mounted) return;
        const list = (data?.friends || []).map((fs) => ({
          friendshipId: fs.id,
          id: fs.friend?.id || fs.user_id || fs.friend_id,
          username: fs.friend?.username,
          display_name: fs.friend?.display_name,
          avatar_url: fs.friend?.avatar_url,
        }));
        setFriends(list);
        setTotalPages(data?.pagination?.totalPages || 1);
      })
      .catch(() => {
        if (!mounted) return;
        setFriends([]);
        setTotalPages(1);
      })
      .finally(() => mounted && setLoading(false));

    return () => {
      mounted = false;
    };
  }, [page]);

  useEffect(() => {
    let mounted = true;
    setLoadingRequests(true);
    getPendingRequests(reqPage, LIMIT)
      .then((data) => {
        if (!mounted) return;
        const list = (data?.requests || []).map((r) => ({
          id: r.id,
          requesterId: r.user_id,
          username: r.requester?.username,
          display_name: r.requester?.display_name,
          avatar_url: r.requester?.avatar_url,
        }));
        setRequests(list);
        setReqTotalPages(data?.pagination?.totalPages || 1);
      })
      .catch(() => {
        if (!mounted) return;
        setRequests([]);
        setReqTotalPages(1);
      })
      .finally(() => mounted && setLoadingRequests(false));

    return () => {
      mounted = false;
    };
  }, [reqPage]);

  const prevPage = () => setPage((p) => Math.max(1, p - 1));
  const nextPage = () => setPage((p) => Math.min(totalPages, p + 1));

  const prevReqPage = () => setReqPage((p) => Math.max(1, p - 1));
  const nextReqPage = () => setReqPage((p) => Math.min(reqTotalPages, p + 1));

  const prevSearchPage = () => {
    const p = Math.max(1, searchPage - 1);
    if (p === searchPage) return;
    searchUsers(searchTerm, p);
  };

  const nextSearchPage = () => {
    const p = Math.min(searchTotalPages, searchPage + 1);
    if (p === searchPage) return;
    searchUsers(searchTerm, p);
  };

  const [sendingId, setSendingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const searchDebounceRef = useRef(null); // to debounce search input (wait until user stops typing)
  const [searchPage, setSearchPage] = useState(1);
  const [searchTotalPages, setSearchTotalPages] = useState(1);

  const unfriend = async (friendshipId) => {
    try {
      await removeFriend(friendshipId);
      // mark as removed so the row stays but button changes to "Kết bạn"
      setFriends((list) =>
        list.map((it) =>
          it.friendshipId === friendshipId ? { ...it, removed: true } : it,
        ),
      );
      toast.success("Friend removed");
    } catch (err) {
      console.error("removeFriend error", err);
      toast.error("Xóa bạn thất bại");
    }
  };

  const sendRequest = async (friendId, friendshipId) => {
    try {
      setSendingId(friendshipId);
      await sendFriendRequest(friendId);
      setFriends((list) =>
        list.map((it) =>
          it.friendshipId === friendshipId
            ? { ...it, requested: true, removed: true }
            : it,
        ),
      );
      toast.success("Friend request sent");
    } catch (err) {
      console.error("sendFriendRequest error", err);
      toast.error("Failed to send friend request");
    } finally {
      setSendingId(null);
    }
  };

  const sendRequestFromSearch = async (userId, idx) => {
    try {
      // mark sending per-item in searchResults
      setSearchResults((s) =>
        s.map((it, i) => (i === idx ? { ...it, sending: true } : it)),
      );
      await sendFriendRequest(userId);
      setSearchResults((s) =>
        s.map((it, i) =>
          i === idx ? { ...it, requested: true, sending: false } : it,
        ),
      );
      toast.success("Friend request sent");
    } catch (err) {
      console.error("sendFriendRequest error", err);
      setSearchResults((s) =>
        s.map((it, i) => (i === idx ? { ...it, sending: false } : it)),
      );
      toast.error("Failed to send friend request");
    }
  };

  async function searchUsers(term, page = 1) {
    if (!term || term.trim() === "") {
      setSearchResults([]);
      setSearchPage(1);
      setSearchTotalPages(1);
      return;
    }
    setSearchLoading(true);
    try {
      const token = localStorage.getItem("token");
      const headers = Object.assign(
        {},
        token ? { Authorization: `Bearer ${token}` } : {},
      );
      let serverResults = [];
      try {
        const limit = LIMIT || 5;
        const res = await fetch(
          `/api/users/search?search=${encodeURIComponent(term)}&limit=${limit}&page=${page}`,
          { headers },
        );
        if (res.ok) {
          const data = await res.json();
          serverResults = Array.isArray(data.users) ? data.users : [];
          // Filter out inactive users
          serverResults = serverResults.filter((u) => u.is_active !== false);
          const pag = data.pagination || {};
          const pages =
            pag.pages || (pag.total ? Math.ceil(pag.total / limit) : 1);
          setSearchTotalPages(pages || 1);
          setSearchPage(page);
        }
        // mark results that are already friends and sort them first
        try {
          const friendMap = new Map();
          (friends || []).forEach((f) => {
            const fid = f && (f.id || f.user_id || f.friend_id);
            if (fid && !f.removed)
              friendMap.set(
                String(fid),
                f.friendshipId || f.friendshipId === 0 ? f.friendshipId : f.id,
              );
          });
          serverResults = serverResults
            .map((u) => {
              const uid = u.id || u.user_id || u._id || u.userId || u.user_id;
              const fm = friendMap.get(String(uid));
              return { ...u, isFriend: Boolean(fm), friendshipId: fm };
            })
            .sort((a, b) => {
              if (a.isFriend === b.isFriend) return 0;
              return a.isFriend ? -1 : 1;
            });
        } catch (e) {
          // ignore mapping errors
        }
      } catch (e) {
        console.warn("server user search failed", e);
      }
      setSearchResults(serverResults);
    } catch (err) {
      console.error("searchUsers", err);
      setSearchResults([]);
      setSearchTotalPages(1);
      setSearchPage(1);
    } finally {
      setSearchLoading(false);
    }
  }

  const acceptRequest = async (requestId) => {
    try {
      await acceptFriendRequest(requestId);
      setRequests((list) => list.filter((r) => r.id !== requestId));
      // refresh friends list for current page
      setLoading(true);
      getFriends(page, LIMIT)
        .then((data) => {
          const list = (data?.friends || []).map((fs) => ({
            friendshipId: fs.id,
            id: fs.friend?.id || fs.user_id || fs.friend_id,
            username: fs.friend?.username,
            display_name: fs.friend?.display_name,
            avatar_url: fs.friend?.avatar_url,
          }));
          setFriends(list);
          setTotalPages(data?.pagination?.totalPages || 1);
        })
        .catch(() => {})
        .finally(() => setLoading(false));

      toast.success("Friend request accepted");
    } catch (err) {
      console.error("acceptRequest error", err);
      toast.error("Failed to accept request");
    }
  };

  const rejectRequest = async (requestId) => {
    try {
      await rejectFriendRequest(requestId);
      setRequests((list) => list.filter((r) => r.id !== requestId));
      toast.success("Friend request rejected");
    } catch (err) {
      console.error("rejectRequest error", err);
      toast.error("Failed to reject request");
    }
  };

  return (
    <div className="flex flex-col bg-zinc-50 dark:bg-zinc-950">
      <main className="flex-1 flex justify-center items-start px-4 py-4">
        <div className="w-full max-w-3xl py-6">
          <div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <div>
                <h1 className="text-3xl font-bold flex items-center gap-2">
                  <Users className="h-8 w-8 text-primary" />
                  Friends
                </h1>
                <p className="text-sm text-muted-foreground mt-1">
                  People you are connected with
                </p>
              </div>
            </div>
            <div className="flex gap-2 mb-4">
              <Button
                size="sm"
                variant={activeTab === "friends" ? "default" : "ghost"}
                onClick={() => setActiveTab("friends")}
              >
                Friends
              </Button>
              <Button
                size="sm"
                variant={activeTab === "requests" ? "default" : "ghost"}
                onClick={() => setActiveTab("requests")}
              >
                Requests
              </Button>
              <Button
                size="sm"
                variant={activeTab === "find" ? "default" : "ghost"}
                onClick={() => setActiveTab("find")}
              >
                Find
              </Button>
            </div>

            {activeTab === "requests" ? (
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>Friend Requests</CardTitle>
                    <CardDescription>Incoming friend requests</CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  {loadingRequests ? (
                    <p>Loading...</p>
                  ) : requests.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      No pending requests.
                    </p>
                  ) : (
                    <div className="grid gap-2">
                      {requests.map((r) => (
                        <div
                          key={r.id}
                          className="flex items-center justify-between gap-4 rounded-md px-3 py-2 hover:bg-accent/50 dark:hover:bg-accent/30"
                        >
                          <div className="flex items-center gap-4">
                            <Avatar className="h-10 w-10 border border-border">
                              {r.avatar_url ? (
                                <AvatarImage
                                  src={r.avatar_url}
                                  alt={r.display_name || r.username}
                                />
                              ) : (
                                <AvatarFallback>
                                  {(r.display_name ||
                                    r.username ||
                                    "A")[0].toUpperCase()}
                                </AvatarFallback>
                              )}
                            </Avatar>
                            <div>
                              <div className="font-medium">
                                {r.display_name || r.username}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                @{r.username}
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => acceptRequest(r.id)}
                            >
                              Accept
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => rejectRequest(r.id)}
                            >
                              Reject
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="mt-2 flex items-center justify-center gap-1">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setReqPage(1)}
                      disabled={reqPage === 1}
                    >
                      «
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={prevReqPage}
                      disabled={reqPage <= 1}
                    >
                      ‹
                    </Button>

                    {Array.from(
                      { length: Math.min(5, reqTotalPages) },
                      (_, i) => {
                        let pageNum;
                        if (reqTotalPages <= 5) {
                          pageNum = i + 1;
                        } else if (reqPage <= 3) {
                          pageNum = i + 1;
                        } else if (reqPage >= reqTotalPages - 2) {
                          pageNum = reqTotalPages - 4 + i;
                        } else {
                          pageNum = reqPage - 2 + i;
                        }

                        return (
                          <Button
                            key={pageNum}
                            variant={
                              reqPage === pageNum ? "default" : "outline"
                            }
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => setReqPage(pageNum)}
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
                      onClick={nextReqPage}
                      disabled={reqPage >= reqTotalPages}
                    >
                      ›
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setReqPage(reqTotalPages)}
                      disabled={reqPage >= reqTotalPages}
                    >
                      »
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : activeTab === "find" ? (
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>Find Users</CardTitle>
                    <CardDescription>
                      Search users by name or email
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="mb-3">
                    <label className="sr-only">Find user</label>
                    <div className="flex gap-2">
                      <input
                        value={searchTerm}
                        onChange={(e) => {
                          const v = e.target.value;
                          setSearchTerm(v);
                          if (searchDebounceRef.current)
                            clearTimeout(searchDebounceRef.current);
                          searchDebounceRef.current = setTimeout(() => {
                            setSearchPage(1);
                            searchUsers(v, 1);
                          }, 300);
                        }}
                        placeholder="Search by name / email"
                        className="flex-1 rounded-md border px-2 py-1"
                      />
                    </div>
                    {searchLoading && (
                      <div className="text-sm text-muted-foreground">
                        Searching...
                      </div>
                    )}
                    {searchTerm.trim() !== "" && (
                      <>
                        {!searchLoading && searchResults.length === 0 && (
                          <div className="text-sm text-muted-foreground">
                            No users found
                          </div>
                        )}
                        <ul className="mt-2 space-y-1 max-h-[50vh] overflow-y-auto pr-1">
                          {searchResults.map((u, idx) => (
                            <li
                              key={u.id || u.user_id || u._id || u.email}
                              className="cursor-pointer rounded p-1 hover:bg-slate-50 dark:hover:bg-zinc-800 flex items-center justify-between"
                              onClick={() =>
                                navigate(
                                  `/profile/${u.id || u.user_id || u._id || u.email}`,
                                )
                              }
                            >
                              <div className="flex items-center gap-2">
                                <Avatar className="h-8 w-8">
                                  {u.avatar_url ? (
                                    <AvatarImage
                                      src={u.avatar_url}
                                      alt={u.display_name || u.username}
                                    />
                                  ) : (
                                    <AvatarFallback>
                                      {(u.display_name ||
                                        u.username ||
                                        "U")[0].toUpperCase()}
                                    </AvatarFallback>
                                  )}
                                </Avatar>
                                <div>
                                  <div className="text-sm font-medium">
                                    {u.display_name ||
                                      u.username ||
                                      `User ${u.id || u.user_id || u._id || u.email}`}
                                  </div>
                                  <div className="text-xs text-muted-foreground">
                                    {u.email || u.username}
                                  </div>
                                </div>
                              </div>
                              <div>
                                {u.isFriend ? (
                                  <Button size="sm" variant="outline" disabled>
                                    Friends
                                  </Button>
                                ) : u.requested ? (
                                  <Button size="sm" variant="outline" disabled>
                                    Sent
                                  </Button>
                                ) : u.sending ? (
                                  <Button size="sm" variant="outline" disabled>
                                    Sending...
                                  </Button>
                                ) : (
                                  <Button
                                    size="sm"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      sendRequestFromSearch(
                                        u.id || u.user_id || u._id,
                                        idx,
                                      );
                                    }}
                                  >
                                    Add Friend
                                  </Button>
                                )}
                              </div>
                            </li>
                          ))}
                        </ul>
                        <div className="mt-4 flex items-center justify-center gap-1">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => searchUsers(searchTerm, 1)}
                            disabled={searchPage === 1}
                          >
                            «
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={prevSearchPage}
                            disabled={searchPage <= 1}
                          >
                            ‹
                          </Button>

                          {Array.from(
                            { length: Math.min(5, searchTotalPages) },
                            (_, i) => {
                              let pageNum;
                              if (searchTotalPages <= 5) {
                                pageNum = i + 1;
                              } else if (searchPage <= 3) {
                                pageNum = i + 1;
                              } else if (searchPage >= searchTotalPages - 2) {
                                pageNum = searchTotalPages - 4 + i;
                              } else {
                                pageNum = searchPage - 2 + i;
                              }

                              return (
                                <Button
                                  key={pageNum}
                                  variant={
                                    searchPage === pageNum
                                      ? "default"
                                      : "outline"
                                  }
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={() =>
                                    searchUsers(searchTerm, pageNum)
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
                            onClick={nextSearchPage}
                            disabled={searchPage >= searchTotalPages}
                          >
                            ›
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() =>
                              searchUsers(searchTerm, searchTotalPages)
                            }
                            disabled={searchPage >= searchTotalPages}
                          >
                            »
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>Friends</CardTitle>
                    <CardDescription>
                      People you are connected with
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <p>Loading...</p>
                  ) : friends.length === 0 ? (
                    <p>No friends yet.</p>
                  ) : (
                    <div className="grid gap-2">
                      {friends.map((f) => (
                        <div
                          key={f.friendshipId}
                          onClick={() => navigate(`/profile/${f.id}`)}
                          className="flex items-center justify-between gap-4 rounded-md px-3 py-2 hover:bg-accent/50 dark:hover:bg-accent/30 cursor-pointer"
                        >
                          <div className="flex items-center gap-4">
                            <Avatar className="h-10 w-10 border border-border">
                              {f.avatar_url ? (
                                <AvatarImage
                                  src={f.avatar_url}
                                  alt={f.display_name || f.username}
                                />
                              ) : (
                                <AvatarFallback>
                                  {(f.display_name ||
                                    f.username ||
                                    "A")[0].toUpperCase()}
                                </AvatarFallback>
                              )}
                            </Avatar>
                            <div>
                              <div className="font-medium">
                                {f.display_name || f.username}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                @{f.username}
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                window.location.href = `/messages?user=${encodeURIComponent(f.id)}`;
                              }}
                            >
                              Message
                            </Button>
                            {!f.removed ? (
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  unfriend(f.friendshipId);
                                }}
                              >
                                Unfriend
                              </Button>
                            ) : f.requested ? (
                              <Button variant="outline" size="sm" disabled>
                                Sent
                              </Button>
                            ) : (
                              <Button
                                variant="default"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  sendRequest(f.id, f.friendshipId);
                                }}
                                disabled={sendingId === f.friendshipId}
                              >
                                {sendingId === f.friendshipId
                                  ? "Sending..."
                                  : "Add Friend"}
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-4 flex items-center justify-center gap-1">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setPage(1)}
                      disabled={page === 1}
                    >
                      «
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={prevPage}
                      disabled={page <= 1}
                    >
                      ‹
                    </Button>

                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (page <= 3) {
                        pageNum = i + 1;
                      } else if (page >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = page - 2 + i;
                      }

                      return (
                        <Button
                          key={pageNum}
                          variant={page === pageNum ? "default" : "outline"}
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => setPage(pageNum)}
                        >
                          {pageNum}
                        </Button>
                      );
                    })}

                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={nextPage}
                      disabled={page >= totalPages}
                    >
                      ›
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setPage(totalPages)}
                      disabled={page >= totalPages}
                    >
                      »
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
