import { createContext, useContext, useEffect, useState } from "react";
import {useAuth} from '@clerk/clerk-react'
const AppContext = createContext();

export const AppContextProvider = ({ children }) => {
    const {getToken} = useAuth();

    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    console.log('backend url : ' , backendUrl);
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
        toggleTheme, 
        getToken, 
        backendUrl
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