import React, { createContext, useContext } from 'react';

interface AppLayoutContextValue {
  isMobileShell: boolean;
  showToast: (message: string, type?: 'info' | 'success' | 'error') => void;
}

export const AppLayoutContext = createContext<AppLayoutContextValue>({
  isMobileShell: true,
  showToast: () => {},
});

export const useAppLayout = () => useContext(AppLayoutContext);
