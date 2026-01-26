import { Github, Twitter, Linkedin, Mail, Heart } from "lucide-react";
import { Link } from "react-router-dom"; // ✅ Import Link

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 pt-16 pb-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6">
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          
          {/* 1. Brand */}
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4 group">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-xl group-hover:rotate-12 transition-transform">
                H
              </div>
              <span className="text-xl font-bold text-slate-900 dark:text-white">Hisaab</span>
            </Link>
            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
              The easiest way to split bills with friends and family. No hidden fees, just clear finances.
            </p>
          </div>

          {/* 2. Product Links (UPDATED to Link) */}
          <div>
            <h4 className="font-bold text-slate-900 dark:text-white mb-4">Product</h4>
            <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
              {/* Note: For scrolling to sections from other pages, we point to "/" */}
              <li>
                  <a href="/#features" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">
                      Features
                  </a>
              </li>
              <li>
                  <a href="/#tech-stack" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">
                      Tech Stack
                  </a>
              </li>
              {/* ✅ This MUST be a Link to avoid refresh */}
              <li>
                  <Link to="/sign-in" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">
                      Log In
                  </Link>
              </li>
            </ul>
          </div>

          {/* 3. Legal Links (UPDATED to Link) */}
          <div>
            <h4 className="font-bold text-slate-900 dark:text-white mb-4">Legal</h4>
            <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
              {/* ✅ Use Link for internal pages, even if they are placeholders for now */}
              <li><Link to="/privacy" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">Terms of Service</Link></li>
              <li><Link to="/cookies" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">Cookie Policy</Link></li>
            </ul>
          </div>

          {/* 4. Contact & Socials (Keep <a> for external/email) */}
          <div>
            <h4 className="font-bold text-slate-900 dark:text-white mb-4">Connect</h4>
            <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-400 mb-6">
              <li className="flex items-center gap-2">
                <Mail size={16} className="text-indigo-500" />
                {/* 📧 Email links must use <a> */}
                <a href="mailto:contact@hisaab.com" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">
                  contact@hisaab.com
                </a>
              </li>
            </ul>
            
            {/* 🌍 External Social links must use <a> */}
            <div className="flex gap-4">
              <a href="https://github.com/yourusername" target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-indigo-100 hover:text-indigo-600 dark:hover:bg-indigo-900 dark:hover:text-indigo-400 transition">
                <Github size={18} />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-blue-100 hover:text-blue-600 dark:hover:bg-blue-900 dark:hover:text-blue-400 transition">
                <Linkedin size={18} />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-sky-100 hover:text-sky-500 dark:hover:bg-sky-900 dark:hover:text-sky-400 transition">
                <Twitter size={18} />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-100 dark:border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-slate-500 dark:text-slate-500 text-sm">
            &copy; {currentYear} Hisaab. All rights reserved.
          </p>
          
          <div className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900 px-4 py-2 rounded-full border border-slate-200 dark:border-slate-800">
            <span>Made with</span>
            <Heart size={14} className="text-red-500 fill-red-500 animate-pulse" />
            <span>by</span>
            {/* 🌍 External Portfolio link uses <a> */}
            <a href="https://yourportfolio.com" target="_blank" rel="noopener noreferrer" className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
              Jaynil Gundecha
            </a>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;