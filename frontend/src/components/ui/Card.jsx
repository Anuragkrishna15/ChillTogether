import React from 'react';
import { motion } from 'framer-motion';
import { twMerge } from 'tailwind-merge';

const Card = ({
  children,
  className = '',
  variant = 'default', // default, glass, cinema, immersive, feature
  hover = true,
  glow = false,
  interactive = false,
  size = 'md', // sm, md, lg, xl
  ...props
}) => {
  const sizeClasses = {
    sm: 'p-4 text-sm',
    md: 'p-6 text-base',
    lg: 'p-8 text-lg',
    xl: 'p-10 text-xl'
  };

  const variantClasses = {
    default: 'bg-white/10 dark:bg-cinema-slate/20 backdrop-blur-xl border-gray-200/20 dark:border-cinema-silver/10',
    glass: 'bg-white/5 dark:bg-black/10 backdrop-blur-2xl border-white/10 dark:border-cinema-silver/5 shadow-immersive',
    cinema: 'bg-gradient-to-br from-cinema-black/40 via-cinema-slate/30 to-cinema-gunmetal/40 backdrop-blur-2xl border-cinema-silver/20 shadow-cinema',
    immersive: 'bg-gradient-to-br from-black/60 via-cinema-midnight/50 to-cinema-slate/40 backdrop-blur-3xl border-cinema-silver/30 shadow-immersive',
    feature: 'bg-gradient-to-br from-cinema-purple/20 via-cinema-blue/15 to-cinema-gold/10 backdrop-blur-xl border-cinema-purple/30 dark:border-cinema-silver/20 shadow-cinema-purple'
  };

  const baseClasses = twMerge(
    'rounded-3xl transition-all duration-500 ease-out relative overflow-hidden',
    'before:absolute before:inset-0 before:rounded-3xl before:bg-gradient-to-r before:from-transparent before:via-white/5 before:to-transparent before:opacity-0 before:transition-opacity before:duration-500',
    sizeClasses[size],
    variantClasses[variant]
  );

  const hoverClasses = hover ? {
    default: 'hover:shadow-neon-lg hover:scale-[1.02] hover:bg-white/15 dark:hover:bg-cinema-slate/35 hover:border-gray-300/30 dark:hover:border-cinema-silver/20',
    glass: 'hover:shadow-blob-glow hover:scale-[1.02] hover:bg-white/10 dark:hover:bg-black/20 hover:border-white/20 dark:hover:border-cinema-silver/15',
    cinema: 'hover:shadow-cinema-purple hover:scale-[1.02] hover:bg-gradient-to-br hover:from-cinema-black/50 hover:via-cinema-slate/40 hover:to-cinema-gunmetal/50 hover:border-cinema-purple/40',
    immersive: 'hover:shadow-blob-glow hover:scale-[1.02] hover:bg-gradient-to-br hover:from-black/70 hover:via-cinema-midnight/60 hover:to-cinema-slate/50 hover:border-cinema-gold/30',
    feature: 'hover:shadow-cinema-gold hover:scale-[1.02] hover:bg-gradient-to-br hover:from-cinema-purple/30 hover:via-cinema-blue/25 hover:to-cinema-gold/20 hover:border-cinema-gold/40'
  }[variant] : '';

  const glowClasses = glow ? 'shadow-neon glow-pulse hover:shadow-neon-lg' : '';

  const interactiveClasses = interactive ? 'cursor-pointer active:scale-[0.98] transition-transform duration-150' : '';

  const cardClasses = twMerge(
    baseClasses,
    hoverClasses,
    glowClasses,
    interactiveClasses,
    className
  );

  const motionProps = {
    initial: { opacity: 0, y: 20, scale: 0.95 },
    animate: { opacity: 1, y: 0, scale: 1 },
    transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] },
    whileHover: hover ? {
      y: -2,
      transition: { duration: 0.2, ease: "easeOut" }
    } : undefined,
    whileTap: interactive ? { scale: 0.98 } : undefined,
    ...props
  };

  return (
    <motion.div
      className={cardClasses}
      {...motionProps}
    >
      {/* Subtle animated border gradient */}
      <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-cinema-purple/20 via-cinema-blue/20 to-cinema-gold/20 opacity-0 hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>

      {/* Micro-interaction sparkle effect */}
      {interactive && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          initial={{ opacity: 0 }}
          whileHover={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <div className="absolute top-2 right-2 w-1 h-1 bg-cinema-gold rounded-full animate-pulse" />
          <div className="absolute bottom-3 left-3 w-0.5 h-0.5 bg-cinema-purple rounded-full animate-pulse" style={{ animationDelay: '0.5s' }} />
          <div className="absolute top-1/2 right-4 w-0.5 h-0.5 bg-cinema-blue rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
        </motion.div>
      )}
    </motion.div>
  );
};

export default Card;
