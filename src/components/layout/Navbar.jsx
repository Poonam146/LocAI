import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Sparkles,
  Heart,
  Menu,
  X,
  LogOut,
  LogIn,
  UserPlus,
  Sun,
  Moon,
} from 'lucide-react';
import { cn } from '../../utils/cn';
import Avatar from '../ui/Avatar';
<<<<<<< HEAD
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
=======
import { useAppStore } from '../../context/AppStore';
>>>>>>> 4f302b9a59bd8d987badac1eeb3cb9650787f46e

export const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
<<<<<<< HEAD
  const { user, isAuthenticated, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const handleLogout = () => {
    logout();
    closeMobileMenu();
    navigate('/login');
  };
=======
  const { user } = useAppStore();
>>>>>>> 4f302b9a59bd8d987badac1eeb3cb9650787f46e

  const navItems = [
    { label: 'Home', path: '/' },
    { label: 'Explore', path: '/explore' },
    { label: 'Map Radar', path: '/map', highlight: true },
    { label: 'Places', path: '/places' },
    { label: 'Trip Planner', path: '/trip-planner' },
  ];

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/90 backdrop-blur-md transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* LEFT: Logo & Brand Icon */}
          <Link
            to="/"
            className="flex items-center gap-2.5 group outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg p-1"
            aria-label="LocAI Home"
          >
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/30 group-hover:scale-105 transition-transform">
              <MapPin className="w-5 h-5 fill-white/20" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-black text-white tracking-tight leading-tight">
                Loc<span className="text-indigo-400">AI</span>
              </span>
              <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase">
                Your AI Local Guide
              </span>
            </div>
          </Link>

          {/* CENTER: Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Main Navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  cn(
                    'px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
                    isActive
                      ? 'bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30 shadow-xs'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/80',
                    item.highlight && !isActive && 'text-indigo-400 font-semibold'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* RIGHT: Desktop Quick Actions */}
          <div className="hidden md:flex items-center gap-3">
            {/* Ask LocAI Button */}
            <button
              onClick={() => navigate('/assistant')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-md shadow-indigo-600/20 transition-all active:scale-[0.98] outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-200 animate-pulse" />
              <span>Ask LocAI</span>
            </button>

            {/* Saved Places Heart Icon */}
            <button
              onClick={() => navigate('/saved')}
              className="p-2 rounded-xl text-slate-300 hover:text-rose-400 hover:bg-rose-500/10 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
              aria-label="Saved Places"
              title="Saved Places"
            >
              <Heart className="w-5 h-5" />
            </button>

<<<<<<< HEAD
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-slate-300 hover:text-amber-400 hover:bg-slate-800/80 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            <div className="h-4 w-px bg-slate-800 my-auto" />

            {/* User Auth / Profile Actions */}
            {isAuthenticated && user ? (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => navigate('/profile')}
                  className="flex items-center gap-2 p-1 rounded-full hover:bg-slate-800 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
                  aria-label="User Profile"
                  title={`Logged in as ${user.name} (${user.email})`}
                >
                  <Avatar name={user.name} size="sm" status="online" />
                  <span className="text-xs font-semibold text-slate-200 pr-1 hidden lg:inline">
                    {user.name}
                  </span>
                </button>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
                  aria-label="Sign out"
                  title="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-200 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm shadow-indigo-600/20 transition-colors"
                >
                  Create Account
                </Link>
              </div>
=======
            <div className="h-4 w-px bg-slate-200 my-auto" />

            {/* User Profile Avatar / Login */}
            {user ? (
              <button
                onClick={() => navigate('/profile')}
                className="flex items-center gap-2 p-1 rounded-full hover:bg-slate-100 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                aria-label="User Profile"
                title={`Logged in as ${user.name} (${user.email})`}
              >
                <Avatar name={user.name} size="sm" status="online" />
                <span className="text-xs font-semibold text-slate-700 pr-1 hidden lg:inline">
                  {user.name}
                </span>
              </button>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50"
              >
                Log in
              </button>
>>>>>>> 4f302b9a59bd8d987badac1eeb3cb9650787f46e
            )}
          </div>

          {/* MOBILE: Theme Toggle + Hamburger Button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-slate-300 hover:text-amber-400 hover:bg-slate-800 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open navigation menu'}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE DRAWER NAVIGATION */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-800 bg-slate-950 px-4 pt-3 pb-6 space-y-3 animate-in slide-in-from-top duration-200 max-w-full overflow-hidden">
          <nav className="space-y-1" aria-label="Mobile Navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={closeMobileMenu}
                className={({ isActive }) =>
                  cn(
                    'block px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30'
                      : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="pt-3 border-t border-slate-800 space-y-2">
            {/* Ask LocAI Mobile Button */}
            <NavLink
              to="/assistant"
              onClick={closeMobileMenu}
              className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-bold bg-indigo-600 text-white shadow-md"
            >
              <Sparkles className="w-4 h-4 text-indigo-200" />
              <span>Ask LocAI</span>
            </NavLink>

            {/* Saved Places Mobile Link */}
            <NavLink
              to="/saved"
              onClick={closeMobileMenu}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-rose-500/20 text-rose-300 font-bold'
                    : 'text-slate-300 hover:bg-slate-900'
                )
              }
            >
              <Heart className="w-4 h-4 text-rose-400" />
              <span>Saved Places</span>
            </NavLink>

<<<<<<< HEAD
            {/* User Profile / Auth Mobile Links */}
            {isAuthenticated && user ? (
              <>
                <NavLink
                  to="/profile"
                  onClick={closeMobileMenu}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-indigo-500/20 text-indigo-300 font-bold'
                        : 'text-slate-300 hover:bg-slate-900'
                    )
                  }
                >
                  <Avatar name={user.name} size="sm" />
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-slate-100 leading-tight">
                      {user.name}
                    </span>
                    <span className="text-[11px] text-slate-400">{user.email}</span>
                  </div>
                </NavLink>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <NavLink
                  to="/login"
                  onClick={closeMobileMenu}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-800 transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In</span>
                </NavLink>
                <NavLink
                  to="/register"
                  onClick={closeMobileMenu}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Sign Up</span>
                </NavLink>
=======
            {/* User Profile Mobile Link */}
            <NavLink
              to={user ? '/profile' : '/login'}
              onClick={closeMobileMenu}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50'
                )
              }
            >
              <Avatar name={user?.name || 'Guest'} size="sm" />
              <div className="flex flex-col">
                <span className="text-sm font-medium text-slate-800 leading-tight">
                  {user?.name || 'Log in'}
                </span>
                <span className="text-[11px] text-slate-400">{user?.email || 'Sign in to save places'}</span>
>>>>>>> 4f302b9a59bd8d987badac1eeb3cb9650787f46e
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
