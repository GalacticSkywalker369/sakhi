'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession, useSupabaseClient } from '@supabase/auth-helpers-react';
import type { RealtimeChannel } from '@supabase/supabase-js';

type Product = {
  id: string;
  title: string;
  description: string | null;
  price: number;
  images: any;
  options: any;
};

export default function RoomPage() {
  const params = useParams();
  const roomId = params?.roomId as string;
  const router = useRouter();
  const session = useSession();
  const supabase = useSupabaseClient();

  const [members, setMembers] = useState<{ id: string; name?: string }[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');

  // Presence
  useEffect(() => {
    if (!roomId || !session) return;
    const presenceChannel: RealtimeChannel = supabase.channel(`presence-room-${roomId}`, {
      config: { presence: { key: session.user.id } },
    });
    presenceChannel.on('presence', { event: 'sync' }, () => {
      const state = presenceChannel.presenceState();
      const users: { id: string; name?: string }[] = [];
      Object.entries(state).forEach(([id, metas]) => {
        (metas as any[]).forEach((m: any) => users.push({ id, name: m.name }));
      });
      setMembers(users);
    });
    presenceChannel.subscribe((status) => {
      if (status === 'SUBSCRIBED') presenceChannel.track({ name: session.user.email });
    });
    return () => supabase.removeChannel(presenceChannel);
  }, [roomId, session, supabase]);

  // Messages
  useEffect(() => {
    supabase.from('messages').select('*').eq('room_id', roomId).order('created_at', { ascending: true })
      .then(({ data }) => data && setMessages(data));
    const ch = supabase.channel(`chat-${roomId}`).on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'messages', filter: `room_id=eq.${roomId}` },
      (payload) => setMessages((prev) => [...prev, payload.new])
    ).subscribe();
    return () => supabase.removeChannel(ch);
  }, [roomId, supabase]);

  const sendMessage = async () => {
    if (!input.trim() || !session) return;
    await supabase.from('messages').insert({ room_id: roomId, user_id: session.user.id, text: input.trim() });
    setInput('');
  };

  // Products
  useEffect(() => {
    supabase.from('products').select('*').then(({ data }) => data && setProducts(data as Product[]));
  }, [supabase]);

  if (!session) return <div style={{ padding: "20px" }}>Please sign in first.</div>;

  return (
    <main
      style={{
        maxWidth: "1200px",
        margin: "0 auto",
        padding: "24px",
        fontFamily: "Inter, sans-serif",
      }}
    >
      {/* Header */}
      <div
        style={{
          background: "linear-gradient(135deg, #3B82F6, #9333EA)",
          padding: "20px 24px",
          borderRadius: "12px",
          marginBottom: "32px",
          color: "white",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
        }}
      >
        <div>
          <h1 style={{ fontSize: "28px", fontWeight: "bold" }}>Sakhi</h1>
          <p style={{ fontSize: "14px", opacity: 0.9 }}>Room: {roomId}</p>
        </div>
        <button
          style={{
            padding: "10px 20px",
            background: "#10B981",
            color: "white",
            border: "none",
            borderRadius: "8px",
            fontWeight: "bold",
            cursor: "pointer",
            transition: "0.3s"
          }}
          onMouseOver={(e) => (e.currentTarget.style.background = "#059669")}
          onMouseOut={(e) => (e.currentTarget.style.background = "#10B981")}
          onClick={() => navigator.clipboard.writeText(window.location.href)}
        >
          📋 Copy Invite Link
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "28px" }}>
        {/* Left side */}
        <div>
          {/* Members */}
          <div style={{ background: "white", borderRadius: "12px", padding: "20px", marginBottom: "24px", boxShadow: "0 2px 10px rgba(0,0,0,0.05)" }}>
            <h2 style={{ marginBottom: "12px", fontSize: "18px", fontWeight: "600" }}>👥 Members Online</h2>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
              {members.map((m) => (
                <span key={m.id} style={{ padding: "6px 12px", background: "#EEF2FF", borderRadius: "8px", fontSize: "14px", fontWeight: "500", color: "#4338CA" }}>
                  {m.name || m.id.slice(0, 6)}
                </span>
              ))}
              {members.length === 0 && <p style={{ fontSize: "14px", color: "#888" }}>No one online yet…</p>}
            </div>
          </div>

          {/* Products */}
          <div style={{ background: "white", borderRadius: "12px", padding: "20px", boxShadow: "0 2px 10px rgba(0,0,0,0.05)" }}>
            <h2 style={{ marginBottom: "16px", fontSize: "18px", fontWeight: "600" }}>🛍️ Products</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
              {products.map((p) => (
                <div key={p.id} style={{ border: "1px solid #eee", borderRadius: "10px", padding: "16px", transition: "0.3s", background: "white" }}>
                  <h3 style={{ fontSize: "16px", fontWeight: "bold" }}>{p.title}</h3>
                  <p style={{ fontSize: "14px", color: "#666" }}>{p.description}</p>
                  <p style={{ fontWeight: "bold", marginTop: "8px", color: "#111" }}>₹{p.price}</p>
                  <div style={{ marginTop: "12px", display: "flex", gap: "10px" }}>
                    <button
                      style={{ flex: 1, padding: "8px 12px", background: "#3B82F6", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}
                      onClick={async () => {
                        await supabase.from('room_state').upsert(
                          { room_id: roomId, current_product_id: p.id, selection: {} },
                          { onConflict: 'room_id' }
                        );
                        router.push(`/r/${roomId}/p/${p.id}`);
                      }}
                    >
                      👀 View Together
                    </button>
                    <button
                      style={{ flex: 1, padding: "8px 12px", background: "#10B981", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}
                      onClick={async () => {
                        await supabase.from('cart_items').insert({
                          room_id: roomId,
                          product_id: p.id,
                          qty: 1,
                          added_by: session.user.id,
                        });
                      }}
                    >
                      ➕ Add to Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right side */}
        <div>
          {/* Chat */}
          <div style={{ background: "white", borderRadius: "12px", padding: "20px", boxShadow: "0 2px 10px rgba(0,0,0,0.05)" }}>
            <h2 style={{ marginBottom: "12px", fontSize: "18px", fontWeight: "600" }}>💬 Chat</h2>
            <div style={{ height: "300px", overflowY: "auto", border: "1px solid #eee", borderRadius: "8px", padding: "12px", marginBottom: "12px", background: "#fafafa" }}>
              {messages.map((m) => (
                <p key={m.id} style={{ fontSize: "14px", marginBottom: "6px" }}>
                  <b style={{ color: "#3B82F6" }}>{m.user_id.slice(0, 6)}:</b> {m.text}
                </p>
              ))}
            </div>
            <div style={{ display: "flex" }}>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type a message..."
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                style={{ flex: 1, padding: "10px", borderRadius: "8px", border: "1px solid #ddd" }}
              />
              <button
                onClick={sendMessage}
                style={{ marginLeft: "10px", padding: "10px 20px", background: "#3B82F6", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" }}
              >
                Send
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}




 




