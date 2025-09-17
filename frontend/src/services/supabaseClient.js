import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Realtime message subscription
export const subscribeToRoomMessages = (roomId, onNewMessage) => {
  const channel = supabase
    .channel(`room_messages_${roomId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `room_id=eq.${roomId}`
      },
      (payload) => {
        if (onNewMessage) {
          onNewMessage(payload.new);
        }
      }
    )
    .subscribe();

  return channel;
};

// Unsubscribe from room messages
export const unsubscribeFromRoomMessages = (channel) => {
  if (channel) {
    supabase.removeChannel(channel);
  }
};
