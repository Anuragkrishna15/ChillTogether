import { supabase } from './supabaseClient';

class RoomService {
  async createRoom(roomData) {
    const { data, error } = await supabase
      .from('rooms')
      .insert([roomData])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getRoomById(roomId) {
    const { data, error } = await supabase
      .from('rooms')
      .select('*')
      .eq('id', roomId)
      .single();

    if (error) throw error;
    return data;
  }

  async joinRoom(roomId, userId) {
    const { data, error } = await supabase
      .from('participants')
      .upsert([{
        room_id: roomId,
        user_id: userId,
        joined_at: new Date().toISOString()
      }])
      .select();

    if (error) throw error;
    return data;
  }

  async leaveRoom(roomId, userId) {
    const { error } = await supabase
      .from('participants')
      .delete()
      .eq('room_id', roomId)
      .eq('user_id', userId);

    if (error) throw error;
  }

  async getParticipants(roomId) {
    const { data, error } = await supabase
      .from('participants')
      .select(`
        *,
        users:user_id (name, email, id)
      `)
      .eq('room_id', roomId);

    if (error) throw error;
    return data;
  }

  async sendMessage(roomId, userId, message) {
    const { data, error } = await supabase
      .from('messages')
      .insert([{
        room_id: roomId,
        user_id: userId,
        message: message,
        created_at: new Date().toISOString()
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getMessages(roomId, limit = 50) {
    const { data, error } = await supabase
      .from('messages')
      .select(`
        *,
        users:user_id (name, email)
      `)
      .eq('room_id', roomId)
      .order('created_at', { ascending: true })
      .limit(limit);

    if (error) throw error;
    return data || [];
  }

  subscribeToRoomUpdates(roomId, callback) {
    return supabase
      .channel(`room:${roomId}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'participants',
        filter: `room_id=eq.${roomId}`
      }, callback)
      .subscribe();
  }

  subscribeToMessages(roomId, callback) {
    return supabase
      .channel(`messages:${roomId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `room_id=eq.${roomId}`
      }, callback)
      .subscribe();
  }
}

export default new RoomService();
