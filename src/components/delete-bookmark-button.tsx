"use client";

import { createClient } from "@/lib/supabase/client";
import { useState } from "react";

interface DeleteBookmarkButtonProps {
  bookmarkId: string;
}

export default function DeleteBookmarkButton({ bookmarkId }: DeleteBookmarkButtonProps) {
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    setLoading(true);
    setError(null);

    const { error: deleteError } = await supabase
      .from("bookmarks")
      .delete()
      .eq("id", bookmarkId);

    if (deleteError) {
      setError(deleteError.message);
    }
    setLoading(false);
  };

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="bg-red-500 hover:bg-red-600 text-white font-bold py-1 px-3 rounded text-xs focus:outline-none focus:shadow-outline transition duration-300 ease-in-out"
    >
      {loading ? "Deleting..." : "Delete"}
      {error && <p className="text-red-300 text-xs mt-1">{error}</p>}
    </button>
  );
}
