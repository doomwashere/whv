import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { SiteContent } from '../types/content';
import { DEFAULT_CONTENT } from '../data/defaultContent';
import { loadLiveContent, saveLiveContent, resetContentToDefault } from '../services/contentService';

interface ContentContextValue {
  content: SiteContent;
  isLoading: boolean;
  contentSource: string;
  updateContent: (newContent: SiteContent) => Promise<{ success: boolean; destination: 'supabase' | 'local'; message: string }>;
  reloadContent: () => Promise<void>;
  resetToDefaults: () => void;
  isAdminOpen: boolean;
  setIsAdminOpen: (open: boolean) => void;
  isAdminAuthenticated: boolean;
  setIsAdminAuthenticated: (auth: boolean) => void;
}

const ContentContext = createContext<ContentContextValue | null>(null);

export const ContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [content, setContent] = useState<SiteContent>(DEFAULT_CONTENT);
  const [isLoading, setIsLoading] = useState(true);
  const [contentSource, setContentSource] = useState<string>('initializing');
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);

  // Load content on mount
  const refresh = useCallback(async () => {
    setIsLoading(true);
    const { content: liveContent, source } = await loadLiveContent();
    setContent(liveContent);
    setContentSource(source);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleUpdateContent = async (newContent: SiteContent) => {
    const result = await saveLiveContent(newContent);
    if (result.success) {
      setContent(newContent);
      setContentSource(result.destination);
    }
    return result;
  };

  const handleReset = () => {
    resetContentToDefault();
    setContent(DEFAULT_CONTENT);
    setContentSource('default-bundle');
  };

  const handleSetAdminAuth = (auth: boolean) => {
    setIsAdminAuthenticated(auth);
    try {
      if (auth) {
        sessionStorage.setItem('whv_admin_auth', 'true');
      } else {
        sessionStorage.removeItem('whv_admin_auth');
      }
    } catch {
      //
    }
  };

  return (
    <ContentContext.Provider
      value={{
        content,
        isLoading,
        contentSource,
        updateContent: handleUpdateContent,
        reloadContent: refresh,
        resetToDefaults: handleReset,
        isAdminOpen,
        setIsAdminOpen,
        isAdminAuthenticated,
        setIsAdminAuthenticated: handleSetAdminAuth,
      }}
    >
      {children}
    </ContentContext.Provider>
  );
};

export function useSiteContent(): ContentContextValue {
  const ctx = useContext(ContentContext);
  if (!ctx) {
    throw new Error('useSiteContent must be used within a ContentProvider');
  }
  return ctx;
}
