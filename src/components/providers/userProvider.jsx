"use client";

import React, { createContext, useContext } from 'react';

const UserContext = createContext(null);

export function useAuthUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useAuthUser doit être utilisé au sein d\'un UserProvider');
  }
  return context;
}

export default function UserProvider({ initialUser, children }) {
    return (
        <UserContext.Provider value={initialUser}>
            {children}
        </UserContext.Provider>
    );
}