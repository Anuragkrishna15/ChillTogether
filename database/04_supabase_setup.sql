
-- Supabase Setup Script (Simplified)
-- Run this in your Supabase SQL Editor
-- Note: auth.config modifications removed as they may not be available in all Supabase instances

-- Email templates need to be configured manually in Supabase Dashboard:
-- Go to Authentication > Email Templates > Confirm signup
-- Replace with the HTML template provided in the comments below

-- Confirmation Email Template (HTML)
-- Go to: Supabase Dashboard > Authentication > Email Templates > Confirm signup
-- Replace the default template with:
/*
Subject: Verify your email for ChillTogether

HTML Template:
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Verify Your Email - ChillTogether</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f8fafc;
        }
        .container {
            background: white;
            border-radius: 8px;
            padding: 32px;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        .header {
            text-align: center;
            margin-bottom: 32px;
        }
        .logo {
            font-size: 24px;
            font-weight: bold;
            color: #4f46e5;
            margin-bottom: 8px;
        }
        .otp-code {
            font-size: 32px;
            font-weight: bold;
            letter-spacing: 4px;
            text-align: center;
            background: #f3f4f6;
            padding: 16px;
            border-radius: 8px;
            margin: 24px 0;
            color: #1f2937;
            border: 2px dashed #4f46e5;
        }
        .info {
            background: #eff6ff;
            border: 1px solid #bfdbfe;
            border-radius: 6px;
            padding: 16px;
            margin: 24px 0;
        }
        .footer {
            text-align: center;
            color: #6b7280;
            font-size: 14px;
            margin-top: 32px;
            border-top: 1px solid #e5e7eb;
            padding-top: 24px;
        }
        .button {
            display: inline-block;
            background: #4f46e5;
            color: white;
            padding: 12px 24px;
            text-decoration: none;
            border-radius: 6px;
            font-weight: 500;
            margin: 16px 0;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">🎬 ChillTogether</div>
            <h1>Verify Your Email Address</h1>
        </div>
        
        <p>Welcome to ChillTogether! To complete your registration and start hosting or joining watch parties, please verify your email address.</p>
        
        <div class="otp-code">{{ .Token }}</div>
        
        <div class="info">
            <strong>📱 How to use this code:</strong>
            <ol>
                <li>Copy the verification code above</li>
                <li>Return to the ChillTogether app</li>
                <li>Paste the code in the verification field</li>
                <li>Click "Verify" to complete your registration</li>
            </ol>
        </div>
        
        <p>This verification code will expire in <strong>10 minutes</strong> for security reasons.</p>
        
        <p>If you didn't request this verification, you can safely ignore this email.</p>
        
        <div class="footer">
            <p>© 2025 ChillTogether. Made with ❤️ for seamless watch parties.</p>
            <p>Having trouble? Contact us at support@chilltogether.com</p>
        </div>
    </div>
</body>
</html>

Plain Text Template:
Welcome to ChillTogether!

Your verification code is: {{ .Token }}

To complete your registration:
1. Copy the verification code above
2. Return to the ChillTogether app  
3. Paste the code in the verification field
4. Click "Verify" to complete your registration

This code will expire in 10 minutes for security reasons.

If you didn't request this verification, you can safely ignore this email.

© 2025 ChillTogether
*/

-- Magic Link Email Template (if using magic links instead of OTP)
-- Go to: Supabase Dashboard > Authentication > Email Templates > Magic Link
/*
Subject: Sign in to ChillTogether

HTML Template:
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sign in to ChillTogether</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f8fafc;
        }
        .container {
            background: white;
            border-radius: 8px;
            padding: 32px;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        .header {
            text-align: center;
            margin-bottom: 32px;
        }
        .logo {
            font-size: 24px;
            font-weight: bold;
            color: #4f46e5;
            margin-bottom: 8px;
        }
        .button {
            display: inline-block;
            background: #4f46e5;
            color: white;
            padding: 16px 32px;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            margin: 24px 0;
            text-align: center;
            width: 100%;
            box-sizing: border-box;
        }
        .info {
            background: #eff6ff;
            border: 1px solid #bfdbfe;
            border-radius: 6px;
            padding: 16px;
            margin: 24px 0;
        }
        .footer {
            text-align: center;
            color: #6b7280;
            font-size: 14px;
            margin-top: 32px;
            border-top: 1px solid #e5e7eb;
            padding-top: 24px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">🎬 ChillTogether</div>
            <h1>Sign in to Your Account</h1>
        </div>
        
        <p>Click the button below to sign in to your ChillTogether account:</p>
        
        <a href="{{ .ConfirmationURL }}" class="button">
            🔐 Sign In to ChillTogether
        </a>
        
        <div class="info">
            <strong>🔒 Security Notice:</strong>
            <p>This magic link will expire in 1 hour for security reasons. If you didn't request this sign-in link, you can safely ignore this email.</p>
        </div>
        
        <p>Or copy and paste this URL into your browser:</p>
        <p style="word-break: break-all; background: #f3f4f6; padding: 12px; border-radius: 4px; font-family: monospace;">{{ .ConfirmationURL }}</p>
        
        <div class="footer">
            <p>© 2025 ChillTogether. Made with ❤️ for seamless watch parties.</p>
            <p>Having trouble? Contact us at support@chilltogether.com</p>
        </div>
    </div>
</body>
</html>

Plain Text Template:
Sign in to ChillTogether

Click this link to sign in to your account:
{{ .ConfirmationURL }}

This link will expire in 1 hour for security reasons.

If you didn't request this sign-in link, you can safely ignore this email.

© 2025 ChillTogether
*/

-- Create storage buckets for file uploads (avatars, etc.)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'avatars',
    'avatars',
    true,
    5242880, -- 5MB limit
    ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp']
) ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'room-files',
    'room-files',
    false,
    52428800, -- 50MB limit
    ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'video/mp4', 'video/webm', 'audio/mpeg', 'audio/wav']
) ON CONFLICT (id) DO NOTHING;

-- Create storage policies
-- Note: Service role bypasses these policies, so they're mainly for client-side access

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Avatar images are publicly accessible" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload their own avatar" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own avatar" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own avatar" ON storage.objects;
DROP POLICY IF EXISTS "Room members can view room files" ON storage.objects;
DROP POLICY IF EXISTS "Room members can upload files to their rooms" ON storage.objects;
DROP POLICY IF EXISTS "Service role can manage all storage" ON storage.objects;

-- Recreate policies
CREATE POLICY "Avatar images are publicly accessible" ON storage.objects
    FOR SELECT USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload their own avatar" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'avatars'
        AND (auth.uid()::text = (storage.foldername(name))[1] OR auth.role() = 'service_role')
    );

CREATE POLICY "Users can update their own avatar" ON storage.objects
    FOR UPDATE USING (
        bucket_id = 'avatars'
        AND (auth.uid()::text = (storage.foldername(name))[1] OR auth.role() = 'service_role')
    );

CREATE POLICY "Users can delete their own avatar" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'avatars'
        AND (auth.uid()::text = (storage.foldername(name))[1] OR auth.role() = 'service_role')
    );

-- Room files policies
CREATE POLICY "Room members can view room files" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'room-files'
        AND ((storage.foldername(name))[1] IN (
            SELECT room_id::text FROM participants
            WHERE user_id = auth.uid() AND is_active = true
        ) OR auth.role() = 'service_role')
    );

CREATE POLICY "Room members can upload files to their rooms" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'room-files'
        AND ((storage.foldername(name))[1] IN (
            SELECT room_id::text FROM participants
            WHERE user_id = auth.uid() AND is_active = true
        ) OR auth.role() = 'service_role')
    );

-- Service role can manage all storage objects
CREATE POLICY "Service role can manage all storage" ON storage.objects
    FOR ALL USING (auth.role() = 'service_role');

-- Enable realtime for live updates
-- Note: Backend uses service role key which bypasses RLS, so realtime will work for backend operations
-- The following ALTER PUBLICATION commands may need to be run manually in Supabase if they fail here

-- Uncomment and run these manually in Supabase SQL Editor if needed:
-- ALTER PUBLICATION supabase_realtime ADD TABLE participants;
-- ALTER PUBLICATION supabase_realtime ADD TABLE messages;
-- ALTER PUBLICATION supabase_realtime ADD TABLE room_settings;
-- ALTER PUBLICATION supabase_realtime ADD TABLE users;
-- ALTER PUBLICATION supabase_realtime ADD TABLE rooms;
-- ALTER PUBLICATION supabase_realtime ADD TABLE user_sessions;

