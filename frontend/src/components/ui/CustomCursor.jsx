import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const CustomCursor = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [cursorType, setCursorType] = useState('default');
  const [trail, setTrail] = useState([]);
  const [isVisible, setIsVisible] = useState(true);

  // Check if device is mobile/touch
  useEffect(() => {
    const checkIfMobile = () => {
      const isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
                            ('ontouchstart' in window) ||
                            (window.innerWidth <= 768);
      setIsVisible(!isMobileDevice);
    };

    checkIfMobile();
    window.addEventListener('resize', checkIfMobile);

    return () => window.removeEventListener('resize', checkIfMobile);
  }, []);

  useEffect(() => {
    let currentElements = [];
    let observer = null;

    const updateMousePosition = (e) => {
      const newPosition = { x: e.clientX, y: e.clientY };
      setMousePosition(newPosition);

      // Add trail effect
      setTrail(prev => {
        const newTrail = [newPosition, ...prev.slice(0, 4)]; // Keep last 5 positions
        return newTrail;
      });
    };

    const handleMouseEnter = (e) => {
      setIsHovering(true);
      // Detect cursor type based on element
      const target = e.target;
      if (target.tagName === 'BUTTON' || target.closest('button')) {
        setCursorType('button');
      } else if (target.tagName === 'A' || target.closest('a')) {
        setCursorType('link');
      } else if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.closest('input, textarea')) {
        setCursorType('input');
      } else {
        setCursorType('interactive');
      }
    };

    const handleMouseLeave = () => {
      setIsHovering(false);
      setCursorType('default');
    };

    const handleMouseDown = () => setIsClicking(true);
    const handleMouseUp = () => setIsClicking(false);

    // Function to update interactive elements
    const updateInteractiveElements = () => {
      // Remove old event listeners
      currentElements.forEach(el => {
        el.removeEventListener('mouseenter', handleMouseEnter);
        el.removeEventListener('mouseleave', handleMouseLeave);
      });

      // Get new interactive elements
      currentElements = document.querySelectorAll('button, a, input, textarea, [role="button"], [tabindex]:not([tabindex="-1"])');

      // Add new event listeners
      currentElements.forEach(el => {
        el.addEventListener('mouseenter', handleMouseEnter);
        el.addEventListener('mouseleave', handleMouseLeave);
      });
    };

    // Initial setup
    updateInteractiveElements();

    // Set up MutationObserver to watch for DOM changes
    observer = new MutationObserver((mutations) => {
      let shouldUpdate = false;
      mutations.forEach((mutation) => {
        if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
          // Check if added nodes contain interactive elements
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              if (node.matches('button, a, input, textarea, [role="button"], [tabindex]:not([tabindex="-1"])') ||
                  node.querySelector('button, a, input, textarea, [role="button"], [tabindex]:not([tabindex="-1"])')) {
                shouldUpdate = true;
              }
            }
          });
        }
      });
      if (shouldUpdate) {
        updateInteractiveElements();
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    document.addEventListener('mousemove', updateMousePosition);
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', updateMousePosition);
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('mouseup', handleMouseUp);

      currentElements.forEach(el => {
        el.removeEventListener('mouseenter', handleMouseEnter);
        el.removeEventListener('mouseleave', handleMouseLeave);
      });

      if (observer) {
        observer.disconnect();
      }
    };
  }, []);

  // Get cursor colors based on type
  const getCursorColors = () => {
    switch (cursorType) {
      case 'button':
        return {
          primary: 'bg-cinema-gold',
          secondary: 'border-cinema-gold/60',
          glow: 'shadow-cinema-gold/50'
        };
      case 'link':
        return {
          primary: 'bg-cinema-blue',
          secondary: 'border-cinema-blue/60',
          glow: 'shadow-cinema-blue/50'
        };
      case 'input':
        return {
          primary: 'bg-cinema-purple',
          secondary: 'border-cinema-purple/60',
          glow: 'shadow-cinema-purple/50'
        };
      default:
        return {
          primary: 'bg-white',
          secondary: 'border-cinema-purple/60',
          glow: 'shadow-cinema-purple/30'
        };
    }
  };

  const colors = getCursorColors();

  if (!isVisible) {
    return null;
  }

  return (
    <>
      {/* Trail Effect */}
      <AnimatePresence>
        {trail.map((position, index) => (
          <motion.div
            key={index}
            className="fixed pointer-events-none z-[9994]"
            initial={{ scale: 0.8, opacity: 0.6 }}
            animate={{
              scale: 0.8 - (index * 0.1),
              opacity: 0.6 - (index * 0.15),
              x: position.x - 4,
              y: position.y - 4,
            }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className={`w-2 h-2 ${colors.primary} rounded-full`} />
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Main Cursor Dot */}
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[9999] mix-blend-difference"
        animate={{
          x: mousePosition.x - 8,
          y: mousePosition.y - 8,
          scale: isClicking ? 0.7 : isHovering ? 1.8 : 1,
          rotate: isHovering ? 45 : 0,
        }}
        transition={{
          type: "spring",
          stiffness: 600,
          damping: 30,
          mass: 0.4
        }}
      >
        <div className={`w-4 h-4 ${colors.primary} rounded-full shadow-lg cursor-pulse`} />
      </motion.div>

      {/* Outer Glow Ring */}
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[9998]"
        animate={{
          x: mousePosition.x - 20,
          y: mousePosition.y - 20,
          scale: isClicking ? 0.6 : isHovering ? 2.5 : 1.2,
          rotate: isHovering ? 180 : 0,
        }}
        transition={{
          type: "spring",
          stiffness: 400,
          damping: 25,
          mass: 0.6
        }}
      >
        <div className={`w-10 h-10 border-2 ${colors.secondary} rounded-full ${colors.glow} cursor-glow`} />
      </motion.div>

      {/* Cinema Trail Effect */}
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[9997]"
        animate={{
          x: mousePosition.x - 32,
          y: mousePosition.y - 32,
          scale: isClicking ? 0.4 : isHovering ? 2.2 : 1,
          opacity: isHovering ? 0.9 : 0.5,
        }}
        transition={{
          type: "spring",
          stiffness: 250,
          damping: 20,
          mass: 0.8
        }}
      >
        <div className="w-16 h-16 border border-cinema-gold/50 rounded-full shadow-cinema-gold/30" />
      </motion.div>

      {/* Interactive Pulse Effect */}
      {isHovering && (
        <motion.div
          className="fixed pointer-events-none z-[9996]"
          initial={{ scale: 0, opacity: 0 }}
          animate={{
            scale: [0, 2, 0],
            opacity: [0, 0.7, 0],
            x: mousePosition.x - 40,
            y: mousePosition.y - 40,
          }}
          transition={{
            duration: 1,
            ease: "easeOut"
          }}
        >
          <div className={`w-20 h-20 border-2 ${colors.secondary} rounded-full`} />
        </motion.div>
      )}

      {/* Click Ripple Effect */}
      {isClicking && (
        <motion.div
          className="fixed pointer-events-none z-[9995]"
          initial={{ scale: 0, opacity: 1 }}
          animate={{
            scale: [0, 3, 0],
            opacity: [1, 0.3, 0],
            x: mousePosition.x - 50,
            y: mousePosition.y - 50,
          }}
          transition={{
            duration: 0.8,
            ease: "easeOut"
          }}
        >
          <div className="w-24 h-24 border-2 border-cinema-gold/80 rounded-full shadow-cinema-gold/60" />
        </motion.div>
      )}

      {/* Chill-themed sparkle effect */}
      {isHovering && (
        <motion.div
          className="fixed pointer-events-none z-[9993]"
          animate={{
            x: mousePosition.x - 60,
            y: mousePosition.y - 60,
            rotate: 360,
          }}
          transition={{
            rotate: { duration: 3, repeat: Infinity, ease: "linear" }
          }}
        >
          <div className="relative">
            <div className="absolute w-1 h-1 bg-cinema-gold rounded-full animate-ping" style={{ top: '10px', left: '10px' }} />
            <div className="absolute w-1 h-1 bg-cinema-purple rounded-full animate-ping" style={{ top: '20px', left: '5px', animationDelay: '0.5s' }} />
            <div className="absolute w-1 h-1 bg-cinema-blue rounded-full animate-ping" style={{ top: '5px', left: '20px', animationDelay: '1s' }} />
          </div>
        </motion.div>
      )}
    </>
  );
};

export default CustomCursor;