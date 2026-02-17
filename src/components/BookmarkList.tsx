'use client'

import React, { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import BookmarkItem from './BookmarkItem'
import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js'
import { RealtimeChannel } from '@supabase/supabase-js' // Import RealtimeChannel

interface Bookmark {
  id: string
  user_id: string
  title: string
  url: string
  created_at: string
}

interface BookmarkListProps {
  initialBookmarks: Bookmark[]
}

export default function BookmarkList({ initialBookmarks }: BookmarkListProps) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(initialBookmarks)
  const [userId, setUserId] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    let channel: RealtimeChannel | undefined

    const setupRealtime = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setUserId(user.id)

        channel = supabase
          .channel('bookmarks_realtime')
          .on(
            'postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: 'bookmarks',
              filter: `user_id=eq.${user.id}`, // Filter for current user's bookmarks
            },
            (payload: RealtimePostgresChangesPayload<Bookmark>) => {
              if (payload.eventType === 'INSERT') {
                setBookmarks((prev) => [payload.new as Bookmark, ...prev])
              } else if (payload.eventType === 'DELETE') {
                setBookmarks((prev) =>
                  prev.filter((b) => b.id !== (payload.old as Bookmark).id)
                )
              } else if (payload.eventType === 'UPDATE') {
                setBookmarks((prev) =>
                  prev.map((b) =>
                    b.id === (payload.old as Bookmark).id ? (payload.new as Bookmark) : b
                  )
                )
              }
            }
          )
          .subscribe()
      } else {
        setUserId(null)
        setBookmarks([]) // Clear bookmarks if user is logged out
      }
    }

    setupRealtime()

    return () => {
      if (channel) {
        supabase.removeChannel(channel)
      }
    }
  }, [supabase]) // The supabase client instance is stable across renders, no need to add userId here.

  if (bookmarks.length === 0) {
    return (
      <p className="text-gray-500 text-center mt-8">No bookmarks yet. Add one above!</p>
    )
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mt-8">
      <h2 className="text-xl font-bold text-gray-800 mb-4">Your Bookmarks</h2>
      <ul className="space-y-4">
        {bookmarks.map((bookmark) => (
          <BookmarkItem key={bookmark.id} bookmark={bookmark} />
        ))}
      </ul>
    </div>
  )
}