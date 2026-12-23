import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../auth/context'
import ProfileDialog from './ProfileDialog'

function ProfileMenu() {
  const { user, logout } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [error, setError] = useState('')
  const containerRef = useRef(null)

  useEffect(() => {
    function closeOutside(event) {
      if (event.key === 'Escape' || (event.type === 'mousedown' && !containerRef.current?.contains(event.target))) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', closeOutside)
    document.addEventListener('keydown', closeOutside)
    return () => {
      document.removeEventListener('mousedown', closeOutside)
      document.removeEventListener('keydown', closeOutside)
    }
  }, [])

  async function handleLogout() {
    setError('')
    try {
      await logout()
    } catch (logoutError) {
      setError(`You are still logged in. ${logoutError.message}`)
    }
  }

  const itemClass = 'w-full rounded-xl px-3 py-2 text-left text-sm text-slate-700 hover:bg-rose-50 hover:text-rose-700'

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        aria-expanded={isOpen}
        aria-label="Open profile menu"
        className="flex h-10 w-10 items-center justify-center rounded-full bg-[linear-gradient(135deg,#7d5a7c_0%,#a07a98_100%)] text-sm font-semibold text-white shadow-md"
      >
        {user.name.charAt(0).toUpperCase()}
      </button>

      {isOpen ? (
        <div className="absolute right-0 top-full z-40 mt-2 w-60 rounded-xl border border-white/70 bg-white p-3 shadow-lg">
          <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
          <p className="mb-2 truncate border-b border-slate-100 pb-2 text-xs text-slate-500">{user.email}</p>
          {user.isDemo ? null : (
            <button type="button" className={itemClass} onClick={() => { setIsOpen(false); setIsEditing(true) }}>
              Profile and settings
            </button>
          )}
          <button type="button" className={itemClass} onClick={handleLogout}>Log out</button>
          {error ? <p role="alert" className="px-3 py-1 text-xs text-rose-700">{error}</p> : null}
        </div>
      ) : null}

      {isEditing ? <ProfileDialog onClose={() => setIsEditing(false)} /> : null}
    </div>
  )
}

export default ProfileMenu
