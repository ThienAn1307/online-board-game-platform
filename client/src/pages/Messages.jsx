import React, { useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { MessageSquare } from "lucide-react";
import useMessages from "@/hooks/useMessages";

const Messages = () => {
  const debounceRef = useRef(null);
  const {
    threads, // array of conversation threads
    selectedUser, // currently selected user or conversation
    conversation, // messages in the current conversation
    loadMoreConversation,
    conversationHasMore,
    conversationLoading,
    loading, // loading state for threads
    text, // current message text
    setText,
    bottomRef, // ref to scroll to bottom
    typingUsers, // users who are currently typing
    searchTerm, // current search term
    setSearchTerm,
    searchResults, // results from user search
    searchLoading, // loading state for search
    openConversation,
    searchUsers,
    handleSend,
    handleTyping,
    currentUser, // the current logged-in user
  } = useMessages();
  const selectedUserId = selectedUser && (selectedUser.id || selectedUser);
  useEffect(() => {
    try {
      const u = new URLSearchParams(window.location.search).get("user");
      if (u && !selectedUserId) {
        openConversation(u);
      }
    } catch (e) {}
    // run only on mount to avoid repeatedly calling openConversation
  }, []);

  return (
    <>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <MessageSquare className="h-8 w-8 text-primary" />
            Messages
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Chat with your friends and other players
          </p>
        </div>
      </div>

      <div className="flex h-full gap-4">
        {/* Left Sidebar - Inbox */}
        <div className="w-full md:w-1/3">
          <div className="h-full rounded-lg bg-white p-3 shadow-sm dark:bg-zinc-900 flex flex-col">
            <h3 className="mb-2 text-lg font-medium">Inbox</h3>
            <div className="mb-3">
              <label className="sr-only">Find user</label>
              <div className="flex gap-2">
                <input
                  value={searchTerm}
                  onChange={(e) => {
                    const v = e.target.value;
                    setSearchTerm(v);
                    if (debounceRef.current) clearTimeout(debounceRef.current);
                    debounceRef.current = setTimeout(() => {
                      searchUsers(v);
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
                    {searchResults.map((u) => (
                      <li
                        key={u.id || u.user_id || u._id || u.email}
                        className="cursor-pointer rounded p-1 hover:bg-slate-50 dark:hover:bg-zinc-800"
                        onClick={async () => {
                          try {
                            const pid = u.id || u.user_id || u._id;
                            await fetch(`/api/conversations`, {
                              method: "POST",
                              body: JSON.stringify({ to: pid }),
                              headers: { "Content-Type": "application/json" },
                            });
                          } catch {
                            // Ignore conversation creation errors
                          }
                          openConversation(u);
                        }}
                      >
                        <div className="flex items-center gap-2">
                          <img
                            src={
                              u.avatar_url ||
                              `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.id || u.user_id || u._id || u.email}`
                            }
                            alt="avatar"
                            className="h-8 w-8 rounded-full object-cover"
                          />
                          <div>
                            <div className="text-sm font-medium">
                              {u.display_name ||
                                u.username ||
                                `User ${u.id || u.user_id || u._id || u.email}`}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {u.email}
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>

            {searchTerm.trim() === "" && (
              <>
                {!loading && threads.length === 0 && (
                  <div className="text-sm text-muted-foreground">
                    No messages
                  </div>
                )}
                <div className="flex-1 max-h-[50vh] overflow-auto">
                  <ul className="space-y-2">
                    {threads.map((t) => (
                      <li
                        key={t.otherId}
                        className={`cursor-pointer rounded-md p-2 hover:bg-slate-50 dark:hover:bg-zinc-800 ${String(t.otherId) === String(selectedUserId) ? "bg-slate-50 dark:bg-zinc-800" : ""}`}
                        onClick={() => openConversation(t.user || t.otherId)}
                      >
                        <div className="flex items-start gap-3">
                          <img
                            src={t.avatar}
                            alt={t.name}
                            className="h-10 w-10 rounded-full object-cover"
                          />
                          <div className="flex-1 overflow-hidden">
                            <div className="flex items-center justify-between">
                              <div className="font-medium truncate">
                                {t.name || `User ${t.otherId}`}
                              </div>
                              <div className="text-xs text-muted-foreground ml-2">
                                {t.last
                                  ? new Date(t.last).toLocaleTimeString([], {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })
                                  : ""}
                              </div>
                            </div>
                            <div className="text-sm text-muted-foreground truncate">
                              {t.preview}
                            </div>
                          </div>
                          {t.unread > 0 && (
                            <div className="ml-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-xs text-white">
                              {t.unread}
                            </div>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right Panel - Conversation */}
        <div className="flex-1">
          <div className="flex h-[70vh] flex-col rounded-lg bg-white p-3 shadow-sm dark:bg-zinc-900">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-3">
                {selectedUser && selectedUserId ? (
                  <Link
                    to={`/profile/${selectedUserId}`}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <img
                      src={
                        selectedUser &&
                        (selectedUser.avatar_url || selectedUser.avatar)
                          ? selectedUser.avatar_url || selectedUser.avatar
                          : selectedUser
                            ? `https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedUser.id || selectedUser}`
                            : "https://api.dicebear.com/7.x/avataaars/svg?seed=anon"
                      }
                      alt="avatar"
                      className="h-10 w-10 rounded-full object-cover cursor-pointer hover:ring-2 hover:ring-primary"
                    />
                  </Link>
                ) : (
                  <img
                    src="https://api.dicebear.com/7.x/avataaars/svg?seed=anon"
                    alt="avatar"
                    className="h-10 w-10 rounded-full object-cover"
                  />
                )}
                <h3 className="text-lg font-medium">
                  {selectedUser
                    ? selectedUser.display_name ||
                      selectedUser.username ||
                      `User ${selectedUser.id || selectedUser}`
                    : "Conversation"}
                </h3>
              </div>
            </div>

            <div className="mb-3 flex-1 overflow-auto space-y-2 p-2">
              {conversationHasMore && (
                <div className="flex justify-center mb-2">
                  <button
                    type="button"
                    onClick={() => loadMoreConversation(selectedUserId)}
                    className="rounded px-3 py-1 text-sm border"
                    disabled={conversationLoading}
                  >
                    {conversationLoading ? "Loading..." : "Load earlier"}
                  </button>
                </div>
              )}
              {conversation.map((m, idx) => {
                const myId = currentUser?.id || currentUser?.user_id;
                // senderId may be a primitive or embedded object
                const senderId =
                  m.from_user_id ||
                  (m.from && (m.from.id || m.from.user_id)) ||
                  (m.sender && (m.sender.id || m.sender.user_id)) ||
                  m.sender_id ||
                  m.from;
                const senderObj = m.from || m.sender || null;
                const isMe = String(senderId) === String(myId);
                const avatarSrc = senderObj
                  ? senderObj.avatar_url || senderObj.avatar
                  : senderId
                    ? `https://api.dicebear.com/7.x/avataaars/svg?seed=${senderId}`
                    : `https://api.dicebear.com/7.x/avataaars/svg?seed=anon`;
                return (
                  <div
                    key={idx}
                    className={`flex items-end ${isMe ? "justify-end" : ""}`}
                  >
                    {!isMe && (
                      <Link
                        to={`/profile/${senderId}`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <img
                          src={avatarSrc}
                          alt="a"
                          className="h-8 w-8 rounded-full mr-2 object-cover cursor-pointer hover:ring-2 hover:ring-primary"
                        />
                      </Link>
                    )}
                    <div
                      className={`inline-block rounded-md px-3 py-2 ${isMe ? "bg-blue-100 dark:bg-blue-900 text-right" : "bg-slate-100 dark:bg-zinc-800 text-left"}`}
                    >
                      <div className="text-sm">{m.content || m.message}</div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {m.created_at
                          ? new Date(m.created_at).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : ""}
                      </div>
                    </div>
                  </div>
                );
              })}
              {selectedUser && typingUsers?.[String(selectedUserId)] && (
                <div className="max-w-xl">
                  <div className="inline-block rounded-md px-3 py-2 bg-transparent">
                    <div className="flex items-end h-6">
                      <span className="inline-block h-2 w-2 bg-zinc-400 rounded-full animate-bounce delay-75 mr-1"></span>
                      <span className="inline-block h-2 w-2 bg-zinc-400 rounded-full animate-bounce delay-150 mr-1"></span>
                      <span className="inline-block h-2 w-2 bg-zinc-400 rounded-full animate-bounce delay-300"></span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            <form onSubmit={handleSend} className="mt-2 flex gap-2">
              <input
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  handleTyping();
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend(e);
                  }
                }}
                placeholder="Write a message..."
                className="flex-1 rounded-md border px-3 py-2"
              />
              <button
                type="submit"
                className="rounded-md bg-blue-500 px-4 py-2 text-white hover:bg-blue-600"
              >
                Send
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default Messages;
