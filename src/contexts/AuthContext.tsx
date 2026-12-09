import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiService } from '@/services/api';

interface User {
  id: string;
  email: string;
  name: string;
  isAdmin: boolean;
}

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, name: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for valid session on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const storedUser = localStorage.getItem('authUser');
        const token = localStorage.getItem('adminToken');
        const loginTime = localStorage.getItem('loginTime');
        
        if (!storedUser || !token || !loginTime) {
          setUser(null);
          setIsLoading(false);
          return;
        }

        // Check if 45 minutes have passed
        const loginTimestamp = parseInt(loginTime);
        const currentTime = Date.now();
        const fortyFiveMinutes = 45 * 60 * 1000; // 45 minutes in milliseconds

        if (currentTime - loginTimestamp > fortyFiveMinutes) {
          // Session expired, logout
          logout();
          setIsLoading(false);
          return;
        }

        // Set user from stored data (no server validation needed)
        setUser(JSON.parse(storedUser));
        
      } catch (error) {
        console.error('Auth check error:', error);
        logout();
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Auto logout after 45 minutes
  useEffect(() => {
    if (!user) return;

    const loginTime = localStorage.getItem('loginTime');
    if (!loginTime) return;

    const loginTimestamp = parseInt(loginTime);
    const fortyFiveMinutes = 45 * 60 * 1000;
    const timeUntilLogout = fortyFiveMinutes - (Date.now() - loginTimestamp);

    if (timeUntilLogout <= 0) {
      logout();
      return;
    }

    const timeout = setTimeout(() => {
      logout();
    }, timeUntilLogout);

    return () => clearTimeout(timeout);
  }, [user]);

  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      console.log('AuthContext: Attempting login with username:', username);
      
      // Use the API service for authentication
      const response = await apiService.login(username, password);
      
      console.log('AuthContext: API response:', response);
      
      if (response.token) {
        // Create user object from API response
        const loggedInUser: User = {
          id: response.user?.id?.toString() || '1',
          email: response.user?.email || username,
          name: response.user?.username || 'Admin User',
          isAdmin: true, // Admin login is always admin
        };
        
        console.log('AuthContext: Created user object:', loggedInUser);
        
        setUser(loggedInUser);
        localStorage.setItem('authUser', JSON.stringify(loggedInUser));
        localStorage.setItem('adminToken', response.token);
        localStorage.setItem('loginTime', Date.now().toString());
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const register = async (email: string, password: string, name: string): Promise<boolean> => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    const newUser: User = {
      id: Math.random().toString(),
      email,
      name,
      isAdmin: false,
    };
    setUser(newUser);
    localStorage.setItem('authUser', JSON.stringify(newUser));
    localStorage.setItem('loginTime', Date.now().toString());
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('authUser');
    localStorage.removeItem('adminToken');
    localStorage.removeItem('loginTime');
    apiService.logout();
  };

  return (
    <AuthContext.Provider value={{
      user,
      login,
      register,
      logout,
      isAuthenticated: !!user,
      isLoading,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
