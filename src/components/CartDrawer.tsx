'use client';

import { useEffect, useState } from 'react';
import { useSupabaseClient, useSession } from '@supabase/auth-helpers-react';

export default function CartDrawer({ roomId }: { roomId: string }) {
  const supabase = useSupabaseClient();
  const session = useSession();
  const [items, setItems] = useState<any[]>([]);

  // Load initial cart
  useEffect(() => {
    supabase
      .from('cart_items')
      .select('id, product_id, qty, variant, created_at')
      .eq('room_id', roomId)
      .order('created_at', { ascending: true })
      .then(({ data }) => {
        if (data) setItems(data);
      });
  }, [roomId, supabase]);

  // Listen realtime
  useEffect(() => {
    const channel = supabase
      .channel(`cart-${roomId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'cart_items', filter: `room_id=eq.${roomId}` },
        (payload) => setItems((prev) => [...prev, payload.new])
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomId, supabase]);

  return (
    <div className="mt-6 border-t pt-4">
      <h3 className="font-medium mb-2">Shared Cart</h3>
      {items.length === 0 && <p className="text-sm opacity-70">Cart is empty</p>}
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.id} className="border p-2 rounded text-sm">
            Product {item.product_id} × {item.qty}
          </li>
        ))}
      </ul>
    </div>
  );
}
