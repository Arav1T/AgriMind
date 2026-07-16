// import { useState } from 'react';
// import { Link, useLocation, useNavigate } from 'react-router-dom';
// import { motion, AnimatePresence } from 'framer-motion';
// import {
//   LayoutDashboard, Sprout, Cloud, ShoppingCart, FlaskConical, Bug,
//   MessageSquare, BookOpen, Landmark, Bell, Settings, Menu, X,
//   ChevronLeft, LogOut, BarChart3, Tractor, Package,
// } from 'lucide-react';
// import { cn } from '../../lib/utils';
// import { useAuthStore, useThemeStore } from '../../store';
// import { Button } from '../ui/Button';

// const farmerNav = [
//   { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
//   { to: '/getfarms', icon: Tractor, label: 'My Farms' },
//   { to: '/crop-recommendations', icon: Sprout, label: 'Crop AI' },
//   { to: '/uhome', icon: BookOpen, label: 'Crop Library' },
//   { to: '/soil-analysis', icon: FlaskConical, label: 'Soil Intelligence' },
//   { to: '/disease-detection', icon: Bug, label: 'Disease Detection' },
//   { to: '/ai-chat', icon: MessageSquare, label: 'AI Assistant' },
//   { to: '/uproducts', icon: ShoppingCart, label: 'Marketplace' },
//   { to: '/mybookings', icon: Package, label: 'Orders' },
//   { to: '/knowledge', icon: BookOpen, label: 'Knowledge Base' },
//   { to: '/schemes', icon: Landmark, label: 'Gov Schemes' },
//   { to: '/analytics', icon: BarChart3, label: 'Analytics' },
//   { to: '/notifications', icon: Bell, label: 'Notifications' },
//   { to: '/settings', icon: Settings, label: 'Settings' },
// ];

// const adminNav = [
//   { to: '/ahome', icon: LayoutDashboard, label: 'Admin Dashboard' },
//   { to: '/users', icon: Sprout, label: 'Users' },
//   { to: '/getproducts', icon: ShoppingCart, label: 'Products' },
//   { to: '/knowledge', icon: BookOpen, label: 'Knowledge Base' },
//   { to: '/schemes', icon: Landmark, label: 'Schemes' },
//   { to: '/analytics', icon: BarChart3, label: 'Analytics' },
// ];

// export default function AppLayout({ children, variant = 'farmer' }) {
//   const [collapsed, setCollapsed] = useState(false);
//   const [mobileOpen, setMobileOpen] = useState(false);
//   const location = useLocation();
//   const navigate = useNavigate();
//   const { user, logout } = useAuthStore();
//   const { theme, setTheme } = useThemeStore();

//   const navItems = variant === 'admin' ? adminNav : farmerNav;

//   const handleLogout = () => {
//     logout();
//     navigate(variant === 'admin' ? '/alogin' : '/ulogin');
//   };

//   const toggleTheme = () => {
//     setTheme(theme === 'dark' ? 'light' : 'dark');
//   };

//   const SidebarContent = () => (
//     <div className="flex h-full flex-col">
//       <div className="flex h-16 items-center border-b border-border px-4">
//         <Link to={variant === 'admin' ? '/ahome' : '/dashboard'} className="flex items-center gap-2 font-bold text-primary">
//           <Sprout className="h-6 w-6" />
//           {!collapsed && <span>AgriMind AI</span>}
//         </Link>
//       </div>
//       <nav className="flex-1 space-y-1 overflow-y-auto p-3">
//         {navItems.map(({ to, icon: Icon, label }) => {
//           const active = location.pathname === to || location.pathname.startsWith(`${to}/`);
//           return (
//             <Link
//               key={to}
//               to={to}
//               onClick={() => setMobileOpen(false)}
//               className={cn(
//                 'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
//                 active
//                   ? 'bg-primary text-primary-foreground'
//                   : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
//               )}
//             >
//               <Icon className="h-4 w-4 shrink-0" />
//               {!collapsed && <span>{label}</span>}
//             </Link>
//           );
//         })}
//       </nav>
//       <div className="border-t border-border p-3 space-y-2">
//         {!collapsed && user && (
//           <div className="px-3 py-2 text-xs text-muted-foreground truncate">
//             {user.name || user.email}
//           </div>
//         )}
//         <button
//           onClick={handleLogout}
//           className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground hover:bg-accent"
//         >
//           <LogOut className="h-4 w-4" />
//           {!collapsed && 'Logout'}
//         </button>
//       </div>
//     </div>
//   );

//   return (
//     <div className="flex min-h-screen bg-background">
//       <aside className={cn(
//         'hidden lg:flex flex-col border-r border-border bg-card transition-all duration-300',
//         collapsed ? 'w-16' : 'w-64'
//       )}>
//         <SidebarContent />
//         <button
//           onClick={() => setCollapsed(!collapsed)}
//           className="absolute bottom-20 -right-3 hidden lg:flex h-6 w-6 items-center justify-center rounded-full border border-border bg-card shadow-sm"
//         >
//           <ChevronLeft className={cn('h-3 w-3 transition-transform', collapsed && 'rotate-180')} />
//         </button>
//       </aside>

//       <AnimatePresence>
//         {mobileOpen && (
//           <>
//             <motion.div
//               initial={{ opacity: 0 }}
//               animate={{ opacity: 1 }}
//               exit={{ opacity: 0 }}
//               className="fixed inset-0 z-40 bg-black/50 lg:hidden"
//               onClick={() => setMobileOpen(false)}
//             />
//             <motion.aside
//               initial={{ x: -280 }}
//               animate={{ x: 0 }}
//               exit={{ x: -280 }}
//               className="fixed inset-y-0 left-0 z-50 w-64 bg-card lg:hidden"
//             >
//               <SidebarContent />
//             </motion.aside>
//           </>
//         )}
//       </AnimatePresence>

//       <div className="flex flex-1 flex-col">
//         <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-border bg-card/95 backdrop-blur px-4">
//           <button className="lg:hidden" onClick={() => setMobileOpen(true)}>
//             <Menu className="h-5 w-5" />
//           </button>
//           <div className="flex-1">
//             <h1 className="text-lg font-semibold capitalize">
//               {navItems.find((n) => location.pathname.startsWith(n.to))?.label || 'AgriMind AI'}
//             </h1>
//           </div>
//           <Button variant="ghost" size="icon" onClick={toggleTheme}>
//             {theme === 'dark' ? '☀️' : '🌙'}
//           </Button>
//           <Link to="/ai-chat" className="hidden sm:flex">
//             <Button size="sm">
//               <MessageSquare className="mr-2 h-4 w-4" />
//               Ask AI
//             </Button>
//           </Link>
//           <Link to="/notifications">
//             <Button variant="ghost" size="icon">
//               <Bell className="h-4 w-4" />
//             </Button>
//           </Link>
//         </header>
//         <main className="flex-1 p-4 md:p-6">{children}</main>
//       </div>

//       <Link
//         to="/ai-chat"
//         className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-primary/90 transition-transform hover:scale-105"
//       >
//         <MessageSquare className="h-6 w-6" />
//       </Link>
//     </div>
//   );
// }
import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Sprout, Cloud, ShoppingCart, FlaskConical, Bug,
  MessageSquare, BookOpen, Landmark, Bell, Settings, Menu, X,
  ChevronLeft, LogOut, BarChart3, Tractor, Package, ChevronDown,
  CheckCheck, User,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAuthStore, useThemeStore } from '../../store';
import { Button } from '../ui/Button';
import api from '../../services/api';

const SIDEBAR_STATE_KEY = 'agrimind_sidebar_collapsed';

function useOutsideClick(ref, onOutside) {
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onOutside();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [ref, onOutside]);
}

function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const ref = useRef(null);
  useOutsideClick(ref, () => setOpen(false));

  const load = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data?.data || []);
      setUnreadCount(res.data?.meta?.unreadCount ?? (res.data?.data || []).filter((n) => !n.read).length);
    } catch {
      // notifications optional
    }
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 60000);
    return () => clearInterval(interval);
  }, []);

  const markAllRead = async (e) => {
    e.stopPropagation();
    try {
      await api.patch('/notifications/read-all');
      load();
    } catch {
      // ignore
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold leading-none text-white shadow">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-xl border border-border bg-card/95 shadow-xl backdrop-blur-md"
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <span className="text-sm font-semibold">Notifications</span>
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all read
                </button>
              )}
            </div>
            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                  You're all caught up.
                </div>
              ) : (
                notifications.slice(0, 8).map((n) => (
                  <div
                    key={n._id || n.id}
                    className={cn(
                      'flex gap-3 border-b border-border/60 px-4 py-3 text-sm last:border-0',
                      !n.read && 'bg-primary/5'
                    )}
                  >
                    <span className={cn('mt-1 h-2 w-2 shrink-0 rounded-full', !n.read ? 'bg-primary' : 'bg-transparent')} />
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">{n.title || 'Notification'}</p>
                      <p className="line-clamp-2 text-xs text-muted-foreground">{n.message || n.body}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
            <Link
              to="/notifications"
              onClick={() => setOpen(false)}
              className="block border-t border-border px-4 py-2.5 text-center text-sm font-medium text-primary hover:bg-accent"
            >
              View all
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ProfileMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useOutsideClick(ref, () => setOpen(false));
  const initials = (user?.name || user?.email || 'U').slice(0, 1).toUpperCase();

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 transition-colors hover:bg-accent"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary to-emerald-600 text-sm font-semibold text-white shadow-sm">
          {initials}
        </span>
        <span className="hidden max-w-[110px] truncate text-sm font-medium sm:inline">
          {user?.name || user?.email || 'Account'}
        </span>
        <ChevronDown className={cn('hidden h-3.5 w-3.5 text-muted-foreground transition-transform sm:inline', open && 'rotate-180')} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-xl border border-border bg-card/95 shadow-xl backdrop-blur-md"
          >
            <div className="border-b border-border px-4 py-3">
              <p className="truncate text-sm font-semibold">{user?.name || 'Account'}</p>
              <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
            </div>
            <Link
              to="/settings"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-accent"
            >
              <Settings className="h-4 w-4" /> Settings
            </Link>
            <button
              onClick={onLogout}
              className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
            >
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const farmerNav = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/getfarms', icon: Tractor, label: 'My Farms' },
  { to: '/crop-recommendations', icon: Sprout, label: 'Crop AI' },
  { to: '/uhome', icon: BookOpen, label: 'Crop Library' },
  { to: '/soil-analysis', icon: FlaskConical, label: 'Soil Intelligence' },
  { to: '/disease-detection', icon: Bug, label: 'Disease Detection' },
  { to: '/ai-chat', icon: MessageSquare, label: 'AI Assistant' },
  { to: '/uproducts', icon: ShoppingCart, label: 'Marketplace' },
  { to: '/mybookings', icon: Package, label: 'Orders' },
  { to: '/knowledge', icon: BookOpen, label: 'Knowledge Base' },
  { to: '/schemes', icon: Landmark, label: 'Gov Schemes' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/notifications', icon: Bell, label: 'Notifications' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

const adminNav = [
  { to: '/ahome', icon: LayoutDashboard, label: 'Admin Dashboard' },
  { to: '/users', icon: Sprout, label: 'Users' },
  { to: '/getproducts', icon: ShoppingCart, label: 'Products' },
  { to: '/knowledge', icon: BookOpen, label: 'Knowledge Base' },
  { to: '/schemes', icon: Landmark, label: 'Schemes' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
];

export default function AppLayout({ children, variant = 'farmer' }) {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_STATE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { theme, setTheme } = useThemeStore();

  const navItems = variant === 'admin' ? adminNav : farmerNav;

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_STATE_KEY, collapsed ? '1' : '0');
    } catch {
      // ignore
    }
  }, [collapsed]);

  const handleLogout = () => {
    logout();
    navigate(variant === 'admin' ? '/alogin' : '/ulogin');
  };

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center border-b border-border/60 px-4">
        <Link to={variant === 'admin' ? '/ahome' : '/dashboard'} className="flex items-center gap-2 overflow-hidden font-bold text-primary">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-emerald-600 text-white shadow-sm">
            <Sprout className="h-5 w-5" />
          </span>
          {!collapsed && <span className="truncate">AgriMind AI</span>}
        </Link>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {navItems.map(({ to, icon: Icon, label }) => {
          const active = location.pathname === to || location.pathname.startsWith(`${to}/`);
          return (
            <Link
              key={to}
              to={to}
              title={collapsed ? label : undefined}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                active
                  ? 'bg-gradient-to-r from-primary to-emerald-600 text-white shadow-md shadow-primary/20'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:translate-x-0.5'
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="truncate">{label}</span>}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-border/60 p-3 space-y-2">
        {!collapsed && user && (
          <div className="px-3 py-2 text-xs text-muted-foreground truncate">
            {user.name || user.email}
          </div>
        )}
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && 'Logout'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-gradient-to-b from-background to-secondary/30">
      <aside className={cn(
        'relative hidden lg:flex flex-col border-r border-border/60 bg-card/80 backdrop-blur-xl shadow-sm transition-[width] duration-300 ease-in-out',
        collapsed ? 'w-[72px]' : 'w-64'
      )}>
        <SidebarContent />
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-[72px] hidden h-6 w-6 items-center justify-center rounded-full border border-border bg-card shadow-md transition-transform hover:scale-110 lg:flex"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <ChevronLeft className={cn('h-3 w-3 transition-transform duration-300', collapsed && 'rotate-180')} />
        </button>
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="fixed inset-y-0 left-0 z-50 w-64 bg-card shadow-2xl lg:hidden"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border/60 bg-card/80 backdrop-blur-xl px-4 shadow-sm">
          <button className="rounded-lg p-2 hover:bg-accent lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="truncate text-lg font-semibold capitalize">
              {navItems.find((n) => location.pathname.startsWith(n.to))?.label || 'AgriMind AI'}
            </h1>
          </div>
          <button
            onClick={toggleTheme}
            className="flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <Link to="/ai-chat" className="hidden sm:flex">
            <Button size="sm" className="shadow-sm shadow-primary/30">
              <MessageSquare className="mr-2 h-4 w-4" />
              Ask AI
            </Button>
          </Link>
          <NotificationBell />
          <div className="h-6 w-px bg-border" />
          <ProfileMenu user={user} onLogout={handleLogout} />
        </header>
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>

      <Link
        to="/ai-chat"
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-primary to-emerald-600 text-white shadow-lg shadow-primary/30 transition-transform hover:scale-105"
      >
        <MessageSquare className="h-6 w-6" />
      </Link>
    </div>
  );
}
