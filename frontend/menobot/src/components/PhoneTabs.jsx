import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { NAVIGATION } from './navigation'

const TAB = 'block w-full py-4 text-center text-xs'
const ACTIVE = 'text-fg shadow-[inset_0_3px_#e5855c]'

function PhoneTabs() {
  const { pathname } = useLocation()
  const [isOpen, setIsOpen] = useState(false)
  const more = NAVIGATION.slice(4)
  const isInMore = more.some((item) => item.to === pathname)

  return (
    <nav
      aria-label="Main" onKeyDown={(event) => event.key === 'Escape' && setIsOpen(false)}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-deep pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {isOpen ? (
        <div className="absolute right-0 bottom-full w-56 border border-line bg-deep py-2">
          {more.map((item) => (
            <NavLink
              key={item.to} to={item.to} onClick={() => setIsOpen(false)}
              className={({ isActive }) => `block px-5 py-3 ${isActive ? 'text-fg underline decoration-[#e5855c] decoration-2 underline-offset-[6px]' : 'text-muted'}`}
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      ) : null}
      <div className="grid grid-cols-5">
        {NAVIGATION.slice(0, 4).map((item) => (
          <NavLink key={item.to} to={item.to} end={item.to === '/'} onClick={() => setIsOpen(false)} className={({ isActive }) => `${TAB} ${isActive ? ACTIVE : 'text-muted'}`}>
            {item.label}
          </NavLink>
        ))}
        <button type="button" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)} className={`${TAB} ${isInMore || isOpen ? ACTIVE : 'text-muted'}`}>More</button>
      </div>
    </nav>
  )
}

export default PhoneTabs
