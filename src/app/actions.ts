'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function addBookmark(title: string, url: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('User not authenticated.')
  }

  const { error } = await supabase.from('bookmarks').insert({
    user_id: user.id,
    title,
    url,
  })

  if (error) {
    console.error('Error adding bookmark:', error.message)
    throw new Error('Failed to add bookmark.')
  }

  revalidatePath('/')
}

export async function deleteBookmark(id: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('User not authenticated.')
  }

  const { error } = await supabase
    .from('bookmarks')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    console.error('Error deleting bookmark:', error.message)
    throw new Error('Failed to delete bookmark.')
  }

  revalidatePath('/')
}
