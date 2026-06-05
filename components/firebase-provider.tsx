'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signInWithRedirect, getRedirectResult, GoogleAuthProvider, signInWithCredential, signOut as firebaseSignOut } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '@/lib/firebase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  signIn: async () => {},
  signOut: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check redirect progress on mount
    if (typeof window !== 'undefined') {
      getRedirectResult(auth)
        .then((result) => {
          if (result?.user) {
            console.log('Successfully signed in via redirect:', result.user);
            setUser(result.user);
          }
        })
        .catch((error) => {
          console.error('Redirect sign-in result error:', error);
        });

      // Expose Bridge for Native Android integration
      (window as any).signInWithAndroidToken = async (idToken: string) => {
        try {
          console.log('Received Android Native sign-in token, authenticating with Firebase...');
          setLoading(true);
          const credential = GoogleAuthProvider.credential(idToken);
          const result = await signInWithCredential(auth, credential);
          console.log('Successfully signed in with Android Native token:', result.user);
          setUser(result.user);
          return { success: true, uid: result.user.uid, email: result.user.email };
        } catch (err: any) {
          console.error('Failed to sign in with Android Native token:', err);
          return { success: false, error: err.message || String(err) };
        } finally {
          setLoading(false);
        }
      };
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        
        // Ensure user profile exists
        try {
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          const userDoc = await getDoc(userDocRef);
          
          if (!userDoc.exists()) {
            try {
              await setDoc(userDocRef, {
                userId: firebaseUser.uid,
                displayName: firebaseUser.displayName || 'Developer',
                photoURL: firebaseUser.photoURL || '',
                bio: '',
                skills: [],
                createdAt: Date.now()
              });
            } catch (err) {
              handleFirestoreError(err, OperationType.CREATE, `users/${firebaseUser.uid}`);
            }
          }
        } catch (err) {
          try {
            handleFirestoreError(err, OperationType.GET, `users/${firebaseUser.uid}`);
          } catch (e) {
            // Handled
          }
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signIn = async () => {
    try {
      // Check if running inside Android WebView shell with Native Bridge
      if (typeof window !== 'undefined' && (window as any).AndroidBridge) {
        console.log('Android Native Bridge detected. Triggering native Google Sign-In...');
        (window as any).AndroidBridge.launchGoogleSignIn();
        return;
      }

      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });

      // Identify environment characteristics
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        typeof navigator !== 'undefined' ? navigator.userAgent : ''
      );
      const isIframe = typeof window !== 'undefined' && window.self !== window.top;

      if (isMobile && !isIframe) {
        console.log('Mobile device detected outside iframe, initiating redirect sign-in...');
        await signInWithRedirect(auth, provider);
        return;
      }

      console.log('Initiating sign-in with popup...');
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      console.error('Initial sign-in attempt failed:', error);
      
      // Fallback transition for popup block or environment limits
      if (
        error.code === 'auth/popup-blocked' ||
        error.code === 'auth/operation-not-supported-in-this-environment' ||
        error.code === 'auth/popup-closed-by-user'
      ) {
        const isIframe = typeof window !== 'undefined' && window.self !== window.top;
        if (!isIframe) {
          console.log('Popup blocked or unsupported, falling back to redirect...');
          try {
            const provider = new GoogleAuthProvider();
            provider.setCustomParameters({ prompt: 'select_account' });
            await signInWithRedirect(auth, provider);
          } catch (redirectError) {
            console.error('Fallback redirect failed:', redirectError);
            alert('Authentication failed. Please ensure you are not using a private browsing window and have enabled popups.');
          }
        } else {
          alert('Sign-in popup was blocked. Please open this website directly in your primary mobile browser to sign in.');
        }
      } else {
        alert(error.message || 'An error occurred during authentication.');
      }
    }
  };

  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
    } catch (error) {
      console.error('Error signing out', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
