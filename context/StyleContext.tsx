"use client"
import React, { createContext, useContext, useState, useEffect } from 'react';

const StyleContext = createContext<any>(null);

export function StyleProvider({ children }: { children: React.ReactNode }) {
  const [styles, setStyles] = useState<Record<string, string>>({});

  useEffect(() => {
    const saved: Record<string, string> = {};
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith('pref-')) {
        const varName = key.replace('pref-', '');
        const val = localStorage.getItem(key);
        if (val) {
          document.documentElement.style.setProperty(varName, val);
          saved[varName] = val;
        }
      }
    });
    setStyles(saved);
  }, []);

  const setStyle = (varName: string, value: string) => {
    document.documentElement.style.setProperty(varName, value);
    localStorage.setItem(`pref-${varName}`, value);
    setStyles(prev => ({ ...prev, [varName]: value }));
  };

  const resetProp = (varName: string) => {
    localStorage.removeItem(`pref-${varName}`);
    document.documentElement.style.removeProperty(varName);
    setStyles(prev => {
      const next = { ...prev };
      delete next[varName];
      return next;
    });
  };

  const resetAll = () => {
    if (confirm("Reset alles naar origineel ontwerp?")) {
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('pref-')) localStorage.removeItem(key);
      });
      window.location.reload();
    }
  };

  return (
    <StyleContext.Provider value={{ styles, setStyle, resetProp, resetAll }}>
      {children}
    </StyleContext.Provider>
  );
}

export const useStyles = () => {
  const context = useContext(StyleContext);
  if (!context) {
    throw new Error("useStyles moet binnen een StyleProvider gebruikt worden!");
  }
  return context;
};