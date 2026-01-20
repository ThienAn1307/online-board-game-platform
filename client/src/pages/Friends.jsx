import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import Footer from "@/components/Footer";
import { toast } from "sonner";
import { getFriends, removeFriend, sendFriendRequest, getPendingRequests, acceptFriendRequest } from "@/lib/api/friends";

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

    const [sendingId, setSendingId] = useState(null);

    const unfriend = async (friendshipId) => {
        try {
            await removeFriend(friendshipId);
            // mark as removed so the row stays but button changes to "Kết bạn"
            setFriends((list) => list.map((it) => it.friendshipId === friendshipId ? { ...it, removed: true } : it));
            toast.success("Đã xóa bạn");
        } catch (err) {
            console.error("removeFriend error", err);
            toast.error("Xóa bạn thất bại");
        }
    };

    const sendRequest = async (friendId, friendshipId) => {
        try {
            setSendingId(friendshipId);
            await sendFriendRequest(friendId);
            setFriends((list) => list.map((it) => it.friendshipId === friendshipId ? { ...it, requested: true, removed: true } : it));
            toast.success("Đã gửi lời mời kết bạn");
        } catch (err) {
            console.error("sendFriendRequest error", err);
            toast.error("Gửi lời mời thất bại");
        } finally {
            setSendingId(null);
        }
    };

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

            toast.success("Đã chấp nhận lời mời");
        } catch (err) {
            console.error("acceptRequest error", err);
            toast.error("Chấp nhận thất bại");
        }
    };


    return (
        <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-zinc-950">
            <main className="flex-1 flex justify-center items-start px-4 py-4">
                <div className="w-full max-w-3xl py-6">
                    <div>
                                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                                    <div>
                                        <h1 className="text-3xl font-bold flex items-center gap-2">
                                            <Users className="h-8 w-8 text-primary" />
                                            Friends
                                        </h1>
                                        <p className="text-sm text-muted-foreground mt-1">People you are connected with</p>
                                    </div>
                                </div>
                                <div className="flex gap-2 mb-4">
                                    <Button size="sm" variant={activeTab === "friends" ? "default" : "ghost"} onClick={() => setActiveTab("friends")}>Friends</Button>
                                    <Button size="sm" variant={activeTab === "requests" ? "default" : "ghost"} onClick={() => setActiveTab("requests")}>Requests</Button>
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
                                        <p className="text-sm text-muted-foreground">Không có yêu cầu nào.</p>
                                    ) : (
                                        <div className="grid gap-2">
                                            {requests.map((r) => (
                                                <div key={r.id} className="flex items-center justify-between gap-4 rounded-md px-3 py-2 hover:bg-accent/50 dark:hover:bg-accent/30">
                                                    <div className="flex items-center gap-4">
                                                        <Avatar className="h-10 w-10 border border-border">
                                                            {r.avatar_url ? (
                                                                <AvatarImage src={r.avatar_url} alt={r.display_name || r.username} />
                                                            ) : (
                                                                <AvatarFallback>{(r.display_name || r.username || "A")[0].toUpperCase()}</AvatarFallback>
                                                            )}
                                                        </Avatar>
                                                        <div>
                                                            <div className="font-medium">{r.display_name || r.username}</div>
                                                            <div className="text-sm text-muted-foreground">@{r.username}</div>
                                                        </div>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <Button size="sm" onClick={() => acceptRequest(r.id)}>Chấp nhận</Button>
                                                        <Button size="sm" variant="destructive" onClick={() => unfriend(r.id)}>Từ chối</Button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    <div className="mt-2 flex items-center justify-end gap-2">
                                        <Button size="sm" variant="ghost" onClick={() => setReqPage((p) => Math.max(1, p - 1))} disabled={reqPage <= 1}>Previous</Button>
                                        <div className="text-sm text-muted-foreground">Page {reqPage} / {reqTotalPages}</div>
                                        <Button size="sm" variant="ghost" onClick={() => setReqPage((p) => Math.min(reqTotalPages, p + 1))} disabled={reqPage >= reqTotalPages}>Next</Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ) : (
                            <Card>
                                <CardHeader>
                                    <div>
                                        <CardTitle>Friends</CardTitle>
                                        <CardDescription>People you are connected with</CardDescription>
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
                                                                <AvatarImage src={f.avatar_url} alt={f.display_name || f.username} />
                                                            ) : (
                                                                <AvatarFallback>{(f.display_name || f.username || "A")[0].toUpperCase()}</AvatarFallback>
                                                            )}
                                                        </Avatar>
                                                        <div>
                                                            <div className="font-medium">{f.display_name || f.username}</div>
                                                            <div className="text-sm text-muted-foreground">@{f.username}</div>
                                                        </div>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); window.location.href = `/messages?user=${encodeURIComponent(f.id)}`; }}>
                                                            Message
                                                        </Button>
                                                        {!f.removed ? (
                                                            <Button variant="destructive" size="sm" onClick={(e) => { e.stopPropagation(); unfriend(f.friendshipId); }}>
                                                                Unfriend
                                                            </Button>
                                                        ) : (
                                                            f.requested ? (
                                                                <Button variant="outline" size="sm" disabled>
                                                                    Đã gửi
                                                                </Button>
                                                            ) : (
                                                                <Button variant="default" size="sm" onClick={(e) => { e.stopPropagation(); sendRequest(f.id, f.friendshipId); }} disabled={sendingId === f.friendshipId}>
                                                                    {sendingId === f.friendshipId ? "Đang gửi..." : "Kết bạn"}
                                                                </Button>
                                                            )
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    <div className="mt-4 flex items-center justify-end gap-2">
                                        <Button size="sm" variant="ghost" onClick={prevPage} disabled={page <= 1}>
                                            Previous
                                        </Button>
                                        <div className="text-sm text-muted-foreground">Page {page} / {totalPages}</div>
                                        <Button size="sm" variant="ghost" onClick={nextPage} disabled={page >= totalPages}>
                                            Next
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}