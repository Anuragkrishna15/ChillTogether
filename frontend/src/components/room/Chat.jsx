import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatTime, sanitizeMessage } from '../../utils/helpers';
import Button from '../ui/Button';

const SendIcon = () => (
  <svg className="w-5 h-5 transform rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
  </svg>
);

const ChatMessage = React.forwardRef(({ message, isOwn = false, index = 0 }, ref) => {
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: isOwn ? 20 : -20, y: 10 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{
        duration: 0.4,
        delay: index * 0.05,
        ease: "easeOut"
      }}
      className={`mb-4 flex ${isOwn ? 'justify-end' : 'justify-start'}`}
    >
      <motion.div
        className={`max-w-xs lg:max-w-md ${isOwn ? 'order-2' : 'order-1'}`}
        whileHover={{ scale: 1.02 }}
        transition={{ duration: 0.2 }}
      >
        <motion.div
          className={`px-4 py-3 rounded-2xl shadow-lg border backdrop-blur-sm ${
            isOwn
              ? 'bg-gradient-to-r from-cinema-purple to-cinema-blue text-white border-cinema-silver/20'
              : 'bg-gradient-to-r from-cinema-slate/20 to-cinema-black/30 text-cinema-silver border-cinema-silver/10'
          }`}
          initial={{ scale: 0.95 }}
          animate={{ scale: 1 }}
          transition={{ delay: index * 0.05 + 0.1 }}
        >
          <p className="text-sm break-words leading-relaxed">{message.content}</p>
        </motion.div>
        <motion.div
          className={`mt-2 text-xs text-cinema-silver/60 ${isOwn ? 'text-right' : 'text-left'}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: index * 0.05 + 0.2 }}
        >
          {!isOwn && (
            <span className="font-medium text-cinema-silver/80">{message.user?.email?.split('@')[0] || 'Unknown'} • </span>
          )}
          {formatTime(message.created_at)}
        </motion.div>
      </motion.div>
    </motion.div>
  );
});

ChatMessage.displayName = 'ChatMessage';

const TypingIndicator = ({ typingUsers = [] }) => {
  if (typingUsers.length === 0) return null;

  const names = typingUsers.map(user => user.email?.split('@')[0] || 'Someone');
  const text = names.length === 1
    ? `${names[0]} is typing...`
    : names.length === 2
    ? `${names[0]} and ${names[1]} are typing...`
    : `${names[0]} and ${names.length - 1} others are typing...`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.95 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="flex items-center space-x-3 px-4 py-3 text-cinema-silver/70 text-sm bg-cinema-black/20 rounded-xl border border-cinema-silver/10 backdrop-blur-sm"
    >
      <motion.div
        className="flex space-x-1"
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        <motion.div
          className="w-2.5 h-2.5 bg-cinema-purple rounded-full"
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 0.8, repeat: Infinity }}
        />
        <motion.div
          className="w-2.5 h-2.5 bg-cinema-blue rounded-full"
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 0.8, repeat: Infinity, delay: 0.1 }}
        />
        <motion.div
          className="w-2.5 h-2.5 bg-cinema-gold rounded-full"
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 0.8, repeat: Infinity, delay: 0.2 }}
        />
      </motion.div>
      <span className="font-medium">{text}</span>
    </motion.div>
  );
};

const Chat = ({ 
  messages = [], 
  currentUser, 
  onSendMessage, 
  isConnected = true,
  className = ''
}) => {
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typingUsers] = useState([]);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedMessage = newMessage.trim();
    
    if (!trimmedMessage || !isConnected) return;

    const sanitizedMessage = sanitizeMessage(trimmedMessage);
    if (sanitizedMessage) {
      onSendMessage(sanitizedMessage);
      setNewMessage('');
      setIsTyping(false);

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    }
  };

  const handleInputChange = (e) => {
    setNewMessage(e.target.value);

    if (!isTyping) {
      setIsTyping(true);
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
    }, 1000);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <motion.div
      className={`flex flex-col h-full bg-gradient-to-b from-cinema-slate/20 to-cinema-black/40 backdrop-blur-xl border border-cinema-silver/10 rounded-2xl shadow-cinema ${className}`}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4 }}
    >
      <motion.div
        className="flex items-center justify-between p-4 border-b border-cinema-silver/20"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h3 className="font-bold text-cinema-silver text-lg">Chat</h3>
        <motion.div
          className={`flex items-center space-x-2 text-sm px-3 py-1 rounded-full border ${
            isConnected
              ? 'text-green-400 bg-green-500/10 border-green-500/20'
              : 'text-red-400 bg-red-500/10 border-red-500/20'
          }`}
          animate={{ scale: isConnected ? [1, 1.05, 1] : 1 }}
          transition={{ duration: 2, repeat: isConnected ? Infinity : 0 }}
        >
          <motion.div
            className={`w-2 h-2 rounded-full ${
              isConnected ? 'bg-green-400' : 'bg-red-400'
            }`}
            animate={isConnected ? { opacity: [1, 0.5, 1] } : {}}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          <span className="font-medium">{isConnected ? 'Connected' : 'Disconnected'}</span>
        </motion.div>
      </motion.div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
        <AnimatePresence mode="popLayout">
          {messages.map((message, index) => (
            <ChatMessage
              key={message.id}
              message={message}
              isOwn={message.user?.id === currentUser?.id}
              index={index}
            />
          ))}
        </AnimatePresence>

        <AnimatePresence>
          <TypingIndicator typingUsers={typingUsers} />
        </AnimatePresence>

        <div ref={messagesEndRef} />
      </div>

      <motion.form
        onSubmit={handleSubmit}
        className="p-4 border-t border-cinema-silver/20"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="flex space-x-3">
          <motion.div
            className="flex-1"
            whileFocus={{ scale: 1.01 }}
            transition={{ duration: 0.2 }}
          >
            <textarea
              ref={inputRef}
              id="chat-message-input"
              name="message"
              value={newMessage}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder={isConnected ? "Type a message..." : "Connecting..."}
              disabled={!isConnected}
              className="w-full px-4 py-3 bg-cinema-black/30 border border-cinema-silver/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-cinema-purple/50 focus:border-cinema-purple/50 transition-all duration-300 text-cinema-silver placeholder-cinema-silver/50 backdrop-blur-sm hover:bg-cinema-black/40 focus:bg-cinema-black/50 resize-none max-h-20 min-h-[48px]"
              rows={1}
              maxLength={500}
              aria-label="Type your message"
              aria-describedby="chat-message-help"
            />
          </motion.div>
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={!newMessage.trim() || !isConnected}
              icon={SendIcon}
              className="self-end bg-gradient-to-r from-cinema-purple to-cinema-blue hover:from-cinema-purple-bright hover:to-cinema-blue-bright border border-cinema-silver/20 shadow-cinema-purple/30"
            >
              <span className="sr-only">Send message</span>
            </Button>
          </motion.div>
        </div>

        {newMessage.length > 400 && (
          <motion.div
            className="mt-2 text-xs text-cinema-silver/60 text-right"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {newMessage.length}/500
          </motion.div>
        )}
      </motion.form>
    </motion.div>
  );
};

export default Chat;
