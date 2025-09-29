import { useState } from 'react';
import UserMenu from '../UserMenu';

const mockUser = {
  name: 'João Silva',
  email: 'joao.silva@exemplo.com',
  avatar: '' // Empty to show initials fallback
};

export default function UserMenuExample() {
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('light');

  const handleThemeChange = (newTheme: 'light' | 'dark' | 'system') => {
    setTheme(newTheme);
    console.log('Theme changed to:', newTheme);
    
    // Apply theme to document
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (newTheme === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      // System theme
      const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (systemDark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  };

  const handleLogout = () => {
    console.log('User logged out');
  };

  return (
    <div className="flex justify-end p-4 bg-background min-h-screen">
      <div className="flex items-start">
        <UserMenu 
          user={mockUser}
          onThemeChange={handleThemeChange}
          onLogout={handleLogout}
          currentTheme={theme}
        />
      </div>
    </div>
  );
}