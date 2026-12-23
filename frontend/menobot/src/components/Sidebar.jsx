import { NavLink } from 'react-router-dom'

const navigation = [
  { to: '/', label: 'Dashboard', icon: 'home' },
  { to: '/periods', label: 'Periods', icon: 'calendar' },
  { to: '/pain', label: 'Pain Log', icon: 'drop' },
  { to: '/care', label: 'Yoga & Care', icon: 'heart' },
  { to: '/meals', label: 'Meals', icon: 'utensils' },
  { to: '/pcos', label: 'PCOS Check', icon: 'check' },
  { to: '/insights', label: 'Insights', icon: 'chart' },
  { to: '/chat', label: 'Chat', icon: 'chat' },
]

function Icon({ name, className = 'h-4 w-4' }) {
  const commonProps = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.9',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    viewBox: '0 0 24 24',
    className,
    'aria-hidden': true,
  }

  switch (name) {
    case 'home':
      return (
        <svg {...commonProps}>
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5.5 9.5V20h13V9.5" />
          <path d="M9.5 20v-5h5v5" />
        </svg>
      )
    case 'drop':
      return (
        <svg {...commonProps}>
          <path d="M12 3c2.4 3.3 5 6.6 5 10a5 5 0 1 1-10 0c0-3.4 2.6-6.7 5-10Z" />
        </svg>
      )
    case 'utensils':
      return (
        <svg {...commonProps}>
          <path d="M5 3v8" />
          <path d="M8 3v8" />
          <path d="M5 7h3" />
          <path d="M6.5 11v10" />
          <path d="M16 3c-1.7 1.8-2.5 4.4-2.5 7.6V21" />
          <path d="M18.5 3v18" />
        </svg>
      )
    case 'calendar':
      return (
        <svg {...commonProps}>
          <rect x="3" y="5" width="18" height="16" rx="3" />
          <path d="M16 3v4M8 3v4M3 10h18" />
        </svg>
      )
    case 'heart':
      return (
        <svg {...commonProps}>
          <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.600-7 10-7 10Z" />
        </svg>
      )
    case 'check':
      return (
        <svg {...commonProps}>
          <rect x="4" y="4" width="16" height="16" rx="3" />
          <path d="m8.500 12 2.500 2.500 4.500-5" />
        </svg>
      )
    case 'chart':
      return (
        <svg {...commonProps}>
          <path d="M4 20h16" />
          <path d="M7 20v-6" />
          <path d="M12 20V9" />
          <path d="M17 20v-10" />
        </svg>
      )
    default:
      return (
        <svg {...commonProps}>
          <path d="M20 12a7.500 7.500 0 0 1-11 6.600L4 20l1.400-4.500A7.500 7.500 0 1 1 20 12Z" />
        </svg>
      )
  }
}

function Sidebar() {
  return (
    <aside className="flex w-full shrink-0 flex-col bg-[linear-gradient(180deg,#2e2b42_0%,#232132_100%)] px-4 py-4 text-white lg:min-h-full lg:w-[250px] lg:px-5 lg:py-7">
      <div className="mb-4 flex items-center gap-3 px-1 lg:mb-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[linear-gradient(135deg,#ff8ca9,#f46ca1)] text-white shadow-[0_12px_30px_rgba(244,108,161,0.45)]">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
            aria-hidden="true"
          >
            <path d="M13 4c-1.4 1.2-2.4 3.5-2.4 5.8v3.5" />
            <path d="M10.6 13.3c-2 0-3.6 1.6-3.6 3.7s1.6 3.6 3.6 3.6 3.7-1.6 3.7-3.6V8.1a2.8 2.8 0 1 1 5.7 0" />
          </svg>
        </div>
        <div>
          <p className="text-[1.7rem] font-semibold leading-none tracking-[-0.04em] text-white">MenoBot</p>
          <p className="mt-1 text-xs leading-5 lg:max-w-[120px] text-white/65">Women&apos;s health companion</p>
        </div>
      </div>

      <div className="mb-5 hidden rounded-[22px] border border-white/8 bg-white/6 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] lg:block">
        <p className="text-sm text-white/72">Daily focus</p>
        <h2 className="mt-2 text-[1.1rem] font-semibold leading-8 text-white">Build a calmer cycle routine</h2>
        <p className="mt-3 text-sm leading-7 text-white/58">
          Track patterns, log pain, and get supportive recommendations in one place.
        </p>
      </div>

      <nav aria-label="Main" className="grid grid-cols-4 gap-1 lg:flex lg:flex-1 lg:flex-col lg:gap-1.5">
        {navigation.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              [
                'flex flex-col items-center gap-1 rounded-2xl px-1 py-2 text-center text-xs lg:flex-row lg:gap-3 lg:px-3 lg:py-3 lg:text-sm font-medium transition duration-200',
                isActive
                  ? 'bg-white/10 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                  : 'text-white/80 hover:bg-white/6 hover:text-white',
              ].join(' ')
            }
          >
            <span className="flex h-5 w-5 items-center justify-center text-white/75">
              <Icon name={item.icon} />
            </span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}

export default Sidebar
