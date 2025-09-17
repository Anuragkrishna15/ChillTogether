import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Card from './Card';

const Modal = ({
  isOpen,
  onClose,
  title,
  icon: Icon,
  iconBgColor = 'from-cinema-purple-bright to-cinema-blue-bright',
  iconRotation = 0,
  children,
  maxWidth = 'max-w-md'
}) => {
  const handleClose = () => {
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
          />

          <motion.div
            className={`relative w-full ${maxWidth}`}
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
          >
            <Card variant="immersive" size="lg" glow className="relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-cinema-purple/10 rounded-full blur-xl"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-cinema-blue/10 rounded-full blur-lg"></div>

              <motion.div
                className="relative z-10 space-y-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <div className="text-center space-y-2">
                  {Icon && (
                    <motion.div
                      className={`w-16 h-16 bg-gradient-to-br ${iconBgColor} rounded-2xl flex items-center justify-center mx-auto shadow-cinema-purple`}
                      whileHover={{ rotate: iconRotation + 5 }}
                      transition={{ duration: 0.5 }}
                    >
                      <Icon className="w-8 h-8 text-white" />
                    </motion.div>
                  )}
                  <h2 className="text-2xl font-display font-bold text-cinema-silver">{title}</h2>
                </div>

                {children}
              </motion.div>
            </Card>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Modal;