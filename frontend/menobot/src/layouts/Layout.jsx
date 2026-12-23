import { Outlet } from 'react-router-dom'
import ProfileMenu from '../components/ProfileMenu'
import Sidebar from '../components/Sidebar'
import { useAuth } from '../auth/context'

function Layout() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen bg-[#221e1f] p-2 sm:p-3 lg:p-4">
      <div className="mx-auto flex min-h-[calc(100vh-1rem)] max-w-[1560px] flex-col overflow-hidden rounded-[28px] bg-[linear-gradient(135deg,#f7eef3_0%,#f8f2f7_48%,#f6eef6_100%)] shadow-[0_30px_80px_rgba(24,16,19,0.38)] lg:min-h-[calc(100vh-2rem)] lg:flex-row lg:rounded-[34px]">
        <Sidebar />
        <main className="min-w-0 flex-1 px-3 py-3 sm:px-4 sm:py-4 lg:px-5 lg:py-5">
          <div className="mx-auto mb-3 flex max-w-6xl items-center justify-between gap-3">
            <p className="text-sm text-slate-600">
              {user.isDemo ? 'Demo account: all data here is synthetic (made up) and read-only.' : `Hello, ${user.name}`}
            </p>
            <ProfileMenu />
          </div>
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default Layout
