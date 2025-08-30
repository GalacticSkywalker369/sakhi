'use client';

import { useSession, useSupabaseClient } from '@supabase/auth-helpers-react';

export default function AuthButton() {
  const session = useSession();
  const supabase = useSupabaseClient();

  const signIn = async () => {
    const { error } = await supabase.auth.signInWithOtp({
      email: prompt('Enter your email for magic link:') || '',
    });
    if (error) alert(error.message);
    else alert('Check your email for a login link!');
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <div className="p-4">
      {session ? (
        <>
          <p>Signed in as {session.user.email}</p>
          <button onClick={signOut} className="bg-red-500 text-white px-3 py-1 rounded">
            Sign out
          </button>
        </>
      ) : (
        <button onClick={signIn} className="bg-blue-500 text-white px-3 py-1 rounded">
          Sign in with Magic Link
        </button>
      )}
    </div>
  );
}
