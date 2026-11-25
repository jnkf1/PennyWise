import { createContext, useContext, useState } from "react";
import { user } from "../data/mock-user";

export const AuthContext = createContext(null);

export function AuthProvider(props) {
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    function login(email, password) {
        if (email === user.email && password === user.password) {
            setIsAuthenticated(true);
            return true;
        }
        return false;
    }

    return (
        <AuthContext.Provider value={{ isAuthenticated, login }}>
            {props.children}
        </AuthContext.Provider>
    );
} 