'use client'

import React, { useState } from 'react'
import { deleteBookmark } from '@/app/actions' // Import the server action

interface BookmarkItemProps {
  bookmark: {
    id: string
    title: string
    url: string
    created_at: string
  }
}

export default function BookmarkItem({ bookmark }: BookmarkItemProps) {
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleDelete = async () => {
    setIsDeleting(true)
    setError(null)
    try {
      await deleteBookmark(bookmark.id)
    } catch (err: any) {
      setError(err.message || 'Failed to delete bookmark.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <li className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200">
      <div className="flex-grow">
        <a
          href={bookmark.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:underline text-lg font-medium block"
        >
          {bookmark.title}
        </a>
        <p className="text-gray-500 text-sm break-all">{bookmark.url}</p>
        <p className="text-gray-400 text-xs mt-1">
          Added: {new Date(bookmark.created_at).toLocaleString()}
        </p>
      </div>
      <button
        onClick={handleDelete}
        disabled={isDeleting}
        className="ml-4 bg-red-500 hover:bg-red-600 text-white font-bold py-1 px-3 rounded text-xs focus:outline-none focus:shadow-outline transition duration-300 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isDeleting ? 'Deleting...' : 'Delete'}
      </button>
      {error && (
        <p className="text-red-500 text-xs mt-1 absolute bottom-1 right-1">
          {error}
        </p>
      )}
    </li>
  )
}
