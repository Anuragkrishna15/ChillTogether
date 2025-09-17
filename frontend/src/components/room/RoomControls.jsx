import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { copyToClipboard } from '../../utils/helpers';
import Button from '../ui/Button';
import { toast } from 'react-hot-toast';

const MicIcon = ({ isMuted = false }) => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    {isMuted ? (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
    ) : (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
    )}
  </svg>
);

const VideoIcon = ({ isOff = false }) => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    {isOff ? (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L18.364 5.636M5.636 18.364L18.364 5.636" />
    ) : (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
    )}
  </svg>
);

const ScreenShareIcon = ({ isSharing = false }) => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    {isSharing ? (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    ) : (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    )}
  </svg>
);

const CopyIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
  </svg>
);

const LeaveIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
  </svg>
);

const SettingsIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const ChatIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-3.582 8-8 8a9.863 9.863 0 01-4.255-.949L5 20l1.395-3.72C5.512 15.042 5 13.574 5 12c0-4.418 3.582-8 8-8s8 3.582 8 8z" />
  </svg>
);

const RoomControls = ({
  roomId,
  roomName,
  participantCount = 0,
  isMuted = false,
  isVideoOff = false,
  isScreenSharing = false,
  isChatOpen = false,
  onToggleMute,
  onToggleVideo,
  onToggleScreenShare,
  onToggleChat,
  onLeaveRoom,
  onShowSettings,
  className = ''
}) => {
  const [showRoomInfo, setShowRoomInfo] = useState(false);

  const handleCopyRoomId = async () => {
    try {
      const success = await copyToClipboard(roomId);
      if (success) {
        toast.success('Room ID copied to clipboard!');
      } else {
        toast.error('Failed to copy room ID');
      }
    } catch (error) {
      toast.error('Failed to copy room ID');
    }
  };

  return (
    <motion.div
      className={`bg-gradient-to-r from-cinema-black/95 to-cinema-slate/90 backdrop-blur-xl border-t border-cinema-silver/20 ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Room Info Bar */}
      <motion.div
        className="px-6 py-4 border-b border-cinema-silver/10"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="flex items-center justify-between">
          <motion.div
            className="flex items-center space-x-4"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div>
              <motion.h2
                className="font-bold text-cinema-silver text-lg"
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.2 }}
              >
                {roomName || 'Untitled Room'}
              </motion.h2>
              <div className="flex items-center space-x-2 text-sm text-cinema-silver/80">
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  {participantCount} participant{participantCount !== 1 ? 's' : ''}
                </motion.span>
                <span>•</span>
                <motion.button
                  onClick={() => setShowRoomInfo(!showRoomInfo)}
                  className="hover:text-cinema-blue transition-colors duration-200 px-2 py-1 rounded-lg hover:bg-cinema-blue/10"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                >
                  Room ID: {roomId?.slice(0, 8)}...
                </motion.button>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopyRoomId}
              icon={CopyIcon}
              className="hover:bg-cinema-purple/20 border border-cinema-silver/20"
            >
              Copy Room ID
            </Button>
          </motion.div>
        </div>

        {/* Expanded Room Info */}
        <AnimatePresence>
          {showRoomInfo && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -10 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: -10 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="mt-4 p-4 bg-gradient-to-r from-cinema-black/60 to-cinema-slate/40 rounded-xl border border-cinema-silver/10 backdrop-blur-sm"
            >
              <div className="text-sm space-y-3">
                <div>
                  <span className="font-semibold text-cinema-silver">Full Room ID:</span>
                  <motion.div
                    className="mt-2 p-3 bg-cinema-black/80 rounded-lg border border-cinema-silver/20 font-mono text-xs break-all text-cinema-silver/90"
                    initial={{ scale: 0.95 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.1 }}
                  >
                    {roomId}
                  </motion.div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Main Controls */}
      <motion.div
        className="flex flex-col md:flex-row items-center justify-between px-6 py-5 space-y-4 md:space-y-0"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        {/* Media Controls */}
        <motion.div
          className="flex items-center justify-center space-x-4 md:justify-start"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button
              variant={isMuted ? "danger" : "secondary"}
              size="md"
              onClick={onToggleMute}
              icon={() => <MicIcon isMuted={isMuted} />}
              className={`w-14 h-14 rounded-full border-2 transition-all duration-300 ${
                isMuted
                  ? 'bg-gradient-to-r from-red-500 to-red-600 border-red-400 shadow-red-glow hover:shadow-red-glow-intense'
                  : 'bg-cinema-black/60 border-cinema-silver/30 hover:border-cinema-purple/50 hover:bg-cinema-purple/20 shadow-cinema-purple/20'
              }`}
            >
              <span className="sr-only">{isMuted ? 'Unmute' : 'Mute'}</span>
            </Button>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button
              variant={isVideoOff ? "danger" : "secondary"}
              size="md"
              onClick={onToggleVideo}
              icon={() => <VideoIcon isOff={isVideoOff} />}
              className={`w-14 h-14 rounded-full border-2 transition-all duration-300 ${
                isVideoOff
                  ? 'bg-gradient-to-r from-red-500 to-red-600 border-red-400 shadow-red-glow hover:shadow-red-glow-intense'
                  : 'bg-cinema-black/60 border-cinema-silver/30 hover:border-cinema-blue/50 hover:bg-cinema-blue/20 shadow-cinema-blue/20'
              }`}
            >
              <span className="sr-only">{isVideoOff ? 'Turn on camera' : 'Turn off camera'}</span>
            </Button>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button
              variant={isScreenSharing ? "accent" : "secondary"}
              size="md"
              onClick={onToggleScreenShare}
              icon={() => <ScreenShareIcon isSharing={isScreenSharing} />}
              className={`w-14 h-14 rounded-full border-2 transition-all duration-300 ${
                isScreenSharing
                  ? 'bg-gradient-to-r from-green-500 to-green-600 border-green-400 shadow-green-glow hover:shadow-green-glow-intense'
                  : 'bg-cinema-black/60 border-cinema-silver/30 hover:border-cinema-gold/50 hover:bg-cinema-gold/20 shadow-cinema-gold/20'
              }`}
            >
              <span className="sr-only">{isScreenSharing ? 'Stop sharing' : 'Share screen'}</span>
            </Button>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button
              variant={isChatOpen ? "primary" : "secondary"}
              size="md"
              onClick={onToggleChat}
              icon={() => <ChatIcon isActive={isChatOpen} />}
              className={`w-14 h-14 rounded-full border-2 transition-all duration-300 ${
                isChatOpen
                  ? 'bg-gradient-to-r from-cinema-purple to-cinema-blue border-cinema-purple shadow-cinema-purple'
                  : 'bg-cinema-black/60 border-cinema-silver/30 hover:border-cinema-purple/50 hover:bg-cinema-purple/20 shadow-cinema-purple/20'
              }`}
            >
              <span className="sr-only">{isChatOpen ? 'Hide Chat' : 'Show Chat'}</span>
            </Button>
          </motion.div>
        </motion.div>

        {/* Room Actions */}
        <motion.div
          className="flex items-center justify-center space-x-4 md:justify-end"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <motion.div
            whileHover={{ scale: 1.05, rotate: 15 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button
              variant="ghost"
              size="md"
              onClick={onShowSettings}
              icon={SettingsIcon}
              className="w-14 h-14 rounded-full hover:bg-cinema-silver/20 border border-cinema-silver/20 transition-all duration-300"
            >
              <span className="sr-only">Settings</span>
            </Button>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            animate={{ boxShadow: ["0 0 0 rgba(239, 68, 68, 0.4)", "0 0 20px rgba(239, 68, 68, 0.4)", "0 0 0 rgba(239, 68, 68, 0.4)"] }}
            transition={{ boxShadow: { duration: 2, repeat: Infinity } }}
          >
            <Button
              variant="danger"
              size="md"
              onClick={onLeaveRoom}
              icon={LeaveIcon}
              className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 border-2 border-red-400 shadow-red-glow hover:shadow-red-glow-intense transition-all duration-300"
            >
              Leave Room
            </Button>
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export default RoomControls;
