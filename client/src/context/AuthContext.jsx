import { createContext, useContext, useEffect, useState } from "react";

const AppContext = createContext();

export const AppContextProvider = ({ children }) => {
    const [theme, setTheme] = useState(() => {
        return localStorage.getItem("theme") || "light";
    });

    //Note : Understand this part 
    // 2. CRITICAL: The "Side Effect"
    // Whenever 'theme' changes, update the <html> tag and save to LocalStorage
    useEffect(() => {
        const root = window.document.documentElement;
        
        // Remove the old class, add the new one
        root.classList.remove("light", "dark");
        root.classList.add(theme);

        // Save preference so it remembers on reload
        localStorage.setItem("theme", theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme((prev) => (prev === "light" ? "dark" : "light"));
    };

    const value = {
        theme,
        toggleTheme
    };
    
    return(
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    );
};

export const useAppContext = () => {
    return useContext(AppContext);
};