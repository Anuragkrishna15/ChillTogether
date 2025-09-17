import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/helpers';

const VideoTile = ({
  stream,
  user,
  isLocal = false,
  isMuted = false,
  isVideoOff = false,
  isScreenShare = false,
  onToggleMute,
  onToggleVideo,
  index = 0,
  className = ''
}) => {
  const videoRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  const avatarColor = user?.color || 'bg-gradient-to-br from-cinema-purple to-cinema-blue';
  const displayName = user?.email?.split('@')[0] || 'Unknown';

  return (
    <motion.div
      className={cn(
        'relative bg-gradient-to-br from-cinema-slate/20 to-cinema-black/40 rounded-2xl overflow-hidden aspect-video group border border-cinema-silver/10',
        isScreenShare && 'col-span-2 row-span-2',
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.5,
        delay: index * 0.1,
        ease: "easeOut"
      }}
      whileHover={{
        scale: 1.03,
        boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.8)",
        borderColor: "rgba(139, 92, 246, 0.3)"
      }}
    >
      {/* Video Element - Always render when stream exists */}
      {stream ? (
        <motion.video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isLocal || isMuted}
          className="w-full h-full object-cover"
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.3 }}
        />
      ) : (
        /* Avatar Placeholder when no stream */
        <motion.div
          className="w-full h-full flex items-center justify-center bg-gradient-to-br from-cinema-slate/30 to-cinema-black/50"
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <motion.div
            className={cn('w-20 h-20 rounded-full flex items-center justify-center text-white text-2xl font-bold border-2 border-cinema-silver/20', avatarColor)}
            whileHover={{ scale: 1.1 }}
            transition={{ duration: 0.2 }}
          >
            {displayName.charAt(0).toUpperCase()}
          </motion.div>
        </motion.div>
      )}

      {/* Avatar Overlay when video is disabled */}
      {stream && isVideoOff && (
        <motion.div
          className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-cinema-slate/30 to-cinema-black/50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <motion.div
            className={cn('w-20 h-20 rounded-full flex items-center justify-center text-white text-2xl font-bold border-2 border-cinema-silver/20', avatarColor)}
            whileHover={{ scale: 1.1 }}
            transition={{ duration: 0.2 }}
          >
            {displayName.charAt(0).toUpperCase()}
          </motion.div>
        </motion.div>
      )}

      {/* Enhanced Overlay Controls */}
      <motion.div
        className={cn(
          'absolute inset-0 bg-gradient-to-t from-cinema-black/80 via-cinema-black/20 to-transparent opacity-0 transition-all duration-300',
          (isHovered || isLocal) && 'opacity-100'
        )}
        initial={{ opacity: 0 }}
        animate={{ opacity: (isHovered || isLocal) ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      >
        {/* User Info */}
        <motion.div
          className="absolute bottom-3 left-3 flex items-center space-x-2"
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <motion.span
            className="text-white text-sm font-semibold bg-cinema-black/60 px-3 py-1.5 rounded-xl backdrop-blur-md border border-cinema-silver/20"
            whileHover={{ scale: 1.05 }}
          >
            {isLocal ? 'You' : displayName}
          </motion.span>
          {isMuted && (
            <motion.div
              className="w-7 h-7 bg-gradient-to-r from-red-500 to-red-600 rounded-full flex items-center justify-center border border-cinema-silver/20"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500 }}
            >
              <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM12.293 7.293a1 1 0 011.414 0L15 8.586l1.293-1.293a1 1 0 111.414 1.414L16.414 10l1.293 1.293a1 1 0 01-1.414 1.414L15 11.414l-1.293 1.293a1 1 0 01-1.414-1.414L13.586 10l-1.293-1.293a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </motion.div>
          )}
          {isVideoOff && (
            <motion.div
              className="w-7 h-7 bg-gradient-to-r from-cinema-silver to-cinema-silver-dark rounded-full flex items-center justify-center border border-cinema-silver/20"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500, delay: 0.1 }}
            >
              <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A2 2 0 0017 13V7a2 2 0 00-2-2h-1.382l-.724-.447A1 1 0 0012 4H8a1 1 0 00-.894.553L6.382 5H5a2 2 0 00-2 2v6c0 .559.229 1.064.598 1.427L3.707 2.293zM10 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
              </svg>
            </motion.div>
          )}
        </motion.div>

        {/* Local Controls */}
        {isLocal && (
          <motion.div
            className="absolute bottom-3 right-3 flex space-x-2"
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <motion.button
              onClick={onToggleMute}
              className={cn(
                'w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 border border-cinema-silver/20',
                isMuted
                  ? 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 shadow-red-glow'
                  : 'bg-cinema-black/60 hover:bg-cinema-black/80 backdrop-blur-sm'
              )}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                {isMuted ? (
                  <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM12.293 7.293a1 1 0 011.414 0L15 8.586l1.293-1.293a1 1 0 111.414 1.414L16.414 10l1.293 1.293a1 1 0 01-1.414 1.414L15 11.414l-1.293 1.293a1 1 0 01-1.414-1.414L13.586 10l-1.293-1.293a1 1 0 010-1.414z" clipRule="evenodd" />
                ) : (
                  <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM15.657 6.343a1 1 0 00-1.414 0L10 10.586 5.757 6.343a1 1 0 00-1.414 1.414L8.586 12l-4.243 4.243a1 1 0 001.414 1.414L10 13.414l4.243 4.243a1 1 0 001.414-1.414L11.414 12l4.243-4.243a1 1 0 000-1.414z" clipRule="evenodd" />
                )}
              </svg>
            </motion.button>
            <motion.button
              onClick={onToggleVideo}
              className={cn(
                'w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 border border-cinema-silver/20',
                isVideoOff
                  ? 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 shadow-red-glow'
                  : 'bg-cinema-black/60 hover:bg-cinema-black/80 backdrop-blur-sm'
              )}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                {isVideoOff ? (
                  <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A2 2 0 0017 13V7a2 2 0 00-2-2h-1.382l-.724-.447A1 1 0 0012 4H8a1 1 0 00-.894.553L6.382 5H5a2 2 0 00-2 2v6c0 .559.229 1.064.598 1.427L3.707 2.293zM10 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                ) : (
                  <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                )}
              </svg>
            </motion.button>
          </motion.div>
        )}
      </motion.div>

      {/* Screen Share Indicator */}
      {isScreenShare && (
        <motion.div
          className="absolute top-3 left-3 bg-gradient-to-r from-green-500 to-green-600 text-white px-3 py-1.5 rounded-xl text-sm font-semibold border border-cinema-silver/20"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 500 }}
        >
          Screen Share
        </motion.div>
      )}

      {/* Hover Glow Effect */}
      <motion.div
        className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{
          background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.1) 0%, rgba(59, 130, 246, 0.1) 100%)',
          boxShadow: 'inset 0 0 30px rgba(124, 58, 237, 0.2)'
        }}
      />
    </motion.div>
  );
};

const VideoGrid = ({ participants = [], onToggleMute, onToggleVideo }) => {
  const participantCount = participants.length;
  
  const getGridClass = () => {
    if (participantCount === 1) return 'video-grid-1';
    if (participantCount === 2) return 'video-grid-2';
    if (participantCount <= 4) return 'video-grid-3';
    if (participantCount <= 6) return 'video-grid-4';
    return 'video-grid-many';
  };

  return (
    <motion.div
      className={cn('w-full h-full p-4', getGridClass())}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {participants.map((participant, index) => (
        <VideoTile
          key={participant.id || index}
          stream={participant.stream}
          user={participant.user}
          isLocal={participant.isLocal}
          isMuted={participant.isMuted}
          isVideoOff={participant.isVideoOff}
          isScreenShare={participant.isScreenShare}
          onToggleMute={onToggleMute}
          onToggleVideo={onToggleVideo}
          index={index}
        />
      ))}
    </motion.div>
  );
};

export default VideoGrid;
