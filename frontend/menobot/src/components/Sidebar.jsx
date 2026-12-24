import { NavLink } from 'react-router-dom'
import { NAVIGATION } from './navigation'
import ProfileMenu from './ProfileMenu'

// Desktop: the menu on the wall. Phone: only the name and the profile button; the pages are in PhoneTabs.
function Sidebar() {
  return (
    <aside className="flex items-center justify-between gap-6 px-4 pt-3.5 lg:sticky lg:top-0 lg:h-screen lg:w-[210px] lg:shrink-0 lg:flex-col lg:items-start lg:justify-start lg:z-20 lg:py-8 lg:pr-0 lg:pl-9">
      <p className="font-serif text-[1.4rem] font-medium">MenoBot</p>
      <nav aria-label="Main" className="hidden lg:grid lg:gap-2">
        {NAVIGATION.map((item) => (
          <NavLink
            key={item.to} to={item.to} end={item.to === '/'}
            className={({ isActive }) =>
              `py-0.5 underline-offset-[6px] hover:text-fg ${isActive ? 'text-fg underline decoration-[#e5855c] decoration-2' : 'text-muted'}`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="lg:mt-auto">
        <ProfileMenu />
        <p className="mt-3 hidden max-w-[150px] text-xs text-muted lg:block">Other users cannot see your entries.</p>
      </div>
    </aside>
  )
}

export default Sidebar
