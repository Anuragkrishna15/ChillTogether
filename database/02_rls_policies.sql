-- Row Level Security (RLS) Policies for ChillTogether
-- These policies ensure data security and proper access control
-- Note: Backend uses service role key which bypasses RLS, but policies are still needed for client-side access

-- Enable RLS on all tables (skip if already enabled)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Users can view their own profile" ON users;
DROP POLICY IF EXISTS "Users can update their own profile" ON users;
DROP POLICY IF EXISTS "Users can insert their own profile" ON users;
DROP POLICY IF EXISTS "Service role can manage all users" ON users;
DROP POLICY IF EXISTS "Users can view others in same rooms" ON users;

DROP POLICY IF EXISTS "Users can view rooms they participate in" ON rooms;
DROP POLICY IF EXISTS "Users can create rooms" ON rooms;
DROP POLICY IF EXISTS "Room creators and moderators can update rooms" ON rooms;
DROP POLICY IF EXISTS "Room creators can delete rooms" ON rooms;
DROP POLICY IF EXISTS "Service role can manage all rooms" ON rooms;

DROP POLICY IF EXISTS "Users can view participants of their rooms" ON participants;
DROP POLICY IF EXISTS "Users can join rooms" ON participants;
DROP POLICY IF EXISTS "Users can leave rooms" ON participants;
DROP POLICY IF EXISTS "Hosts and moderators can manage participants" ON participants;
DROP POLICY IF EXISTS "Service role can manage all participants" ON participants;

DROP POLICY IF EXISTS "Users can view messages in their rooms" ON messages;
DROP POLICY IF EXISTS "Users can send messages to their rooms" ON messages;
DROP POLICY IF EXISTS "Users can edit their own messages" ON messages;
DROP POLICY IF EXISTS "Users can delete their own messages or moderators can delete any" ON messages;
DROP POLICY IF EXISTS "Service role can manage all messages" ON messages;

DROP POLICY IF EXISTS "Users can view room settings for their rooms" ON room_settings;
DROP POLICY IF EXISTS "Hosts and moderators can manage room settings" ON room_settings;
DROP POLICY IF EXISTS "Service role can manage all room settings" ON room_settings;

DROP POLICY IF EXISTS "Users can view their own sessions" ON user_sessions;
DROP POLICY IF EXISTS "Users can create their own sessions" ON user_sessions;
DROP POLICY IF EXISTS "Users can update their own sessions" ON user_sessions;
DROP POLICY IF EXISTS "Users can delete their own sessions" ON user_sessions;
DROP POLICY IF EXISTS "Service role can manage all sessions" ON user_sessions;

-- Users table policies
-- Users can only see and update their own profile
-- Service role can perform all operations for backend functionality
CREATE POLICY "Users can view their own profile" ON users
    FOR SELECT USING (auth.uid() = id OR auth.role() = 'service_role');

CREATE POLICY "Users can update their own profile" ON users
    FOR UPDATE USING (auth.uid() = id OR auth.role() = 'service_role');

CREATE POLICY "Users can insert their own profile" ON users
    FOR INSERT WITH CHECK (auth.uid() = id OR auth.role() = 'service_role');

CREATE POLICY "Service role can manage all users" ON users
    FOR ALL USING (auth.role() = 'service_role');

-- Allow users to see basic info of other users in same rooms
CREATE POLICY "Users can view others in same rooms" ON users
    FOR SELECT USING (
        id IN (
            SELECT DISTINCT p1.user_id 
            FROM participants p1 
            JOIN participants p2 ON p1.room_id = p2.room_id 
            WHERE p2.user_id = auth.uid() AND p1.is_active = true AND p2.is_active = true
        )
    );

-- Rooms table policies
-- Users can view rooms they are participants of
-- Service role can access all rooms for backend operations
CREATE POLICY "Users can view rooms they participate in" ON rooms
    FOR SELECT USING (
        id IN (
            SELECT room_id FROM participants
            WHERE user_id = auth.uid() AND is_active = true
        )
        OR created_by = auth.uid()
        OR auth.role() = 'service_role'
    );

-- Users can create new rooms
CREATE POLICY "Users can create rooms" ON rooms
    FOR INSERT WITH CHECK (created_by = auth.uid() OR auth.role() = 'service_role');

-- Room creators and moderators can update room settings
CREATE POLICY "Room creators and moderators can update rooms" ON rooms
    FOR UPDATE USING (
        created_by = auth.uid()
        OR id IN (
            SELECT room_id FROM participants
            WHERE user_id = auth.uid() AND (is_host = true OR is_moderator = true) AND is_active = true
        )
        OR auth.role() = 'service_role'
    );

-- Room creators can delete rooms
CREATE POLICY "Room creators can delete rooms" ON rooms
    FOR DELETE USING (created_by = auth.uid() OR auth.role() = 'service_role');

CREATE POLICY "Service role can manage all rooms" ON rooms
    FOR ALL USING (auth.role() = 'service_role');

-- Participants table policies
-- Users can view participants of rooms they are in
-- Service role can access all participants for backend operations
CREATE POLICY "Users can view participants of their rooms" ON participants
    FOR SELECT USING (
        room_id IN (
            SELECT room_id FROM participants
            WHERE user_id = auth.uid() AND is_active = true
        )
        OR auth.role() = 'service_role'
    );

-- Users can join rooms (insert themselves as participants)
CREATE POLICY "Users can join rooms" ON participants
    FOR INSERT WITH CHECK (user_id = auth.uid() OR auth.role() = 'service_role');

-- Users can leave rooms (update their own participation)
CREATE POLICY "Users can leave rooms" ON participants
    FOR UPDATE USING (user_id = auth.uid() OR auth.role() = 'service_role');

-- Room hosts and moderators can manage participants
CREATE POLICY "Hosts and moderators can manage participants" ON participants
    FOR ALL USING (
        room_id IN (
            SELECT room_id FROM participants
            WHERE user_id = auth.uid() AND (is_host = true OR is_moderator = true) AND is_active = true
        )
        OR auth.role() = 'service_role'
    );

CREATE POLICY "Service role can manage all participants" ON participants
    FOR ALL USING (auth.role() = 'service_role');

-- Messages table policies
-- Users can view messages in rooms they participate in
-- Service role can access all messages for backend operations
CREATE POLICY "Users can view messages in their rooms" ON messages
    FOR SELECT USING (
        room_id IN (
            SELECT room_id FROM participants
            WHERE user_id = auth.uid() AND is_active = true
        )
        OR auth.role() = 'service_role'
    );

-- Users can send messages to rooms they participate in
CREATE POLICY "Users can send messages to their rooms" ON messages
    FOR INSERT WITH CHECK (
        (sender_id = auth.uid()
        AND room_id IN (
            SELECT room_id FROM participants
            WHERE user_id = auth.uid() AND is_active = true
        ))
        OR auth.role() = 'service_role'
    );

-- Users can edit their own messages
CREATE POLICY "Users can edit their own messages" ON messages
    FOR UPDATE USING (sender_id = auth.uid() OR auth.role() = 'service_role');

-- Users can delete their own messages, moderators can delete any message in their rooms
CREATE POLICY "Users can delete their own messages or moderators can delete any" ON messages
    FOR DELETE USING (
        sender_id = auth.uid()
        OR room_id IN (
            SELECT room_id FROM participants
            WHERE user_id = auth.uid() AND (is_host = true OR is_moderator = true) AND is_active = true
        )
        OR auth.role() = 'service_role'
    );

CREATE POLICY "Service role can manage all messages" ON messages
    FOR ALL USING (auth.role() = 'service_role');

-- Room settings table policies
-- Users can view settings of rooms they participate in
-- Service role can access all room settings for backend operations
CREATE POLICY "Users can view room settings for their rooms" ON room_settings
    FOR SELECT USING (
        room_id IN (
            SELECT room_id FROM participants
            WHERE user_id = auth.uid() AND is_active = true
        )
        OR auth.role() = 'service_role'
    );

-- Room hosts and moderators can manage room settings
CREATE POLICY "Hosts and moderators can manage room settings" ON room_settings
    FOR ALL USING (
        room_id IN (
            SELECT room_id FROM participants
            WHERE user_id = auth.uid() AND (is_host = true OR is_moderator = true) AND is_active = true
        )
        OR auth.role() = 'service_role'
    );

CREATE POLICY "Service role can manage all room settings" ON room_settings
    FOR ALL USING (auth.role() = 'service_role');

-- User sessions table policies
-- Users can only see and manage their own sessions
-- Service role can manage all sessions for backend operations
CREATE POLICY "Users can view their own sessions" ON user_sessions
    FOR SELECT USING (user_id = auth.uid() OR auth.role() = 'service_role');

CREATE POLICY "Users can create their own sessions" ON user_sessions
    FOR INSERT WITH CHECK (user_id = auth.uid() OR auth.role() = 'service_role');

CREATE POLICY "Users can update their own sessions" ON user_sessions
    FOR UPDATE USING (user_id = auth.uid() OR auth.role() = 'service_role');

CREATE POLICY "Users can delete their own sessions" ON user_sessions
    FOR DELETE USING (user_id = auth.uid() OR auth.role() = 'service_role');

CREATE POLICY "Service role can manage all sessions" ON user_sessions
    FOR ALL USING (auth.role() = 'service_role');

-- Note: auth.uid() function is already provided by Supabase
-- No need to recreate it as it would cause permission errors

-- Grant necessary permissions to authenticated users
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- Grant full permissions to service role (used by backend)
GRANT USAGE ON SCHEMA public TO service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO service_role;

-- Grant limited permissions to anonymous users (for OTP verification)
GRANT USAGE ON SCHEMA public TO anon;
GRANT SELECT, INSERT ON users TO anon;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO anon;
