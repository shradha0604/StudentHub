import React, { useState, useEffect, useRef } from 'react'
import { useNavigate, Link, NavLink, useLocation } from 'react-router-dom'
import {
  Search,
  Menu,
  Sun,
  Moon,
  LogOut,
  LogIn,
  Settings as SettingsIcon,
  ChevronDown,
  GraduationCap,
} from 'lucide-react'
import { useToast } from '../ui/Toast'
import { useSearch } from '../../context/SearchContext'
import { useAuth } from '../../context/AuthContext'
import { PRIMARY_NAV_ITEMS, STUDY_TOOLS_ITEMS } from './navigation'

interface NavbarProps {
  isDrawerOpen: boolean
  onOpenDrawer: () => void
  darkMode: boolean
  onToggleDarkMode: () => void
}

export const Navbar: React.FC<NavbarProps> = ({
  isDrawerOpen,
  onOpenDrawer,
  darkMode,
  onToggleDarkMode,
}) => {
  const { showToast } = useToast()
  const { searchQuery, setSearchQuery } = useSearch()
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout, loading } = useAuth()

  const [showStudyTools, setShowStudyTools] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)

  const toolsMenuRef = useRef<HTMLDivElement>(null)
  const toolsTriggerRef = useRef<HTMLButtonElement>(null)
  const toolsItemRefs = useRef<(HTMLAnchorElement | null)[]>([])
  const userMenuRef = useRef<HTMLDivElement>(null)

  const isStudyToolActive = STUDY_TOOLS_ITEMS.some(
    (item) => location.pathname === item.path
  )

  // Close menus on route change
  useEffect(() => {
    setShowStudyTools(false)
    setShowUserMenu(false)
  }, [location.pathname])

  // Handle outside clicks and Escape key
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        toolsMenuRef.current &&
        !toolsMenuRef.current.contains(event.target as Node)
      ) {
        setShowStudyTools(false)
      }
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setShowUserMenu(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (showStudyTools) {
          setShowStudyTools(false)
          toolsTriggerRef.current?.focus()
        }
        if (showUserMenu) {
          setShowUserMenu(false)
        }
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [showStudyTools, showUserMenu])

  const handleToolsTriggerKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>
  ) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setShowStudyTools(true)
      requestAnimationFrame(() => {
        toolsItemRefs.current[0]?.focus()
      })
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setShowStudyTools(true)
      requestAnimationFrame(() => {
        toolsItemRefs.current[STUDY_TOOLS_ITEMS.length - 1]?.focus()
      })
    }
  }

  const handleToolsItemKeyDown = (
    event: React.KeyboardEvent<HTMLAnchorElement>,
    index: number
  ) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      const next = (index + 1) % STUDY_TOOLS_ITEMS.length
      toolsItemRefs.current[next]?.focus()
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      const prev =
        (index - 1 + STUDY_TOOLS_ITEMS.length) % STUDY_TOOLS_ITEMS.length
      toolsItemRefs.current[prev]?.focus()
    } else if (event.key === 'Home') {
      event.preventDefault()
      toolsItemRefs.current[0]?.focus()
    } else if (event.key === 'End') {
      event.preventDefault()
      toolsItemRefs.current[STUDY_TOOLS_ITEMS.length - 1]?.focus()
    }
  }

  const handleLogout = () => {
    logout()
    setShowUserMenu(false)
    showToast('Logged out successfully.')
    navigate('/login')
  }

  const getInitials = (name: string) => {
    const parts = name.trim().split(/\s+/).filter(Boolean)
    if (parts.length === 0) return 'S'
    return parts
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase()
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-1.5 rounded-[8px] text-xs font-sans transition-colors whitespace-nowrap ${
      isActive
        ? 'bg-secondary/20 text-primary font-semibold'
        : 'text-text-secondary hover:text-text hover:bg-secondary/10 font-medium'
    }`

  return (
    <header className="sticky top-0 z-30 w-full border-b border-border bg-background/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* LEFT: Mobile/Tablet Menu Trigger & Editorial Brand */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenDrawer}
            className="lg:hidden p-2 -ml-2 rounded-[8px] text-text-secondary hover:text-primary hover:bg-card transition-colors focus:outline-none focus:ring-2 focus:ring-secondary/50 cursor-pointer"
            aria-label="Open navigation menu"
            aria-expanded={isDrawerOpen}
          >
            <Menu className="w-5 h-5" />
          </button>

          <Link
            to="/dashboard"
            className="flex items-center gap-2.5 group min-w-0"
          >
            <div className="h-8 w-8 rounded-[8px] bg-primary text-white flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-105">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="block font-serif font-bold text-base tracking-tight text-text leading-none">
                StudentHub
              </span>
              <span className="hidden sm:block text-[10px] font-sans text-text-secondary mt-0.5 truncate">
                Your Personal Learning Library
              </span>
            </div>
          </Link>
        </div>

        {/* CENTER: Desktop Top Navigation */}
        <nav
          className="hidden lg:flex items-center gap-1"
          aria-label="Primary library navigation"
        >
          {PRIMARY_NAV_ITEMS.map((item) => (
            <NavLink key={item.path} to={item.path} className={navLinkClass}>
              {item.name}
            </NavLink>
          ))}

          {/* Study Tools Accessible Dropdown */}
          <div className="relative" ref={toolsMenuRef}>
            <button
              ref={toolsTriggerRef}
              type="button"
              onClick={() => setShowStudyTools((prev) => !prev)}
              onKeyDown={handleToolsTriggerKeyDown}
              aria-haspopup="menu"
              aria-expanded={showStudyTools}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-[8px] text-xs font-sans transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-secondary/50 whitespace-nowrap ${
                isStudyToolActive || showStudyTools
                  ? 'bg-secondary/20 text-primary font-semibold'
                  : 'text-text-secondary hover:text-text hover:bg-secondary/10 font-medium'
              }`}
            >
              <span>Study Tools</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  showStudyTools ? 'rotate-180' : ''
                }`}
              />
            </button>

            {showStudyTools && (
              <div
                role="menu"
                aria-label="Study Tools"
                className="absolute left-0 mt-2 w-64 bg-card border border-border rounded-[10px] shadow-sm py-1.5 z-40"
              >
                {STUDY_TOOLS_ITEMS.map((item, idx) => {
                  const Icon = item.icon
                  const isActive = location.pathname === item.path
                  return (
                    <NavLink
                      key={item.path}
                      ref={(el) => {
                        toolsItemRefs.current[idx] = el
                      }}
                      to={item.path}
                      role="menuitem"
                      onClick={() => setShowStudyTools(false)}
                      onKeyDown={(e) => handleToolsItemKeyDown(e, idx)}
                      className={`flex items-start gap-3 px-3.5 py-2.5 text-xs font-sans transition-colors focus:outline-none focus:bg-secondary/15 ${
                        isActive
                          ? 'bg-secondary/15 text-primary font-semibold'
                          : 'text-text hover:bg-background/80'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                          isActive ? 'text-primary' : 'text-text-secondary'
                        }`}
                      />
                      <div className="min-w-0">
                        <span className="block leading-tight">{item.name}</span>
                        {item.description && (
                          <span className="block text-[10px] text-text-secondary font-normal mt-0.5">
                            {item.description}
                          </span>
                        )}
                      </div>
                    </NavLink>
                  )
                })}
              </div>
            )}
          </div>
        </nav>

        {/* RIGHT: Search, Theme Toggle, User Menu */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Global Search Input (desktop & tablet) */}
          <div className="hidden md:flex items-center relative w-48 xl:w-60">
            <Search className="w-3.5 h-3.5 text-text-secondary absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search library..."
              aria-label="Search library catalog"
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-card border border-border text-text rounded-[8px] focus:outline-none focus:border-primary focus:ring-1 focus:ring-secondary/40 placeholder:text-text-secondary/70 font-sans"
            />
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="p-2 rounded-[8px] text-text-secondary hover:text-primary hover:bg-card transition-colors focus:outline-none focus:ring-2 focus:ring-secondary/50 cursor-pointer"
            aria-label={
              darkMode ? 'Switch to light mode' : 'Switch to dark mode'
            }
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode ? (
              <Moon className="w-4 h-4" />
            ) : (
              <Sun className="w-4 h-4" />
            )}
          </button>

          <div className="h-5 w-px bg-border hidden sm:block" />

          {/* User Profile / Session Dropdown */}
          <div className="relative" ref={userMenuRef}>
            {loading ? (
              <div
                className="h-8 w-8 rounded-[8px] border border-border bg-card animate-pulse"
                aria-label="Loading account"
              />
            ) : user ? (
              <>
                <button
                  type="button"
                  onClick={() => setShowUserMenu((prev) => !prev)}
                  aria-haspopup="menu"
                  aria-expanded={showUserMenu}
                  aria-label="Open account menu"
                  className="flex items-center gap-2.5 cursor-pointer rounded-[8px] p-1 hover:bg-card transition-colors focus:outline-none focus:ring-2 focus:ring-secondary/50"
                >
                  <div className="hidden xl:block text-right">
                    <p className="text-xs font-semibold text-text leading-tight">
                      {user.full_name}
                    </p>
                    {user.course && (
                      <p className="text-[10px] text-text-secondary font-medium">
                        {user.course}
                      </p>
                    )}
                  </div>
                  <div className="h-8 w-8 rounded-[8px] border border-secondary/40 bg-secondary/15 text-primary font-bold text-xs flex items-center justify-center">
                    {getInitials(user.full_name)}
                  </div>
                </button>

                {showUserMenu && (
                  <div
                    role="menu"
                    aria-label="Account menu"
                    className="absolute right-0 mt-2 w-60 bg-card border border-border rounded-[10px] shadow-sm py-1.5 z-40 font-sans text-xs divide-y divide-border/70"
                  >
                    <div className="px-4 py-2.5">
                      <p className="font-semibold text-text truncate">
                        {user.full_name}
                      </p>
                      <p className="text-[10px] text-text-secondary truncate">
                        {user.email}
                      </p>
                      {(user.college_name || user.year_of_study) && (
                        <p className="text-[10px] text-text-secondary/80 mt-0.5 truncate">
                          {[user.course, user.year_of_study]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      )}
                    </div>

                    <div className="py-1">
                      <Link
                        to="/settings"
                        role="menuitem"
                        onClick={() => setShowUserMenu(false)}
                        className="w-full text-left px-4 py-2 hover:bg-background text-text hover:text-primary transition-colors flex items-center gap-2.5"
                      >
                        <SettingsIcon className="w-3.5 h-3.5 text-text-secondary" />
                        <span>Preferences</span>
                      </Link>
                    </div>

                    <div className="py-1">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 hover:bg-red-500/10 text-red-600 dark:text-red-400 transition-colors flex items-center gap-2.5 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] border border-border bg-card text-xs font-sans font-semibold text-text hover:border-primary/50 hover:text-primary transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
