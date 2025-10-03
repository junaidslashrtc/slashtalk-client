"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Menu, Search, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ThemeToggle from "../components/theme-toggle";
import { BACKEND_BASE_URL } from "../utils/constant";
import { useSelector } from "react-redux";
import ChatWindow from "../components/ChatWindow";
import ChatWindowSkeleton from "../shimmer/ChatWindowSkeleton";
function ChatPage() {
  const [users, setUsers] = useState([]); // raw fetched users
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState();
  const [otherTyping, setOtherTyping] = useState(false);
  const navigate = useNavigate();
  const user = useSelector((state) => state.user);
  const selectedUser = useMemo(
    () => users.find((u) => u._id === selectedUserId),
    [selectedUserId, users]
  );
  useEffect(() => {
    if (!user) {
      navigate("/login");
    }
  }, [user]);


  // Fetch all users
  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${BACKEND_BASE_URL}/getAllUsers`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
            credentials: "include",
          }
        );
        const users = await res.json();
        // console.log(users.data);
        setUsers(users.data);
      } catch (err) {
        console.error("Error fetching users:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);
  
  // Filter users
  const filteredUsers = useMemo(() => {
    const q = query ? query.toLowerCase() : ''; 
    return Array.isArray(users)
      ? users.filter((u) => 
          u.username && typeof u.username === 'string' 
            ? u.username.toLowerCase().includes(q) 
            : false
        )
      : [];
  }, [query, users]);


  const handleSignOut = async () => {
    try {
      await fetch(`${BACKEND_BASE_URL}/logout`, {
        method: "POST",
        credentials: "include",
      });
      console.log("Logout");
      navigate("/login");
    } catch (error) {
      console.log("Error: ", error.message);
    }
  };
  
  return (
    <div className="min-h-dvh bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
      {/* Top bar (mobile) */}
      <header className="lg:hidden sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-gray-200 dark:border-gray-800 bg-white/70 dark:bg-gray-950/70 backdrop-blur px-4 py-3">
        <button
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
          onClick={() => setSidebarOpen(true)}
          title="Open sidebar"
        >
          <Menu size={20} />
        </button>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            onClick={handleSignOut}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
            title="Sign out"
          >
            <LogOut size={20} />
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-6xl grid lg:grid-cols-[320px_1fr] gap-0">
        {/* Sidebar */}
        <aside
          className={`${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          } lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-30 w-80 lg:w-auto bg-white dark:bg-gray-950 border-r border-gray-200 dark:border-gray-800 p-4 transition-transform`}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <img
                src={user?.avatarUrl}
                alt="Your avatar"
                className="h-10 w-10 rounded-full"
              />
              <div>
                <p className="font-semibold">{user?.username || "You"}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                  <span
                    className="inline-block h-2 w-2 rounded-full bg-emerald-500"
                    aria-hidden
                  />{" "}
                  {"Online"}
                </p>
              </div>
            </div>
            <div className="hidden lg:flex items-center gap-2">
              {/* <ThemeToggle /> */}
              <button
                onClick={handleSignOut}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                title="Sign out"
              >
                <LogOut size={18} />
              </button>
            </div>
            <button
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              title="Close sidebar"
            >
              ✕
            </button>
          </div>

          <div className="relative mb-3">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search users..."
              className="w-full rounded-xl bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 pl-9 pr-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <Search
              className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-500"
              size={18}
            />
          </div>

          <nav
            aria-label="Users"
            className="space-y-1 overflow-auto h-[calc(100dvh-190px)] pr-1"
          >
            {filteredUsers.length > 0 ? filteredUsers.map((u) => (
              <button
                key={u._id}
                onClick={() => {
                  setSelectedUserId(u._id);
                  console.log("SelectedUserId: ", u._id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-800 transition ${
                  selectedUserId === u._id ? "bg-gray-100 dark:bg-gray-800" : ""
                }`}
                title={`Chat with ${u.username}`}
              >
                <img
                  src={u?.avatarUrl}
                  alt={`${u.username} avatar`}
                  className="h-9 w-9 rounded-full"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-medium truncate">{u.username}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {u.about}
                  </p>
                </div>
                {/* <span
                  className={`h-2 w-2 rounded-full ${
                    u.online ? "bg-emerald-500" : "bg-gray-400"
                  }`}
                  aria-label={u.online ? "Online" : "Offline"}
                  title={u.online ? "Online" : "Offline"}
                /> */}
              </button>
            )) : <h1>Not Found</h1>}
          </nav>
        </aside>

        {/* Chat Window */}
        { selectedUserId ?  (
          <ChatWindow
            selectedUserId={selectedUserId}
            users={users}
          />
        ) : <ChatWindowSkeleton />}
      </div>
    </div>
  );
}

export default ChatPage;