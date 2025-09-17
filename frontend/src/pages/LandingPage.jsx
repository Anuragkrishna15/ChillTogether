import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import ThemeToggle from '../components/ui/ThemeToggle';

// Menu Icon Component
const MenuIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);

const greetings = [
  { language: 'English', greeting: 'Hello', flag: '🇺🇸' },
  { language: 'Spanish', greeting: 'Hola', flag: '🇪🇸' },
  { language: 'French', greeting: 'Bonjour', flag: '🇫🇷' },
  { language: 'German', greeting: 'Hallo', flag: '🇩🇪' },
  { language: 'Italian', greeting: 'Ciao', flag: '🇮🇹' },
  { language: 'Portuguese', greeting: 'Olá', flag: '🇵🇹' },
  { language: 'Russian', greeting: 'Привет', flag: '🇷🇺' },
  { language: 'Japanese', greeting: 'こんにちは', flag: '🇯🇵' },
  { language: 'Chinese', greeting: '你好', flag: '🇨🇳' },
  { language: 'Korean', greeting: '안녕하세요', flag: '🇰🇷' },
  { language: 'Arabic', greeting: 'مرحبا', flag: '🇸🇦' },
  { language: 'Hindi', greeting: 'नमस्ते', flag: '🇮🇳' },
  { language: 'Turkish', greeting: 'Merhaba', flag: '🇹🇷' },
  { language: 'Dutch', greeting: 'Hallo', flag: '🇳🇱' },
  { language: 'Swedish', greeting: 'Hej', flag: '🇸🇪' },
  { language: 'Norwegian', greeting: 'Hei', flag: '🇳🇴' },
  { language: 'Danish', greeting: 'Hej', flag: '🇩🇰' },
  { language: 'Finnish', greeting: 'Hei', flag: '🇫🇮' },
  { language: 'Polish', greeting: 'Cześć', flag: '🇵🇱' },
  { language: 'Czech', greeting: 'Ahoj', flag: '🇨🇿' },
  { language: 'Hungarian', greeting: 'Szia', flag: '🇭🇺' },
  { language: 'Greek', greeting: 'Γεια σας', flag: '🇬🇷' },
  { language: 'Hebrew', greeting: 'שלום', flag: '🇮🇱' },
  { language: 'Thai', greeting: 'สวัสดี', flag: '🇹🇭' },
  { language: 'Vietnamese', greeting: 'Xin chào', flag: '🇻🇳' },
  { language: 'Indonesian', greeting: 'Halo', flag: '🇮🇩' },
  { language: 'Malay', greeting: 'Hai', flag: '🇲🇾' },
  { language: 'Filipino', greeting: 'Kamusta', flag: '🇵🇭' },
  { language: 'Swahili', greeting: 'Habari', flag: '🇹🇿' },
  { language: 'Afrikaans', greeting: 'Hallo', flag: '🇿🇦' }
];

function LandingPage() {
  const navigate = useNavigate();
  const [currentGreetingIndex, setCurrentGreetingIndex] = useState(0);
  const [showWelcome, setShowWelcome] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentGreetingIndex((prevIndex) =>
        (prevIndex + 1) % greetings.length
      );
    }, 2000); // Change greeting every 2 seconds

    // Show welcome message after 5 seconds
    const welcomeTimer = setTimeout(() => {
      setShowWelcome(true);
    }, 5000);

    return () => {
      clearInterval(interval);
      clearTimeout(welcomeTimer);
    };
  }, []);

  const currentGreeting = greetings[currentGreetingIndex];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.5
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 50, scale: 0.8 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.8,
        ease: [0.25, 0.46, 0.45, 0.94]
      }
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Enhanced Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-cinema-black via-cinema-deep-purple to-cinema-vibrant-blue">
        <div className="absolute top-0 -left-4 w-72 h-72 bg-gradient-to-r from-cinema-purple-bright to-cinema-blue-bright rounded-full mix-blend-screen filter blur-xl opacity-40 animate-blob-float"></div>
        <div className="absolute top-0 -right-4 w-72 h-72 bg-gradient-to-r from-cinema-blue-soft to-cinema-purple-soft rounded-full mix-blend-screen filter blur-xl opacity-40 animate-blob-float animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-gradient-to-r from-cinema-purple-vibrant to-cinema-gold rounded-full mix-blend-screen filter blur-xl opacity-40 animate-blob-float animation-delay-4000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-radial from-cinema-purple/20 via-transparent to-transparent rounded-full mix-blend-overlay filter blur-2xl opacity-30 animate-blob-pulse"></div>

        {/* Vaporization Effects */}
        <div className="vapor-particle" style={{ top: '25%', left: '15%', width: '50px', height: '50px', animationDelay: '1s' }}></div>
        <div className="vapor-particle" style={{ top: '65%', left: '75%', width: '35px', height: '35px', animationDelay: '3s' }}></div>
        <div className="vapor-particle" style={{ top: '45%', left: '55%', width: '40px', height: '40px', animationDelay: '5s' }}></div>

        <div className="mist-cloud" style={{ top: '20%', left: '25%', width: '100px', height: '70px', animationDelay: '2s' }}></div>
        <div className="mist-cloud" style={{ top: '75%', left: '65%', width: '85px', height: '55px', animationDelay: '4s' }}></div>

        <div className="vapor-stream" style={{ top: '100%', left: '20%', animationDelay: '0.5s' }}></div>
        <div className="vapor-stream" style={{ top: '100%', left: '50%', animationDelay: '2s' }}></div>
        <div className="vapor-stream" style={{ top: '100%', left: '80%', animationDelay: '3.5s' }}></div>

        {/* Bubble Stream Effects */}
        <div className="bubble-stream" style={{ bottom: '0%', left: '12%', width: '10px', height: '10px', animationDelay: '0.5s' }}></div>
        <div className="bubble-stream" style={{ bottom: '0%', left: '35%', width: '7px', height: '7px', animationDelay: '1.5s' }}></div>
        <div className="bubble-stream" style={{ bottom: '0%', left: '60%', width: '12px', height: '12px', animationDelay: '2.5s' }}></div>
        <div className="bubble-stream" style={{ bottom: '0%', left: '85%', width: '8px', height: '8px', animationDelay: '1s' }}></div>

        <div className="bubble-float" style={{ bottom: '15%', left: '20%', width: '14px', height: '14px', animationDelay: '1s' }}></div>
        <div className="bubble-float" style={{ bottom: '22%', left: '45%', width: '11px', height: '11px', animationDelay: '2s' }}></div>
        <div className="bubble-float" style={{ bottom: '18%', left: '75%', width: '13px', height: '13px', animationDelay: '0.5s' }}></div>

        <div className="bubble-sparkle" style={{ bottom: '0%', left: '28%', width: '16px', height: '16px', animationDelay: '3.5s' }}></div>
        <div className="bubble-sparkle" style={{ bottom: '0%', left: '72%', width: '14px', height: '14px', animationDelay: '4.5s' }}></div>
      </div>

      {/* Header */}
      <header className="relative z-20 p-6 flex justify-between items-center">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center space-x-3"
        >
          <img
            src="/logo.jpg"
            alt="ChillTogether Logo"
            className="w-10 h-10 rounded-xl shadow-neon"
          />
          <h1 className="text-3xl font-display font-bold italic text-gray-900 dark:text-cinema-silver glow-pulse">
            ChillTogether
          </h1>
        </motion.div>

        <div className="flex items-center space-x-4">
          <ThemeToggle />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/home')}
            className="text-cinema-silver hover:text-cinema-gold"
          >
            <MenuIcon />
            <span className="ml-2 hidden sm:inline">Explore</span>
          </Button>
        </div>
      </header>

      <div className="relative z-10 flex items-center justify-center min-h-screen p-6">
        <motion.div
          className="text-center max-w-4xl w-full"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Logo */}
          <motion.div
            className="mb-12"
            variants={itemVariants}
          >
            <img
              src="/logo.jpg"
              alt="ChillTogether Logo"
              className="w-20 h-20 mx-auto mb-6 rounded-2xl shadow-neon object-contain"
            />
            <motion.h1
              className="text-6xl md:text-8xl font-display font-bold italic text-cinema-silver mb-4 glow-pulse"
              variants={itemVariants}
            >
              ChillTogether
            </motion.h1>
          </motion.div>

          {/* Animated Greeting */}
          <motion.div
            className="mb-12"
            variants={itemVariants}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={currentGreetingIndex}
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.9 }}
                transition={{ duration: 0.5 }}
                className="text-center"
              >
                <div className="text-8xl md:text-9xl mb-4">
                  {currentGreeting.flag}
                </div>
                <h2 className="text-4xl md:text-6xl font-bold text-cinema-gold mb-2">
                  {currentGreeting.greeting}
                </h2>
                <p className="text-xl md:text-2xl text-cinema-silver/80">
                  {currentGreeting.language}
                </p>
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* Welcome Message */}
          <AnimatePresence>
            {showWelcome && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.8 }}
                className="mb-12"
              >
                <Card variant="immersive" size="lg" glow className="max-w-3xl mx-auto relative overflow-hidden">
                  {/* Decorative background elements */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-cinema-purple/10 rounded-full blur-xl"></div>
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-cinema-blue/10 rounded-full blur-lg"></div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.6 }}
                    className="relative z-10"
                  >
                    <motion.div
                      className="w-16 h-16 bg-gradient-to-br from-cinema-purple-bright to-cinema-blue-bright rounded-2xl flex items-center justify-center mx-auto shadow-cinema-purple mb-6"
                      whileHover={{ rotate: [0, -10, 10, 0] }}
                      transition={{ duration: 0.5 }}
                    >
                      <span className="text-2xl">🎉</span>
                    </motion.div>

                    <h3 className="text-2xl md:text-3xl font-display font-bold text-cinema-silver mb-4">
                      Welcome to <span className="italic text-cinema-gold glow-pulse">ChillTogether</span>!
                    </h3>
                    <p className="text-lg md:text-xl text-cinema-silver/80 mb-8 leading-relaxed">
                      Connect with friends and family through seamless video calls, screen sharing, and real-time chat.
                      Experience the future of virtual hangouts from around the world.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                      <Button
                        variant="glow"
                        size="lg"
                        onClick={() => navigate('/home')}
                        className="shadow-neon"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        🚀 Get Started
                      </Button>
                      <Button
                        variant="secondary"
                        size="lg"
                        onClick={() => navigate('/auth')}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        🔐 Sign In
                      </Button>
                    </div>

                    <motion.div
                      className="mt-6 pt-6 border-t border-cinema-silver/10"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 1, duration: 0.5 }}
                    >
                      <div className="flex items-center justify-center space-x-6 text-sm text-cinema-silver/60">
                        <span className="flex items-center space-x-1">
                          <span>🌍</span>
                          <span>Global</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <span>⚡</span>
                          <span>Fast</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <span>🛡️</span>
                          <span>Secure</span>
                        </span>
                      </div>
                    </motion.div>
                  </motion.div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Enhanced Language Counter */}
          <motion.div
            className="text-center space-y-4"
            variants={itemVariants}
          >
            <motion.div
              className="inline-flex items-center space-x-2 px-4 py-2 bg-cinema-silver/5 backdrop-blur-sm rounded-full border border-cinema-silver/10"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.3 }}
            >
              <span className="text-2xl">🌍</span>
              <span className="text-cinema-silver/80 text-sm font-medium">
                Greeting in {greetings.length} languages
              </span>
            </motion.div>

            <motion.div
              className="flex items-center justify-center space-x-6 text-xs text-cinema-silver/50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2, duration: 0.5 }}
            >
              <span>✨ Universal</span>
              <span>•</span>
              <span>🎯 Inclusive</span>
              <span>•</span>
              <span>🌟 Welcoming</span>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}

export default LandingPage;