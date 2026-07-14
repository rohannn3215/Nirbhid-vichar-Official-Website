import { createContext, useContext, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { isAuthorizedAdmin } from '../lib/auth';
import { navigate } from '../lib/router';

interface AuthContextValue {
  session: Session | null;
  loading: boolean;
  isAuthorized: boolean;
}

const AuthContext = createContext<AuthContextValue>({ session: null, loading: true, isAuthorized: false });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const s = data.session;
      const authorized = isAuthorizedAdmin(s?.user?.email);
      setSession(s);
      setIsAuthorized(authorized);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, newSession) => {
      (async () => {
        const email = newSession?.user?.email;
        const authorized = isAuthorizedAdmin(email);

        if (newSession && !authorized) {
          await supabase.auth.signOut();
          setSession(null);
          setIsAuthorized(false);
          setLoading(false);
          navigate('#/');
          return;
        }

        setSession(newSession);
        setIsAuthorized(authorized);
        setLoading(false);
      })();
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ session, loading, isAuthorized }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
