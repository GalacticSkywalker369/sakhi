"use client";

import { useRouter } from "next/navigation";
import { useSession, useSupabaseClient } from "@supabase/auth-helpers-react";

export default function HomePage() {
  const router = useRouter();
  const session = useSession();
  const supabase = useSupabaseClient();

  const signIn = async () => {
    if (!supabase) {
      alert("Supabase client not initialized!");
      return;
    }

    const email = prompt("Enter your email for magic link:");
    if (email) {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: "http://localhost:3000",
        },
      });

      if (error) alert("Error: " + error.message);
      else alert("✅ Check your email for the login link!");
    }
  };

  return (
    <main
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        background: "linear-gradient(135deg, #6EE7B7 0%, #3B82F6 100%)",
        fontFamily: "Inter, sans-serif",
        color: "white",
        textAlign: "center",
        padding: "20px",
      }}
    >
      <h1 style={{ fontSize: "48px", fontWeight: "bold", marginBottom: "16px" }}>
        Shopping Party 🎉
      </h1>
      <p
        style={{
          fontSize: "20px",
          marginBottom: "40px",
          maxWidth: "600px",
          lineHeight: "1.5",
        }}
      >
        Shop together with your friends in real-time.  
        Create a room, invite friends, and enjoy collaborative shopping.
      </p>

      {!session ? (
        <button
          onClick={signIn}
          style={{
            padding: "14px 28px",
            background: "#111827",
            color: "white",
            border: "none",
            borderRadius: "10px",
            fontSize: "18px",
            cursor: "pointer",
            transition: "0.3s",
          }}
          onMouseOver={(e) => (e.currentTarget.style.background = "#1f2937")}
          onMouseOut={(e) => (e.currentTarget.style.background = "#111827")}
        >
          ✉️ Sign in with Magic Link
        </button>
      ) : (
        <button
          onClick={() => router.push("/create")}
          style={{
            padding: "14px 28px",
            background: "#10B981",
            color: "white",
            border: "none",
            borderRadius: "10px",
            fontSize: "18px",
            cursor: "pointer",
            transition: "0.3s",
          }}
          onMouseOver={(e) => (e.currentTarget.style.background = "#059669")}
          onMouseOut={(e) => (e.currentTarget.style.background = "#10B981")}
        >
          🚀 Create a Room
        </button>
      )}
    </main>
  );
}







