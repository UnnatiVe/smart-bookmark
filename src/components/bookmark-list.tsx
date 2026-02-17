"use client";

import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";
import DeleteBookmarkButton from "./delete-bookmark-button";
import { RealtimeChannel } from "@supabase/supabase-js";

interface Bookmark {
  id: string;
  title: string;
  url: string;
  created_at: string;
}

export default function BookmarkList() {
  const supabase = createClient();
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let channel: RealtimeChannel | undefined;

    const setup = async () => {
      setLoading(true);
      setError(null);

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        setError(userError.message);
        setLoading(false);
        return;
      }

      if (!user) {
        setError("You must be logged in to view bookmarks.");
        setBookmarks([]); // Clear bookmarks if user logs out
        setLoading(false);
        return;
      }

      // Fetch initial bookmarks
      const { data, error: fetchError } = await supabase
        .from("bookmarks")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (fetchError) {
        setError(fetchError.message);
      } else {
        setBookmarks(data || []);
      }

      // Set up Realtime subscription
      channel = supabase
        .channel("public:bookmarks")
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "bookmarks",
            filter: `user_id=eq.${user.id}`, // Filter for current user's bookmarks
          },
          (payload) => {
            if (payload.eventType === "INSERT") {
              setBookmarks((prev) => [payload.new as Bookmark, ...prev]);
            } else if (payload.eventType === "DELETE") {
              setBookmarks((prev) =>
                prev.filter((b) => b.id !== (payload.old as Bookmark).id)
              );
            } else if (payload.eventType === "UPDATE") {
              setBookmarks((prev) =>
                prev.map((b) =>
                  b.id === (payload.old as Bookmark).id ? (payload.new as Bookmark) : b
                )
              );
            }
          }
        )
        .subscribe();

      setLoading(false);
    };

    setup();

    return () => {
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [supabase]); // Depend on supabase instance, though it typically doesn't change

  if (loading) {
    return <div className="text-center text-gray-500">Loading bookmarks...</div>;
  }

  if (error) {
    return <div className="text-center text-red-500">Error: {error}</div>;
  }

  if (bookmarks.length === 0) {
    return <div className="text-center text-gray-500">No bookmarks yet. Add one above!</div>;
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <ul className="space-y-4">
        {bookmarks.map((bookmark) => (
          <li key={bookmark.id} className="flex justify-between items-start border-b pb-4 last:border-b-0 last:pb-0">
            <div>
              <a
                href={bookmark.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline text-lg font-medium"
              >
                {bookmark.title}
              </a>
              <p className="text-gray-500 text-sm">{bookmark.url}</p>
              <p className="text-gray-400 text-xs mt-1">Added: {new Date(bookmark.created_at).toLocaleString()}</p>
            </div>
            <DeleteBookmarkButton bookmarkId={bookmark.id} />
          </li>
        ))}
      </ul>
    </div>
  );
}
