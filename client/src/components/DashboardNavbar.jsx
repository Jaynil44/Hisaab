import { Link, NavLink } from "react-router-dom";
import { UserButton, useUser } from "@clerk/clerk-react";
import { Wallet, Activity } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

const DashboardNavbar = () => {
  const { user } = useUser();

  return (
    <nav className="sticky top-0 z-30 w-full bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 transition-colors duration-300">
      <div className="px-12 h-16 flex items-center justify-between">
        
        {/* 🟢 LEFT: Logo & Brand */}
        <div className="flex items-center gap-8">
          <Link to="/dashboard" className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white transition-transform group-hover:rotate-12 shadow-sm">
              <Wallet size={18} />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              Hisaab
            </span>
          </Link>

          {/* 🟡 MIDDLE: My Activity Shortcut (Requested) */}
          <NavLink 
            to="/dashboard/my-activity"
            className={({ isActive }) => 
              `hidden md:flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                isActive 
                  ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400" 
                  : "text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-slate-50 dark:hover:bg-slate-900"
              }`
            }
          >
            <Activity size={16} />
            <span>My Activity</span>
          </NavLink>
        </div>

        {/* 🔴 RIGHT: Actions (Theme + User) */}
        <div className="flex items-center gap-4">
          
          {/* Theme Switcher */}
          <ThemeToggle />

          {/* Separator */}
          <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 mx-1"></div>

          {/* Name & Icon */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 leading-none">
                {user?.fullName}
              </span>
              <span className="text-[10px] font-medium text-slate-500 dark:text-slate-500 uppercase tracking-wide mt-1">
                Free Plan
              </span>
            </div>
            
            {/* Clerk User Button */}
            <UserButton 
              afterSignOutUrl="/"
              appearance={{
                elements: {
                  avatarBox: "w-9 h-9 border-2 border-indigo-100 dark:border-indigo-900/50"
                }
              }}
            />
          </div>

        </div>
      </div>
    </nav>
  );
};

export default DashboardNavbar;