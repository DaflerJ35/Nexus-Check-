import React, { createContext, useContext, useEffect, useState } from 'react';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ActiveRole = 'Owner / Admin' | 'HR Admin' | 'Payroll Admin' | 'Manager' | 'Employee';

interface ThemeContextType {
  theme: ThemeMode;
  actualTheme: 'light' | 'dark';
  setTheme: (theme: ThemeMode) => void;
  activeRole: ActiveRole;
  setActiveRole: (role: ActiveRole) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = 'nexushr-theme-preference';
const ROLE_STORAGE_KEY = 'nexushr-user-role';

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark' || saved === 'system') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'system';
  });

  const [activeRole, setActiveRoleState] = useState<ActiveRole>(() => {
    try {
      const saved = localStorage.getItem(ROLE_STORAGE_KEY);
      if (saved && ['Owner / Admin', 'HR Admin', 'Payroll Admin', 'Manager', 'Employee'].includes(saved)) {
        return saved as ActiveRole;
      }
    } catch {
      // ignore
    }
    return 'Owner / Admin';
  });

  const [actualTheme, setActualTheme] = useState<'light' | 'dark'>('light');

  // Compute actual theme based on system preference
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const resolveTheme = () => {
      let resolved: 'light' | 'dark' = 'light';
      if (theme === 'dark') {
        resolved = 'dark';
      } else if (theme === 'light') {
        resolved = 'light';
      } else {
        resolved = mediaQuery.matches ? 'dark' : 'light';
      }

      setActualTheme(resolved);

      const root = document.documentElement;
      if (resolved === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    };

    resolveTheme();

    const handler = () => {
      if (theme === 'system') {
        resolveTheme();
      }
    };

    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, [theme]);

  const setTheme = (newTheme: ThemeMode) => {
    setThemeState(newTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, newTheme);
    } catch {
      // ignore
    }
  };

  const setActiveRole = (newRole: ActiveRole) => {
    setActiveRoleState(newRole);
    try {
      localStorage.setItem(ROLE_STORAGE_KEY, newRole);
    } catch {
      // ignore
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, actualTheme, setTheme, activeRole, setActiveRole }}>
      {children}
    </ThemeContext.Provider>
  );
};

const defaultThemeContext: ThemeContextType = {
  theme: 'system',
  actualTheme: 'light',
  setTheme: () => {},
  activeRole: 'Owner / Admin',
  setActiveRole: () => {},
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  return context || defaultThemeContext;
};
