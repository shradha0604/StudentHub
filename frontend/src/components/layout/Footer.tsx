import React from 'react'
import { Link } from 'react-router-dom'

export const Footer: React.FC = () => {
  return (
    <footer className="mt-12 pt-6 pb-2 border-t border-border text-[11px] font-sans text-text-secondary flex flex-col sm:flex-row items-center justify-between gap-3">
      <div>
        <span>
          &copy; {new Date().getFullYear()} StudentHub &middot; Personal Editorial Digital Library.
        </span>
      </div>
      <nav className="flex flex-wrap items-center gap-5 font-medium" aria-label="Footer navigation">
        <Link to="/dashboard" className="hover:text-primary transition-colors">
          My Library
        </Link>
        <Link to="/bookshelf" className="hover:text-primary transition-colors">
          Bookshelf
        </Link>
        <Link to="/reading-room" className="hover:text-primary transition-colors">
          Reading Room
        </Link>
        <Link to="/settings" className="hover:text-primary transition-colors">
          Preferences
        </Link>
      </nav>
    </footer>
  )
}
