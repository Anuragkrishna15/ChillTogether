import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import apiService from '../services/apiService';
import { subscribeToRoomMessages, unsubscribeFromRoomMessages } from '../services/supabaseClient';

import VideoGrid from '../components/room/VideoGrid';
import Chat from '../components/room/Chat';
import RoomControls from '../components/room/RoomControls';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

import { useMediaQuery } from '../hooks/useCommon';

// eslint-disable-next-line react/display-name
const BackIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
  </svg>
);

const ConnectionStatusIcon = ({ status }) => {
  const getStatusIcon = () => {
    switch (status) {
      case 'connecting':
        return (
          <motion.div
            className="w-3 h-3 bg-yellow-400 rounded-full"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
          />
        );
      case 'connected':
        return (
          <motion.div
            className="w-3 h-3 bg-green-400 rounded-full"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        );
      case 'error':
        return <div className="w-3 h-3 bg-red-400 rounded-full" />;
      default:
        return <div className="w-3 h-3 bg-gray-400 rounded-full" />;
    }
  };

  return getStatusIcon();
};

function RoomPage() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const isMobile = useMediaQuery('(max-width: 768px)');

  const [user, setUser] = useState(null);
  const [room, setRoom] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [messages, setMessages] = useState([]);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [showChat, setShowChat] = useState(!isMobile);
  const [connectionStatus, setConnectionStatus] = useState('connecting');
  const [permissionErrors, setPermissionErrors] = useState([]);

  const localStreamRef = useRef(null);
  const peersRef = useRef([]);
  const socketRef = useRef(null);
  const screenStreamRef = useRef(null);
  const messageSubscriptionRef = useRef(null);

  useEffect(() => {
    let isMounted = true;

    const initializeRoom = async () => {
      try {
        if (!isMounted) return;

        setLoading(true);

        const token = localStorage.getItem('supabase.auth.token');
        if (!token) {
          navigate('/auth');
          return;
        }

        let userData;
        try {
          userData = await apiService.getCurrentUser();
          if (!isMounted) return;
          setUser(userData);
        } catch (error) {
          localStorage.removeItem('supabase.auth.token');
          navigate('/auth');
          return;
        }

        let roomData;
        try {
          roomData = await apiService.getRoom(roomId);
          if (!isMounted) return;
        } catch (error) {
          toast.error('Failed to load room');
          return;
        }

        if (!roomData || !roomData.success) {
          toast.error('Room not found');
          navigate('/');
          return;
        }

        if (!isMounted) return;
        setRoom(roomData.room);

        const setupMediaStream = async () => {
          if (!isMounted) return;

          const getMediaErrorMessage = (error) => {
            switch (error.name) {
              case 'NotAllowedError':
                return 'Camera/microphone access denied. Please allow permissions and refresh.';
              case 'NotFoundError':
                return 'No camera or microphone found.';
              case 'NotSupportedError':
                return 'Browser does not support media access.';
              case 'OverconstrainedError':
                return 'Camera/microphone constraints not supported.';
              default:
                return 'Failed to access camera/microphone.';
            }
          };
          try {
            const constraints = {
              video: {
                width: { ideal: 1280 },
                height: { ideal: 720 },
                facingMode: 'user'
              },
              audio: {
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true
              }
            };
            const stream = await navigator.mediaDevices.getUserMedia(constraints);
            if (!isMounted) {
              stream.getTracks().forEach(track => track.stop());
              return;
            }

            localStreamRef.current = stream;
            setParticipants(prev => [
              ...prev.filter(p => !p.isLocal),
              {
                id: 'local',
                user: userData,
                stream: stream,
                isLocal: true,
                isMuted: !isAudioEnabled,
                isVideoOff: !isVideoEnabled,
                isScreenShare: false
              }
            ]);
          } catch (error) {
            const errorMsg = getMediaErrorMessage(error);
            setPermissionErrors(prev => [...prev, errorMsg]);
            toast.error(errorMsg);
          }
        };

        const loadMessages = async () => {
          if (!isMounted) return;
          setMessages([]);
        };

        const initializeWebSocket = async () => {
          if (!isMounted) return;
          setConnectionStatus('connected');
        };

        await setupMediaStream();
        await initializeWebSocket();
        await loadMessages();

        if (!isMounted) return;
        setConnectionStatus('connected');
        toast.success('🎉 Successfully joined the room!');
      } catch (error) {
        if (isMounted) {
          setConnectionStatus('error');
          toast.error('Failed to join room');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    initializeRoom();

    return () => {
      isMounted = false;
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(track => track.stop());
      }
      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach(track => track.stop());
      }
      if (socketRef.current) {
        // eslint-disable-next-line react-hooks/exhaustive-deps
        socketRef.current.disconnect();
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
      peersRef.current.forEach(peer => {
        if (peer.peer) peer.peer.destroy();
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId, navigate]);

  useEffect(() => {
    if (isMobile) {
      setShowChat(false);
    }
  }, [isMobile]);

  useEffect(() => {
    setParticipants(prevParticipants => 
      prevParticipants.map(participant => ({
        ...participant,
        isVideoEnabled: participant.id === user?.id ? isVideoEnabled : participant.isVideoEnabled,
        isAudioEnabled: participant.id === user?.id ? isAudioEnabled : participant.isAudioEnabled
      }))
    );
  }, [isAudioEnabled, isVideoEnabled, user?.id]);

  // Subscribe to realtime messages
  useEffect(() => {
    if (roomId && user) {
      const handleNewMessage = (newMessage) => {
        if (newMessage.sender_id !== user?.id) {
          const messageWithUser = {
            id: newMessage.id,
            content: newMessage.content,
            user: {
              id: newMessage.sender_id,
              name: 'User',
              email: 'user@example.com'
            },
            created_at: newMessage.timestamp
          };

          setMessages(prev => {
            const exists = prev.some(msg => msg.id === newMessage.id);
            if (!exists) {
              return [...prev, messageWithUser];
            }
            return prev;
          });
        }
      };

      messageSubscriptionRef.current = subscribeToRoomMessages(roomId, handleNewMessage);

      return () => {
        if (messageSubscriptionRef.current) {
          unsubscribeFromRoomMessages(messageSubscriptionRef.current);
          messageSubscriptionRef.current = null;
        }
      };
    }
  }, [roomId, user]);






  const handleToggleMute = useCallback(() => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioEnabled(audioTrack.enabled);

        setParticipants(prev =>
          prev.map(p => p.isLocal ? { ...p, isMuted: !audioTrack.enabled } : p)
        );
        
        toast.success(audioTrack.enabled ? '🎤 Microphone on' : '🔇 Microphone off');
      }
    }
  }, []);

  const handleToggleVideo = useCallback(async () => {
    if (!localStreamRef.current) {
      toast.error('Camera not available. Please refresh the page.');
      return;
    }

    try {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];

      if (videoTrack) {
        // Toggle existing video track
        videoTrack.enabled = !videoTrack.enabled;

        setIsVideoEnabled(videoTrack.enabled);
        setParticipants(prev =>
          prev.map(p => p.isLocal ? { ...p, isVideoOff: !videoTrack.enabled } : p)
        );
        toast.success(videoTrack.enabled ? '📹 Camera on' : '📹 Camera off');
      } else {
        // No video track exists, try to get a new one
        const constraints = {
          video: {
            width: { ideal: 1280 },
            height: { ideal: 720 },
            facingMode: 'user'
          }
        };

        const newStream = await navigator.mediaDevices.getUserMedia(constraints);
        const newVideoTrack = newStream.getVideoTracks()[0];

        // Replace the audio-only stream with video+audio stream
        const audioTrack = localStreamRef.current.getAudioTracks()[0];
        const combinedStream = new MediaStream([audioTrack, newVideoTrack]);

        // Stop the old stream and update references
        localStreamRef.current.getTracks().forEach(track => track.stop());
        localStreamRef.current = combinedStream;

        setIsVideoEnabled(true);
        setParticipants(prev =>
          prev.map(p => p.isLocal ? {
            ...p,
            stream: combinedStream,
            isVideoOff: false
          } : p)
        );
        toast.success('📹 Camera on');
      }
    } catch (error) {
      toast.error('Failed to toggle camera. Please check permissions.');
    }
  }, []);

  const handleToggleScreenShare = useCallback(async () => {
    try {
      if (isScreenSharing) {
        if (screenStreamRef.current) {
          screenStreamRef.current.getTracks().forEach(track => track.stop());
          screenStreamRef.current = null;
        }
        setIsScreenSharing(false);
        toast.success('🛑 Screen sharing stopped');
      } else {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true
        });
        
        screenStreamRef.current = screenStream;
        setIsScreenSharing(true);

        screenStream.getVideoTracks()[0].onended = () => {
          setIsScreenSharing(false);
          screenStreamRef.current = null;
          toast('Screen sharing ended');
        };
        
        toast.success('🖥️ Screen sharing started');
      }
    } catch (error) {
      if (error.name === 'NotAllowedError') {
        toast.error('Screen sharing permission denied. Please allow access in your browser settings.');
      } else {
        toast.error('Failed to toggle screen sharing');
      }
    }
  }, [isScreenSharing]);

  const handleSendMessage = useCallback(async (messageContent) => {
    try {
      // Validate message content before sending
      if (!messageContent || messageContent.trim().length === 0) {
        toast.error('Message cannot be empty');
        return;
      }

      if (messageContent.length > 2000) {
        toast.error('Message is too long (max 2000 characters)');
        return;
      }

      const result = await apiService.sendMessage(roomId, messageContent);

      if (result && result.success) {
        // Create optimistic message for immediate UI update
        const optimisticMessage = {
          id: Date.now().toString(), // Temporary ID
          content: messageContent.trim(),
          user: user,
          created_at: new Date().toISOString()
        };
        setMessages(prev => [...prev, optimisticMessage]);
      } else {
        throw new Error(result?.error || 'Failed to send message');
      }

    } catch (error) {
      toast.error(error.message || 'Failed to send message');
    }
  }, [roomId, user]);

  const handleLeaveRoom = useCallback(() => {
    toast.success('👋 Left the room');
    navigate('/');
  }, [navigate]);

  const handleShowSettings = useCallback(() => {
    toast('Settings feature coming soon!');
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-cinema-black via-cinema-deep-purple to-cinema-vibrant-blue">
          <div className="absolute top-0 -left-4 w-72 h-72 bg-gradient-to-r from-cinema-purple-bright to-cinema-blue-bright rounded-full mix-blend-screen filter blur-xl opacity-40 animate-blob-float"></div>
          <div className="absolute top-0 -right-4 w-72 h-72 bg-gradient-to-r from-cinema-blue-soft to-cinema-purple-soft rounded-full mix-blend-screen filter blur-xl opacity-40 animate-blob-float animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-20 w-72 h-72 bg-gradient-to-r from-cinema-purple-vibrant to-cinema-gold rounded-full mix-blend-screen filter blur-xl opacity-40 animate-blob-float animation-delay-4000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-radial from-cinema-purple/20 via-transparent to-transparent rounded-full mix-blend-overlay filter blur-2xl opacity-30 animate-blob-pulse"></div>
  
          {/* Vaporization Effects */}
          <div className="vapor-particle" style={{ top: '35%', left: '18%', width: '48px', height: '48px', animationDelay: '1.5s' }}></div>
          <div className="vapor-particle" style={{ top: '75%', left: '78%', width: '36px', height: '36px', animationDelay: '3.5s' }}></div>
          <div className="vapor-particle" style={{ top: '55%', left: '65%', width: '44px', height: '44px', animationDelay: '5.5s' }}></div>
  
          <div className="mist-cloud" style={{ top: '30%', left: '35%', width: '110px', height: '75px', animationDelay: '2.5s' }}></div>
          <div className="mist-cloud" style={{ top: '85%', left: '55%', width: '88px', height: '58px', animationDelay: '4.5s' }}></div>
  
          <div className="vapor-stream" style={{ top: '100%', left: '30%', animationDelay: '1.2s' }}></div>
          <div className="vapor-stream" style={{ top: '100%', left: '60%', animationDelay: '2.8s' }}></div>
          <div className="vapor-stream" style={{ top: '100%', left: '88%', animationDelay: '4.2s' }}></div>
  
          {/* Bubble Stream Effects */}
          <div className="bubble-stream" style={{ bottom: '0%', left: '18%', width: '11px', height: '11px', animationDelay: '1.2s' }}></div>
          <div className="bubble-stream" style={{ bottom: '0%', left: '38%', width: '8px', height: '8px', animationDelay: '2.2s' }}></div>
          <div className="bubble-stream" style={{ bottom: '0%', left: '58%', width: '13px', height: '13px', animationDelay: '0.8s' }}></div>
          <div className="bubble-stream" style={{ bottom: '0%', left: '78%', width: '9px', height: '9px', animationDelay: '1.8s' }}></div>
  
          <div className="bubble-float" style={{ bottom: '16%', left: '25%', width: '17px', height: '17px', animationDelay: '1.5s' }}></div>
          <div className="bubble-float" style={{ bottom: '20%', left: '55%', width: '12px', height: '12px', animationDelay: '2.5s' }}></div>
          <div className="bubble-float" style={{ bottom: '12%', left: '80%', width: '14px', height: '14px', animationDelay: '1s' }}></div>
  
          <div className="bubble-sparkle" style={{ bottom: '0%', left: '45%', width: '19px', height: '19px', animationDelay: '3.8s' }}></div>
          <div className="bubble-sparkle" style={{ bottom: '0%', left: '75%', width: '16px', height: '16px', animationDelay: '4.8s' }}></div>
        </div>

        <div className="flex items-center justify-center min-h-screen p-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="w-full max-w-md"
          >
            <Card variant="immersive" size="lg" glow className="text-center space-y-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-cinema-purple/10 rounded-full blur-xl"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-cinema-blue/10 rounded-full blur-lg"></div>

              <motion.div
                className="relative z-10 space-y-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.6 }}
              >
                <motion.div
                  className="w-20 h-20 bg-gradient-to-br from-cinema-purple-bright to-cinema-blue-bright rounded-2xl flex items-center justify-center mx-auto shadow-cinema-purple"
                  animate={{
                    rotate: [0, 360],
                    scale: [1, 1.1, 1]
                  }}
                  transition={{
                    rotate: { duration: 2, repeat: Infinity, ease: "linear" },
                    scale: { duration: 1.5, repeat: Infinity, ease: "easeInOut" }
                  }}
                >
                  <motion.div
                    className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  />
                </motion.div>

                <div className="space-y-3">
                  <h2 className="text-3xl font-display font-bold text-cinema-silver">Joining Room...</h2>
                  <p className="text-cinema-silver/80 text-lg">
                    Setting up your camera and microphone
                  </p>
                </div>

                <motion.div
                  className="space-y-4"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.8, duration: 0.5 }}
                >
                  <div className="flex items-center justify-center space-x-2 text-sm text-cinema-silver/60">
                    <motion.div
                      className="w-2 h-2 bg-cinema-purple rounded-full"
                      animate={{ scale: [1, 1.5, 1] }}
                      transition={{ duration: 1, repeat: Infinity, delay: 0 }}
                    />
                    <motion.div
                      className="w-2 h-2 bg-cinema-blue rounded-full"
                      animate={{ scale: [1, 1.5, 1] }}
                      transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}
                    />
                    <motion.div
                      className="w-2 h-2 bg-cinema-gold rounded-full"
                      animate={{ scale: [1, 1.5, 1] }}
                      transition={{ duration: 1, repeat: Infinity, delay: 0.4 }}
                    />
                  </div>

                  <div className="text-center space-y-2">
                    <p className="text-xs text-cinema-silver/50">Please allow camera and microphone access</p>
                    <p className="text-xs text-cinema-silver/40">This may take a few moments...</p>
                  </div>
                </motion.div>
              </motion.div>
            </Card>
          </motion.div>
        </div>
      </div>
    );
  }

  if (connectionStatus === 'error') {
    return (
      <div className="min-h-screen relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-cinema-black via-cinema-deep-purple to-cinema-vibrant-blue">
          <div className="absolute top-0 -left-4 w-72 h-72 bg-gradient-to-r from-cinema-purple-bright to-cinema-blue-bright rounded-full mix-blend-screen filter blur-xl opacity-40 animate-blob-float"></div>
          <div className="absolute top-0 -right-4 w-72 h-72 bg-gradient-to-r from-cinema-blue-soft to-cinema-purple-soft rounded-full mix-blend-screen filter blur-xl opacity-40 animate-blob-float animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-20 w-72 h-72 bg-gradient-to-r from-cinema-purple-vibrant to-cinema-gold rounded-full mix-blend-screen filter blur-xl opacity-40 animate-blob-float animation-delay-4000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-radial from-cinema-purple/20 via-transparent to-transparent rounded-full mix-blend-overlay filter blur-2xl opacity-30 animate-blob-pulse"></div>
        </div>

        <div className="flex items-center justify-center min-h-screen p-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="w-full max-w-md"
          >
            <Card variant="immersive" size="lg" glow className="text-center space-y-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-xl"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-red-500/5 rounded-full blur-lg"></div>

              <motion.div
                className="relative z-10 space-y-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.6 }}
              >
                <motion.div
                  className="w-20 h-20 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl flex items-center justify-center mx-auto shadow-red-500/50"
                  whileHover={{ rotate: [0, -10, 10, 0] }}
                  transition={{ duration: 0.5 }}
                >
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 15.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </motion.div>

                <div className="space-y-3">
                  <h2 className="text-3xl font-display font-bold text-cinema-silver">Connection Failed</h2>
                  <p className="text-cinema-silver/80 text-lg">
                    Unable to join the room. Please check your connection and try again.
                  </p>
                </div>

                {permissionErrors.length > 0 && (
                  <motion.div
                    className="text-left space-y-3 p-4 bg-red-500/10 border border-red-500/20 rounded-xl"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5, duration: 0.4 }}
                  >
                    <h3 className="font-semibold text-red-400 text-lg">Issues Detected:</h3>
                    <ul className="text-sm text-red-300 space-y-2">
                      {permissionErrors.map((error, index) => (
                        <li key={index} className="flex items-start space-x-2">
                          <span className="text-red-400 mt-1">•</span>
                          <span>{error}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}

                <div className="space-y-3 pt-4">
                  <Button
                    variant="glow"
                    fullWidth
                    onClick={() => window.location.reload()}
                    className="shadow-neon"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    🔄 Try Again
                  </Button>
                  <Button
                    variant="secondary"
                    fullWidth
                    onClick={() => navigate('/')}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    🏠 Go Home
                  </Button>
                </div>

                <motion.div
                  className="text-center pt-4 border-t border-cinema-silver/10"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1, duration: 0.5 }}
                >
                  <div className="flex items-center justify-center space-x-6 text-xs text-cinema-silver/50">
                    <span className="flex items-center space-x-1">
                      <span>🔧</span>
                      <span>Check Permissions</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <span>🌐</span>
                      <span>Stable Connection</span>
                    </span>
                  </div>
                </motion.div>
              </motion.div>
            </Card>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cinema-deep relative overflow-hidden flex flex-col">
      <div className="absolute inset-0 pointer-events-none hidden md:block">
        <motion.div
          className="absolute top-20 left-10 w-32 h-32 bg-cinema-purple/10 rounded-full blur-xl floating-element"
          animate={{
            x: [0, 30, -20, 0],
            y: [0, -30, 20, 0],
            scale: [1, 1.2, 0.8, 1],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute top-40 right-20 w-24 h-24 bg-cinema-blue/10 rounded-full blur-xl floating-element"
          animate={{
            x: [0, -25, 15, 0],
            y: [0, 25, -15, 0],
            scale: [1, 0.8, 1.3, 1],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1
          }}
        />
        <motion.div
          className="absolute bottom-32 left-1/4 w-20 h-20 bg-cinema-gold/5 rounded-full blur-lg floating-element"
          animate={{
            x: [0, 20, -10, 0],
            y: [0, -20, 10, 0],
            scale: [1, 1.1, 0.9, 1],
          }}
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2
          }}
        />
        <motion.div
          className="absolute bottom-20 right-1/3 w-16 h-16 bg-cinema-purple/8 rounded-full blur-lg floating-element"
          animate={{
            x: [0, -15, 25, 0],
            y: [0, 15, -25, 0],
            scale: [1, 0.7, 1.4, 1],
          }}
          transition={{
            duration: 9,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.5
          }}
        />
      </div>

      <div className="absolute inset-0 bg-gradient-to-br from-cinema-black/20 via-transparent to-cinema-purple/10 pointer-events-none" />

      <header className="relative z-20 p-3 md:p-4 flex justify-between items-center bg-gradient-to-r from-cinema-black/80 via-cinema-deep-purple/80 to-cinema-black/80 backdrop-blur-sm border-b border-cinema-silver/10">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center space-x-2 md:space-x-3 min-w-0 flex-1"
        >
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/')}
            className="text-cinema-silver hover:text-cinema-gold p-1.5 md:p-2 flex-shrink-0"
          >
            <BackIcon />
          </Button>
          <div className="flex items-center space-x-2 md:space-x-3 min-w-0 flex-1">
            <img
              src="/logo.jpg"
              alt="ChillTogether Logo"
              className="w-6 h-6 md:w-8 md:h-8 rounded-lg shadow-neon flex-shrink-0"
            />
            <div className="min-w-0 flex-1">
              <h1 className="text-base md:text-lg font-display font-bold text-cinema-silver truncate">
                {room?.name || 'Loading...'}
              </h1>
              <p className="text-xs text-cinema-silver/60 truncate">
                Room ID: {roomId}
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center space-x-2 md:space-x-4 flex-shrink-0"
        >
          <div className="flex items-center space-x-1 md:space-x-2 text-xs md:text-sm text-cinema-silver/80">
            <ConnectionStatusIcon status={connectionStatus} />
            <span className="capitalize hidden sm:inline">{connectionStatus}</span>
          </div>
          <div className="flex items-center space-x-1 md:space-x-2 text-xs md:text-sm text-cinema-silver/80">
            <span>👥</span>
            <span className="hidden sm:inline">participant{participants.length !== 1 ? 's' : ''}</span>
            <span className="sm:hidden">{participants.length}</span>
          </div>

          {/* Desktop Chat Button */}
          {!isMobile && (
            <motion.button
              onClick={() => setShowChat(!showChat)}
              className={`relative w-10 h-10 rounded-full flex items-center justify-center border transition-all duration-300 z-30 ${
                showChat
                  ? 'bg-gradient-to-r from-cinema-purple to-cinema-blue border-cinema-purple shadow-cinema-purple'
                  : 'bg-cinema-black/60 border-cinema-silver/30 hover:border-cinema-purple/50 hover:bg-cinema-purple/20'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title={showChat ? 'Hide Chat' : 'Show Chat'}
            >
              <svg className="w-5 h-5 text-cinema-silver" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-3.582 8-8 8a9.863 9.863 0 01-4.255-.949L5 20l1.395-3.72C5.512 15.042 5 13.574 5 12c0-4.418 3.582-8 8-8s8 3.582 8 8z" />
              </svg>
              {messages.length > 0 && !showChat && (
                <motion.div
                  className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs rounded-full flex items-center justify-center"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 500 }}
                >
                  {messages.length > 9 ? '9+' : messages.length}
                </motion.div>
              )}
            </motion.button>
          )}
        </motion.div>
      </header>

      <div className="flex-1 flex relative z-10">
        <motion.div
          className={`flex-1 flex flex-col ${showChat ? 'mr-80' : ''} transition-all duration-500`}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
        >
          <VideoGrid
            participants={participants}
            localStream={localStreamRef.current}
            onToggleMute={handleToggleMute}
            onToggleVideo={handleToggleVideo}
          />
        </motion.div>

        <AnimatePresence>
          {showChat && (
            <motion.div
              initial={{ x: '100%', opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '100%', opacity: 0 }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
              className="fixed right-0 top-0 bottom-32 w-80 z-20"
            >
              <Chat
                messages={messages}
                currentUser={user}
                onSendMessage={handleSendMessage}
                isConnected={connectionStatus === 'connected'}
                className="h-full"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <RoomControls
        roomId={roomId}
        roomName={room?.name}
        participantCount={participants.length}
        isMuted={!isAudioEnabled}
        isVideoOff={!isVideoEnabled}
        isScreenSharing={isScreenSharing}
        isChatOpen={showChat}
        onToggleMute={handleToggleMute}
        onToggleVideo={handleToggleVideo}
        onToggleScreenShare={handleToggleScreenShare}
        onToggleChat={() => setShowChat(!showChat)}
        onLeaveRoom={handleLeaveRoom}
        onShowSettings={handleShowSettings}
      />

      {isMobile && (
        <motion.button
          className="fixed bottom-24 right-4 w-12 h-12 md:w-14 md:h-14 bg-gradient-to-r from-cinema-purple to-cinema-blue hover:from-cinema-purple-bright hover:to-cinema-blue-bright text-white rounded-full shadow-cinema-purple flex items-center justify-center z-40 border border-cinema-silver/20"
          onClick={() => setShowChat(!showChat)}
          whileHover={{ scale: 1.1, boxShadow: "0 0 25px rgba(124, 58, 237, 0.6)" }}
          whileTap={{ scale: 0.9 }}
          animate={{ boxShadow: ["0 0 15px rgba(124, 58, 237, 0.3)", "0 0 25px rgba(59, 130, 246, 0.3)", "0 0 15px rgba(124, 58, 237, 0.3)"] }}
          transition={{ boxShadow: { duration: 2, repeat: Infinity } }}
        >
          <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-3.582 8-8 8a9.863 9.863 0 01-4.255-.949L5 20l1.395-3.72C5.512 15.042 5 13.574 5 12c0-4.418 3.582-8 8-8s8 3.582 8 8z" />
          </svg>
          {messages.length > 0 && (
            <motion.div
              className="absolute -top-1 -right-1 w-5 h-5 md:w-6 md:h-6 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs rounded-full flex items-center justify-center border border-cinema-silver/20"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500 }}
            >
              {messages.length > 9 ? '9+' : messages.length}
            </motion.div>
          )}
        </motion.button>
      )}
    </div>
  );
}

export default RoomPage;
