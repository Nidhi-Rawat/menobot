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

  const itemClass = 'block w-full py-2 text-left underline-offset-4 hover:underline'

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        aria-expanded={isOpen}
        aria-label={`Open profile menu, ${user.name}`}
        className="max-w-[170px] truncate text-left underline underline-offset-4"
      >
        {user.name}
      </button>

      {isOpen ? (
        <div className="on-paper absolute top-full right-0 z-40 mt-2 w-60 border border-fg bg-paper p-4 lg:top-auto lg:right-auto lg:bottom-full lg:left-0 lg:mt-0 lg:mb-2">
          <p className="truncate text-sm text-fg">{user.name}</p>
          <p className="mb-2 truncate border-b border-line pb-2 text-xs text-muted">{user.email}</p>
          {user.isDemo ? null : (
            <button type="button" className={itemClass} onClick={() => { setIsOpen(false); setIsEditing(true) }}>
              Profile and settings
            </button>
          )}
          <button type="button" className={itemClass} onClick={handleLogout}>Log out</button>
          {error ? <p role="alert" className="px-3 py-1 text-xs text-accent">{error}</p> : null}
        </div>
      ) : null}

      {isEditing ? <ProfileDialog onClose={() => setIsEditing(false)} /> : null}
    </div>
  )
}

export default ProfileMenu
