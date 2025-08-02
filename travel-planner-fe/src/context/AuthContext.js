// travel-planner-fe/src/context/AuthContext.js
import React, { createContext, useState, useEffect, useContext } from 'react';
import { jwtDecode } from 'jwt-decode'; // npm install jwt-decode

// Create the AuthContext
const AuthContext = createContext(null);

// Custom hook to use the AuthContext
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null); // Stores user info if logged in
    const [token, setToken] = useState(localStorage.getItem('token') || null); // Stores JWT

    useEffect(() => {
        // On mount, check if a token exists in localStorage
        if (token) {
            try {
                const decodedUser = jwtDecode(token);
                // Check if token is expired
                if (decodedUser.exp * 1000 < Date.now()) {
                    // Token expired, clear storage
                    logout();
                } else {
                    setUser(decodedUser);
                }
            } catch (error) {
                console.error("Invalid token:", error);
                logout(); // Clear invalid token
            }
        }
    }, [token]);

    const login = (newToken) => {
        localStorage.setItem('token', newToken);
        setToken(newToken);
        setUser(jwtDecode(newToken));
    };

    const logout = () => {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
    };

    // Values to be provided by the context
    const authContextValue = {
        user,
        token,
        isAuthenticated: !!user,
        login,
        logout,
        // You might add loading state if initial token check is slow
    };

    return (
        <AuthContext.Provider value={authContextValue}>
            {children}
        </AuthContext.Provider>
    );
};