import React, { useState } from 'react';
import {
  Menu,
  Search,
  Bell,
  Scan,
  ChevronDown,
  Sliders,
  LogOut,
  LogIn,
} from 'lucide-react';
import Button from '../design-system/Button';
import { useAuth } from '../context/AuthContext';

export const Topbar = ({
  onToggleMobileSidebar,
  onOpenQuickScan,
  onOpenSettings,
  onNavigate,
  onSearch,
}) => {
  const { user, isAuthenticated, logout, openAuthModal } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = React.useRef(null);

  // Global Ctrl+K / Cmd+K shortcut listener
  React.useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSearchSubmit = (e) => {
    if (e.key === 'Enter') {
      if (onSearch) {
        onSearch(searchQuery);
      } else if (onNavigate) {
        onNavigate('history');
      }
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between gap-4">
      {/* Left section: Hamburger button & Search input */}
      <div className="flex items-center gap-3 flex-1 max-w-xl">
        <button
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
          aria-label="Toggle navigation"
        >
          <Menu size={20} />
        </button>

        {/* Global Search Bar */}
        <div className="relative flex-1 hidden sm:block max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearchSubmit}
            placeholder="Search scans, IDs, categories..."
            className="w-full pl-9 pr-12 py-2 text-xs sm:text-sm bg-[#F7FAF8] border border-slate-200/90 rounded-xl focus:bg-white focus:border-forest-600 focus:outline-none transition-all placeholder:text-slate-400"
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 hidden md:inline-flex items-center text-[10px] font-mono text-slate-400 bg-white border border-slate-200 px-1.5 py-0.5 rounded shadow-2xs">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Right section: Quick Action, Notifications, User */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        {/* Quick Scan Action Button */}
        <Button
          size="sm"
          variant="primary"
          leftIcon={Scan}
          onClick={onOpenQuickScan}
          className="shadow-xs"
        >
          <span className="hidden sm:inline">New Scan</span>
          <span className="sm:hidden">Scan</span>
        </Button>

        {/* Notification Bell Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors relative"
            aria-label="View notifications"
          >
            <Bell size={18} />
          </button>

          {/* Notifications Flyout */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white rounded-2xl border border-slate-200/90 shadow-dropdown overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="p-3.5 border-b border-slate-100 flex items-center justify-between">
                <h4 className="text-xs font-semibold text-slate-900">Notifications</h4>
                <button
                  onClick={() => setShowNotifications(false)}
                  className="text-xs text-forest-700 hover:underline font-medium"
                >
                  Close
                </button>
              </div>

              <div className="py-8 px-4 text-center">
                <Bell size={20} className="mx-auto text-slate-300 mb-2" />
                <p className="text-xs font-medium text-slate-600">No new notifications</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  You&apos;re all caught up.
                </p>
              </div>

              <div className="p-2.5 bg-slate-50 border-t border-slate-100 text-center">
                <button
                  onClick={() => {
                    setShowNotifications(false);
                    onNavigate && onNavigate('history');
                  }}
                  className="text-xs font-medium text-forest-700 hover:text-forest-800"
                >
                  View scan history
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Profile / Auth Area */}
        <div className="relative pl-1 sm:pl-2 border-l border-slate-200">
          {isAuthenticated && user ? (
            <div>
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 p-1 rounded-xl hover:bg-slate-100 transition-colors"
                aria-label="User menu"
              >
                <div className="w-8 h-8 rounded-xl bg-forest-700 text-white font-bold flex items-center justify-center text-xs shadow-2xs">
                  {user.full_name ? user.full_name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                </div>
                <div className="hidden lg:block text-left text-xs">
                  <div className="font-semibold text-slate-800 leading-tight truncate max-w-[100px]">
                    {user.full_name || user.email.split('@')[0]}
                  </div>
                  <div className="text-[10px] text-forest-700 font-medium capitalize">
                    {user.role}
                  </div>
                </div>
                <ChevronDown size={14} className="text-slate-400 hidden sm:block" />
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-slate-200/90 shadow-dropdown p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-3 py-2 border-b border-slate-100 mb-1">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {user.full_name || 'System Operator'}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                    <div className="mt-1.5 flex items-center gap-1.5">
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-forest-100 text-forest-800">
                        {user.role}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      onOpenSettings && onOpenSettings();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-xl transition-colors"
                  >
                    <Sliders size={14} className="text-slate-400" />
                    <span>Settings</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50 rounded-xl transition-colors mt-1"
                  >
                    <LogOut size={14} className="text-rose-500" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <Button
                variant="ghost"
                size="sm"
                leftIcon={LogIn}
                onClick={() => openAuthModal('login')}
                className="text-xs text-forest-800 font-semibold"
              >
                Sign In
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;
