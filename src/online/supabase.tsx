import { useEffect, useState } from 'react';
import { createClient, type User } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const db = url && key ? createClient(url, key, { auth: { flowType: 'pkce' } }) : null;

/** undefined while loading, null when signed out */
export function useUser() {
  const [user, setUser] = useState<User | null | undefined>(db ? undefined : null);
  useEffect(() => {
    if (!db) return;
    const real = (u?: User) => (u && !u.is_anonymous ? u : null);
    db.auth.getSession().then(({ data }) => setUser(real(data.session?.user)));
    const { data } = db.auth.onAuthStateChange((_e, session) => setUser(real(session?.user)));
    return () => data.subscription.unsubscribe();
  }, []);
  return user;
}

export async function signInWithGoogle() {
  if (!db) return alert('Sign-in is not set up yet: add the Supabase variables.');
  localStorage.setItem('feynly:after-login', window.location.hash || '#/hub');
  const { error } = await db.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${window.location.origin}/` } });
  if (error) alert(error.message);
}

export function AccountButton() {
  const user = useUser();
  return (
    <div className="mt-3 flex flex-col text-sm font-bold">
      {user ? (
        <button type="button" onClick={() => db?.auth.signOut()} className="rounded-full border border-hairline px-4 py-2">
          {user.user_metadata.full_name ?? user.email} · Sign out
        </button>
      ) : (
        <button type="button" onClick={signInWithGoogle} className="flex items-center justify-center gap-2 rounded-full border border-hairline bg-white px-4 py-2 text-ink"><b className="text-base text-indigo-600" aria-hidden>G</b>Sign in with Google</button>
      )}
    </div>
  );
}