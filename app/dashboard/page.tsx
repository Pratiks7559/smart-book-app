'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabaseClient'

type Bookmark = {
  id: string
  title: string
  url: string
  created_at: string
}

type User = {
  id: string
  email?: string
} | null

export default function DashboardPage() {
  const router = useRouter()
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [user, setUser] = useState<User>(null)
  const [isGuest, setIsGuest] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    const checkAuthAndFetch = async () => {
      // Check if user is authenticated
      const { data } = await supabase.auth.getSession()
      
      // Check if guest mode is enabled
      const guestMode = localStorage.getItem('authMode') === 'guest'
      
      if (data.session) {
        // User is authenticated
        setUser(data.session.user)
        setIsGuest(false)
      } else if (guestMode) {
        // Guest mode
        setUser(null)
        setIsGuest(true)
      } else {
        // Neither authenticated nor guest, redirect to login
        router.push('/')
        return
      }
      
      fetchBookmarks()
    }
    
    checkAuthAndFetch()
  }, [router, supabase])

  useEffect(() => {
    fetchBookmarks()
  }, [])

  useEffect(() => {
    const channel = supabase
      .channel('bookmarks-changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'bookmarks',
        },
        (payload) => {
          console.log('New bookmark received:', payload)
          setBookmarks((prev) => [payload.new as Bookmark, ...prev])
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'bookmarks',
        },
        (payload) => {
          console.log('Bookmark deleted:', payload)
          setBookmarks((prev) => prev.filter((b) => b.id !== payload.old.id))
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const fetchBookmarks = async () => {
    const { data, error } = await supabase
      .from('bookmarks')
      .select('*')
      .order('created_at', { ascending: false })

    if (!error && data) {
      setBookmarks(data)
    }
    setLoading(false)
  }

  const handleAddBookmark = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !url.trim()) return

    setSubmitting(true)
    try {
      const userId = user?.id || '00000000-0000-0000-0000-000000000000'
      const { data, error } = await supabase
        .from('bookmarks')
        .insert([{ title, url, user_id: userId }])

      if (error) {
        console.error('Error adding bookmark:', error)
        alert(`Error: ${error.message}`)
      } else {
        console.log('Bookmark added successfully:', data)
        setTitle('')
        setUrl('')
        // Refresh the bookmark list
        await fetchBookmarks()
      }
    } catch (err) {
      console.error('Unexpected error:', err)
      alert(`Unexpected error: ${err}`)
    }
    setSubmitting(false)
  }

  const handleDeleteBookmark = async (id: string) => {
    try {
      const { error } = await supabase
        .from('bookmarks')
        .delete()
        .eq('id', id)

      if (error) {
        console.error('Error deleting bookmark:', error)
        alert(`Delete failed: ${error.message}`)
      } else {
        console.log('Bookmark deleted successfully')
        // Remove from UI immediately
        setBookmarks((prev) => prev.filter((b) => b.id !== id))
      }
    } catch (err) {
      console.error('Unexpected error:', err)
      alert(`Unexpected error: ${err}`)
    }
  }

  const handleLogout = async () => {
    if (isGuest) {
      // Clear guest mode
      localStorage.removeItem('authMode')
    } else {
      // Sign out from Supabase
      await supabase.auth.signOut()
    }
    router.push('/')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <div className="inline-block mb-6">
            <div className="w-24 h-24 rounded-full flex items-center justify-center animate-pulse-glow bg-gradient-to-br from-blue-500 to-purple-600">
              <span className="text-5xl animate-spin-slow">🔖</span>
            </div>
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-2">
            Smart Bookmarks
          </h1>
          <p className="text-gray-400 text-lg">Loading your bookmarks...</p>
          <div className="mt-6 flex justify-center gap-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="w-2 h-2 bg-pink-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-12 animate-slide-in-up">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
                <span className="text-3xl">🔖</span>
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                  Smart Bookmarks
                </h1>
                <p className="text-gray-400 text-sm mt-1">Save, manage & share your favorite links</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm text-gray-400">
                  {isGuest ? 'Guest Mode' : user?.email ? `Signed in as ${user.email}` : 'Profile'}
                </p>
                <button
                  onClick={handleLogout}
                  className="mt-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm font-semibold transition"
                >
                  {isGuest ? '👤 Exit Guest' : '🚪 Logout'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Add Bookmark Form */}
        <div className="mb-8 animate-slide-in-up" style={{ animationDelay: '0.1s' }}>
          <div className="glass glass-card rounded-2xl p-8 shadow-2xl border border-blue-500/20 hover:border-blue-500/40">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <span className="text-2xl">➕</span>
              Add New Bookmark
            </h2>
            <form onSubmit={handleAddBookmark} className="space-y-4">
              <div>
                <label htmlFor="title" className="block text-sm font-semibold text-gray-300 mb-2">
                  Title <span className="text-red-400">*</span>
                </label>
                <input
                  id="title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., GitHub - My Projects"
                  className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-gray-500 transition"
                  required
                />
              </div>
              <div>
                <label htmlFor="url" className="block text-sm font-semibold text-gray-300 mb-2">
                  URL <span className="text-red-400">*</span>
                </label>
                <input
                  id="url"
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://github.com/username/project"
                  className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-gray-500 transition"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-105 transition"
              >
                {submitting ? (
                  <>
                    <span className="inline-block animate-spin mr-2">⏳</span>
                    Adding...
                  </>
                ) : (
                  '✨ Add Bookmark'
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Bookmarks List */}
        <div className="animate-slide-in-up" style={{ animationDelay: '0.2s' }}>
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <span className="text-2xl">📚</span>
            Your Bookmarks ({bookmarks.length})
          </h2>

          {bookmarks.length === 0 ? (
            <div className="glass rounded-2xl p-12 text-center border border-slate-600">
              <div className="text-6xl mb-4">📭</div>
              <h3 className="text-xl font-semibold text-gray-300 mb-2">No Bookmarks Yet</h3>
              <p className="text-gray-400">Start by adding your first bookmark above!</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {bookmarks.map((bookmark, index) => (
                <div
                  key={bookmark.id}
                  className="glass rounded-xl p-5 border border-slate-600 hover:border-blue-500/50 hover:shadow-lg transform hover:scale-102 transition group animate-slide-in-up"
                  style={{ animationDelay: `${0.3 + index * 0.05}s` }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl">🔗</span>
                        <h3 className="text-lg font-semibold text-white truncate group-hover:text-blue-300 transition">
                          {bookmark.title}
                        </h3>
                      </div>
                      <a
                        href={bookmark.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-400 hover:text-blue-300 text-sm truncate block mb-2 break-all"
                      >
                        {bookmark.url}
                      </a>
                      <p className="text-xs text-gray-500">
                        📅 {new Date(bookmark.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteBookmark(bookmark.id)}
                      className="ml-4 px-4 py-2 text-sm font-semibold text-red-400 border border-red-500/30 rounded-lg hover:bg-red-500/10 hover:border-red-500/60 hover:text-red-300 transition flex-shrink-0"
                      title="Delete bookmark"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-gray-500 text-sm">
          <p>✨ Built with Next.js, Supabase & Tailwind CSS</p>
        </div>
      </div>
    </div>
  )
}
