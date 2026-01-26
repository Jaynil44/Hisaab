import { Sun, Moon } from "lucide-react";
import {useAppContext} from "../context/AuthContext.jsx"; 

const ThemeToggle = () => {
  // Now we destructure the object!
  const { theme, toggleTheme } = useAppContext(); 

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-full transition-colors duration-200
                 bg-slate-100 hover:bg-slate-200 text-slate-800
                 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-yellow-400"
    >
      {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
    </button>
  );
};

export default ThemeToggle;