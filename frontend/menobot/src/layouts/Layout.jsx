import { Outlet } from 'react-router-dom'
import PhoneTabs from '../components/PhoneTabs'
import Sidebar from '../components/Sidebar'
import { useAuth } from '../auth/context'

function Layout() {
  const { user } = useAuth()

  return (
    <div className="on-wall min-h-screen lg:flex">
      <Sidebar />
      <main className="min-w-0 flex-1 px-4 pt-4 pb-28 lg:px-10 lg:pt-10 lg:pb-16">
        {user.isDemo ? (
          <p className="on-paper mx-auto mb-6 max-w-[1044px] bg-[#f2e3bb] px-4 py-2 text-xs">
            Demo account: all data here is synthetic (made up) and read-only.
          </p>
        ) : null}
        <Outlet />
      </main>
      <PhoneTabs />
    </div>
  )
}

export default Layout
