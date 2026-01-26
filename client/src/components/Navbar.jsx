import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useUser, UserButton } from "@clerk/clerk-react";
import { Menu, X, Wallet } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { isSignedIn, user } = useUser();
  const navigate = useNavigate();

  return (
    <>
      {/* 🟢 CHANGE: Changed 'fixed' to 'absolute' 
         Now it sits at the top of the layout but scrolls away with the page.
      */}
      <div className="absolute top-0 left-0 right-0 z-50 px-4 flex justify-center">
        
        {/* The Pill Container */}
        <nav className="w-full max-w-5xl mt-6 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-white/20 shadow-xl rounded-full px-6 py-3 transition-all duration-300">
          
          <div className="flex items-center justify-between">
            
            {/* Left: Logo */}
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white transition-transform group-hover:rotate-12 shadow-sm">
                <Wallet size={16} />
              </div>
              <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                Hisaab
              </span>
            </Link>

            {/* Middle: Links */}
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition">
                Features
              </a>
              <a href="#tech-stack" className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition">
                Tech Stack
              </a>
            </div>

            {/* Right: Actions */}
            <div className="hidden md:flex items-center gap-3">
              <ThemeToggle />
              
              {isSignedIn ? (
                <div className="flex items-center gap-3 pl-3 border-l border-slate-200 dark:border-slate-700">
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    {user.firstName}
                  </span>
                  <UserButton afterSignOutUrl="/" />
                  <button 
                    onClick={() => navigate("/dashboard")}
                    className="px-5 py-2 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-full transition"
                  >
                    Dashboard
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link to="/sign-in" className="px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-indigo-600 transition">
                    Log In
                  </Link>
                  <Link to="/sign-up" className="px-5 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold rounded-full hover:shadow-lg transition">
                    Sign Up Free
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden flex items-center gap-2">
              <ThemeToggle />
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-slate-800 dark:text-white hover:text-indigo-600 p-1"
              >
                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </nav>
        
        {/* Mobile Dropdown (This also scrolls away now) */}
        {isMobileMenuOpen && (
          <div className="absolute top-24 left-4 right-4 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-4 flex flex-col gap-4 border border-slate-100 dark:border-slate-800 animate-in slide-in-from-top-2">
             {/* ... menu items ... */}
          </div>
        )}
      </div>

      {/* 🔴 REMOVED THE SPACER 
          Since it is absolute, it floats 'over' the background.
          We don't need the empty <div className="h-28" /> anymore because
          we WANT the hero image to start at the very top, underneath the navbar.
      */}
    </>
  );
};

export default Navbar;