import { useState, useEffect } from 'react';

export const useAccess = () => {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user')) || null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const handleStorageChange = () => {
      try {
        setUser(JSON.parse(localStorage.getItem('user')) || null);
      } catch {
        setUser(null);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('user-update', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('user-update', handleStorageChange);
    };
  }, []);

  const email = user?.email || '';
  const username = user?.username || '';

  // Test ID check - bypasses all limits
  const isTestUser = 
    email === 'test@cloudide.com' || 
    email === 'test@cloudide.dev' || 
    email === 'admin@test.com' ||
    username === 'testuser' || 
    user?.isTestUser === true;

  // Pro check - either they purchased (pro/enterprise plan or isPro), or are the test user
  const isPro = 
    isTestUser || 
    user?.isPro === true || 
    user?.plan === 'pro' || 
    user?.plan === 'enterprise';

  const freeLanguages = ['python', 'javascript', 'cpp'];
  
  const isLanguageAllowed = (langVal) => {
    if (isPro) return true;
    return freeLanguages.includes(langVal?.toLowerCase());
  };

  return {
    user,
    isTestUser,
    isPro,
    isLanguageAllowed,
    freeLanguages,
    canUseAI: isPro,
    canUseInterview: isPro,
  };
};
