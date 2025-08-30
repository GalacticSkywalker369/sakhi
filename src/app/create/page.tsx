"use client";

import { useRouter } from "next/navigation";
import { useSession, useSupabaseClient } from "@supabase/auth-helpers-react";
import { useEffect, useState } from "react";

type Product = {
  id: string;
  title: string;
  description: string | null;
  price: number;
  images: string[];
};

export default function CreatePage() {
  const router = useRouter();
  const session = useSession();
  const supabase = useSupabaseClient();

  const [products, setProducts] = useState<Product[]>([]);
  const [roomId, setRoomId] = useState<string>("");

  useEffect(() => {
    supabase.from("products").select("*").then(({ data }) => {
      if (data) setProducts(data as Product[]);
    });
  }, [supabase]);

  if (!session) {
    return (
      <div style={{ padding: "20px", textAlign: "center" }}>
        <p>Please sign in first.</p>
      </div>
    );
  }

  return (
    <main
      style={{
        maxWidth: "1000px",
        margin: "0 auto",
        padding: "24px",
        fontFamily: "Inter, sans-serif",
      }}
    >
      {/* Header */}
      <div
        style={{
          background: "linear-gradient(135deg, #06b6d4, #3b82f6)",
          padding: "20px",
          borderRadius: "12px",
          marginBottom: "28px",
          color: "white",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
        }}
      >
        <h1 style={{ fontSize: "24px", fontWeight: "bold" }}>🎉 Create a Room</h1>
        {roomId && (
          <button
            onClick={() => navigator.clipboard.writeText(window.location.href)}
            style={{
              padding: "8px 16px",
              background: "#10B981",
              border: "none",
              borderRadius: "6px",
              color: "white",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            📋 Copy Invite Link
          </button>
        )}
      </div>

      {/* Products */}
      <div
        style={{
          background: "white",
          borderRadius: "12px",
          padding: "20px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
        }}
      >
        <h2 style={{ marginBottom: "16px", fontSize: "18px", fontWeight: "600" }}>
          🛍️ Products
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "20px",
          }}
        >
          {products.map((p) => (
            <div
              key={p.id}
              style={{
                border: "1px solid #eee",
                borderRadius: "10px",
                padding: "16px",
                background: "white",
                transition: "0.3s",
              }}
            >
              {/* image placeholder */}
              <div
                style={{
                  width: "100%",
                  height: "120px",
                  background: "#f3f4f6",
                  borderRadius: "8px",
                  marginBottom: "12px",
                }}
              />
              <h3 style={{ fontSize: "16px", fontWeight: "bold" }}>{p.title}</h3>
              <p style={{ fontSize: "14px", color: "#666" }}>{p.description}</p>
              <p style={{ fontWeight: "bold", marginTop: "8px", color: "#111" }}>
                ₹{p.price}
              </p>
              <button
                onClick={() => router.push(`/r/${roomId || "new-room"}`)}
                style={{
                  marginTop: "10px",
                  width: "100%",
                  padding: "8px 12px",
                  background: "#3B82F6",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontWeight: "500",
                }}
              >
                👀 View Together
              </button>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

