"use client";

import {
  createContext,
  useContext,
  useState,
  ReactNode,
} from "react";

type PreferencesContextType = {
  highlightDifferences: boolean;
  setHighlightDifferences: (value: boolean) => void;
};

const PreferencesContext = createContext<
  PreferencesContextType | undefined
>(undefined);

export function PreferencesProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [highlightDifferences, setHighlightDifferences] =
    useState(false);

  return (
    <PreferencesContext.Provider
      value={{
        highlightDifferences,
        setHighlightDifferences,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const context = useContext(PreferencesContext);

  if (!context) {
    throw new Error(
      "usePreferences must be used within PreferencesProvider"
    );
  }

  return context;
}