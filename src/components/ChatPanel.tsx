'use client';

import { useEffect, useState } from 'react';
import { useSession, useSupabaseClient } from '@supabase/auth-helpers-react';

export default function ChatPanel({ roomId }: { roomId: string }) {
  const supabase = useSupabaseClient();
  const session = useSession();
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');

  // Load existing messages
  useEffect(() => {
    supabase
      .from('messages')
      .select('id, text, user_id, created_at')
      .eq('room_id', roomId)
      .order('created_at', { ascending: true })
      .then(({ data }) => {
        if (data) setMessages(data);
      });
  }, [roomId, supabase]);

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel(`chat-${roomId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `room_id=eq.${roomId}` },
        (payload) => setMessages((prev) => [...prev, payload.new])
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomId, supabase]);

  const sendMessage = async () => {
    if (!session || !input.trim()) return;
    await supabase.from('messages').insert({
      room_id: roomId,
      user_id: session.user.id,
      text: input.trim(),
    });
    setInput('');
  };

  return (
    <div className="mt-8 border-t pt-4">
      <h3 className="font-medium mb-2">Chat</h3>
      <div className="h-40 overflow-y-auto border rounded p-2 mb-2 bg-gray-50">
        {messages.map((m) => (
          <div key={m.id} className="text-sm mb-1">
            <span className="font-semibold">{m.user_id.slice(0, 6)}:</span> {m.text}
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          className="flex-1 border px-2 py-1 rounded"
          placeholder="Type a message..."
        />
        <button
          onClick={sendMessage}
          className="bg-blue-600 text-white px-3 py-1 rounded"
        >
          Send
        </button>
      </div>
    </div>
  );
}

