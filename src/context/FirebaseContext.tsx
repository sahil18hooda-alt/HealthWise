
'use client';

import { createContext, useContext, ReactNode, useEffect, useState } from 'react';
import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getStorage, FirebaseStorage } from 'firebase/storage';

const firebaseConfig = {
  projectId: "studio-5944054776-dfdef",
  appId: "1:911304316031:web:dffe668abc1760ad171b4a",
  storageBucket: "studio-5944054776-dfdef.firebasestorage.app",
  apiKey: "AIzaSyDzXstUfzcK6FMmKj6inCBUgT4VgEQT8II",
  authDomain: "studio-5944054776-dfdef.firebaseapp.com",
  messagingSenderId: "911304316031",
};

type FirebaseContextType = {
  app: FirebaseApp | null;
  auth: Auth | null;
  storage: FirebaseStorage | null;
};

const FirebaseContext = createContext<FirebaseContextType | undefined>(undefined);

export const FirebaseProvider = ({ children }: { children: ReactNode }) => {
  const [firebase, setFirebase] = useState<FirebaseContextType>({ app: null, auth: null, storage: null });

  useEffect(() => {
    if (typeof window !== 'undefined' && !getApps().length) {
      try {
        const app = initializeApp(firebaseConfig);
        const auth = getAuth(app);
        const storage = getStorage(app);
        setFirebase({ app, auth, storage });
      } catch (error) {
        console.error("Firebase initialization error", error);
      }
    }
  }, []);

  return (
    <FirebaseContext.Provider value={firebase}>
      {children}
    </FirebaseContext.Provider>
  );
};

export const useFirebase = () => {
  const context = useContext(FirebaseContext);
  if (context === undefined) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return context;
};
