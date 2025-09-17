import React, { useId } from 'react';
import { motion } from 'framer-motion';
import { twMerge } from 'tailwind-merge';

const Input = ({
  label,
  error,
  icon: Icon,
  iconPosition = 'left',
  className = '',
  ...props
}) => {
  // Generate unique ID for accessibility
  const inputId = useId();
  const labelId = `${inputId}-label`;
  const errorId = `${inputId}-error`;

  const inputClasses = twMerge(
    'w-full px-4 py-3 bg-cinema-slate/30 border border-cinema-silver/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-cinema-purple/50 focus:border-cinema-purple transition-all duration-300 text-cinema-silver placeholder-cinema-silver/60 backdrop-blur-sm hover:bg-cinema-slate/40 focus:bg-cinema-slate/50',
    error && 'border-red-500 focus:ring-red-500/50',
    Icon && iconPosition === 'left' && 'pl-12',
    Icon && iconPosition === 'right' && 'pr-12',
    className
  );

  return (
    <div className="space-y-2">
      {label && (
        <label
          htmlFor={inputId}
          id={labelId}
          className="block text-sm font-medium text-cinema-silver"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && iconPosition === 'left' && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Icon className="h-5 w-5 text-cinema-silver/60" />
          </div>
        )}
        <motion.input
          id={inputId}
          className={inputClasses}
          whileFocus={{ scale: 1.02 }}
          name={props.name || inputId}
          aria-labelledby={label ? labelId : undefined}
          aria-describedby={error ? errorId : undefined}
          aria-invalid={error ? 'true' : undefined}
          {...props}
        />
        {Icon && iconPosition === 'right' && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <Icon className="h-5 w-5 text-cinema-silver/60" />
          </div>
        )}
      </div>
      {error && (
        <motion.p
          id={errorId}
          className="text-sm text-red-400"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          role="alert"
        >
          {error}
        </motion.p>
      )}
    </div>
  );
};

export default Input;
