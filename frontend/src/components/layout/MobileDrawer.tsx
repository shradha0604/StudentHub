import React, { useEffect } from 'react'
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { GraduationCap, X, Search, Sun, Moon, LogOut, LogIn } from 'lucide-react'
import {
  PRIMARY_NAV_ITEMS,
  STUDY_TOOLS_ITEMS,
  PREFERENCES_NAV_ITEM,
} from './navigation'
import { useSearch } from '../../context/SearchContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../ui/Toast'

interface MobileDrawerProps {
  isOpen: boolean
  onClose: () => void
  darkMode: boolean
  onToggleDarkMode: () => void
}

export const MobileDrawer: React.FC<MobileDrawerProps> = ({
  isOpen,
  onClose,
  darkMode,
  onToggleDarkMode,
}) => {
  const { searchQuery, setSearchQuery } = useSearch()
  const { user, logout } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  // Close drawer on route changes
  useEffect(() => {
    onClose()
  }, [location.pathname, onClose])

  // Escape key handling and background scroll lock
  useEffect(() => {
    if (!isOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  const handleLogout = () => {
    logout()
    onClose()
    showToast('Logged out successfully.')
    navigate('/login')
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-[8px] text-xs font-sans transition-colors ${
      isActive
        ? 'bg-secondary/20 text-primary font-semibold border border-secondary/30'
        : 'text-text/80 hover:bg-secondary/10 hover:text-primary font-medium border border-transparent'
    }`

  const PreferencesIcon = PREFERENCES_NAV_ITEM.icon

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Library navigation"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-text/30 backdrop-blur-xs"
            aria-hidden="true"
          />

          {/* Slide-over Drawer Panel */}
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            className="relative z-10 h-full w-80 max-w-[85vw] bg-card border-r border-border flex flex-col justify-between overflow-y-auto"
          >
            <div>
              {/* Header */}
              <div className="px-5 py-4 border-b border-border flex items-center justify-between gap-3">
                <Link
                  to="/dashboard"
                  onClick={onClose}
                  className="flex items-center gap-2.5 min-w-0"
                >
                  <div className="h-8 w-8 rounded-[8px] bg-primary text-white flex items-center justify-center flex-shrink-0">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="block font-serif font-bold text-sm text-text leading-tight truncate">
                      StudentHub
                    </span>
                    <span className="block text-[10px] font-sans text-text-secondary truncate">
                      Your Personal Learning Library
                    </span>
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-[8px] text-text-secondary hover:text-primary hover:bg-background transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-secondary/50"
                  aria-label="Close navigation menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Search inside drawer for mobile/tablet */}
              <div className="px-4 pt-4 pb-2">
                <div className="relative flex items-center">
                  <Search className="w-3.5 h-3.5 text-text-secondary absolute left-3 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search library catalog..."
                    aria-label="Search library catalog"
                    className="w-full pl-9 pr-3 py-2 text-xs bg-background border border-border text-text rounded-[8px] focus:outline-none focus:border-primary placeholder:text-text-secondary/70 font-sans"
                  />
                </div>
              </div>

              {/* Primary Library Destinations */}
              <nav className="p-4 space-y-5" aria-label="Mobile workspace navigation">
                <div className="space-y-1">
                  <p className="px-3.5 text-[10px] font-bold text-text-secondary uppercase tracking-wider font-sans mb-2">
                    Library
                  </p>
                  {PRIMARY_NAV_ITEMS.map((item) => {
                    const Icon = item.icon
                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        onClick={onClose}
                        className={linkClass}
                      >
                        <Icon className="w-4 h-4 flex-shrink-0" />
                        <span>{item.name}</span>
                      </NavLink>
                    )
                  })}
                </div>

                {/* Grouped Study Tools */}
                <div className="space-y-1 pt-3 border-t border-border/70">
                  <p className="px-3.5 text-[10px] font-bold text-text-secondary uppercase tracking-wider font-sans mb-2">
                    Study Tools
                  </p>
                  {STUDY_TOOLS_ITEMS.map((item) => {
                    const Icon = item.icon
                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        onClick={onClose}
                        className={linkClass}
                      >
                        <Icon className="w-4 h-4 flex-shrink-0" />
                        <span>{item.name}</span>
                      </NavLink>
                    )
                  })}
                </div>

                {/* Preferences */}
                <div className="space-y-1 pt-3 border-t border-border/70">
                  <p className="px-3.5 text-[10px] font-bold text-text-secondary uppercase tracking-wider font-sans mb-2">
                    Workspace
                  </p>
                  <NavLink
                    to={PREFERENCES_NAV_ITEM.path}
                    onClick={onClose}
                    className={linkClass}
                  >
                    <PreferencesIcon className="w-4 h-4 flex-shrink-0" />
                    <span>{PREFERENCES_NAV_ITEM.name}</span>
                  </NavLink>
                </div>
              </nav>
            </div>

            {/* Bottom Account & Theme Controls */}
            <div className="p-4 border-t border-border bg-background/50 space-y-3">
              <div className="flex items-center justify-between px-2 py-1 text-xs font-sans text-text">
                <span className="flex items-center gap-2 text-text-secondary">
                  {darkMode ? (
                    <Moon className="w-3.5 h-3.5 text-primary" />
                  ) : (
                    <Sun className="w-3.5 h-3.5 text-primary" />
                  )}
                  <span>{darkMode ? 'Evening Library' : 'Daylight Cream'}</span>
                </span>
                <button
                  type="button"
                  onClick={onToggleDarkMode}
                  className={`w-9 h-5 rounded-full p-0.5 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-secondary/50 ${
                    darkMode ? 'bg-primary' : 'bg-border'
                  }`}
                  aria-label="Toggle color theme"
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white shadow-xs transform transition-transform ${
                      darkMode ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {user ? (
                <div className="pt-2 border-t border-border/70 flex items-center justify-between gap-2 px-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-text truncate">
                      {user.full_name}
                    </p>
                    <p className="text-[10px] text-text-secondary truncate">
                      {user.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="p-2 rounded-[8px] text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-red-400/40"
                    aria-label="Logout"
                    title="Logout"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  onClick={onClose}
                  className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-[8px] bg-primary text-white text-xs font-semibold hover:bg-primary/90 transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In to Library</span>
                </Link>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
