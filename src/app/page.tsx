import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AddBookmarkForm from '@/components/AddBookmarkForm'
import BookmarkList from '@/components/BookmarkList'

export const dynamic = 'force-dynamic'

export default async function IndexPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: bookmarks, error } = await supabase
    .from('bookmarks')
    .select('*')
    .eq('user_id', user!.id)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching bookmarks:', error.message)
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          Smart Bookmarks
        </h1>
        <p className="text-gray-500 mb-8">Welcome, {user!.email}</p>

        <AddBookmarkForm />
        <BookmarkList initialBookmarks={bookmarks || []} />
      </div>
    </div>
  )
}