import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import apiService from '../services/apiService';
import { toast } from 'react-hot-toast';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';

// Back Icon Component
const BackIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
  </svg>
);

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.3,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

function AuthPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('input');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestOtp = async () => {
    if (!email && !phone) {
      setError('Please enter email or phone.');
      return;
    }

    setError('');
    setLoading(true);
    
    try {
      await apiService.requestOtp(email, phone);
      setStep('otp');
      toast.success('OTP sent successfully!');
    } catch (err) {
      setError(err.message);
      toast.error('Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp) {
      setError('Please enter the OTP.');
      return;
    }

    setError('');
    setLoading(true);
    
    try {
      const result = await apiService.verifyOtp(email, phone, otp);
      
      if (result.access_token) {
        localStorage.setItem('supabase.auth.token', result.access_token);
        toast.success('Successfully logged in!');
        navigate('/home');
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (err) {
      setError(err.message);
      toast.error('Invalid OTP');
    } finally {
      setLoading(false);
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
        <div className="vapor-particle" style={{ top: '30%', left: '12%', width: '45px', height: '45px', animationDelay: '0.5s' }}></div>
        <div className="vapor-particle" style={{ top: '70%', left: '85%', width: '38px', height: '38px', animationDelay: '2.5s' }}></div>
        <div className="vapor-particle" style={{ top: '50%', left: '70%', width: '42px', height: '42px', animationDelay: '4.5s' }}></div>

        <div className="mist-cloud" style={{ top: '25%', left: '30%', width: '95px', height: '65px', animationDelay: '1.5s' }}></div>
        <div className="mist-cloud" style={{ top: '80%', left: '60%', width: '80px', height: '50px', animationDelay: '3.5s' }}></div>

        <div className="vapor-stream" style={{ top: '100%', left: '25%', animationDelay: '1s' }}></div>
        <div className="vapor-stream" style={{ top: '100%', left: '55%', animationDelay: '2.5s' }}></div>
        <div className="vapor-stream" style={{ top: '100%', left: '90%', animationDelay: '4s' }}></div>

        {/* Bubble Stream Effects */}
        <div className="bubble-stream" style={{ bottom: '0%', left: '15%', width: '9px', height: '9px', animationDelay: '0.8s' }}></div>
        <div className="bubble-stream" style={{ bottom: '0%', left: '40%', width: '11px', height: '11px', animationDelay: '1.8s' }}></div>
        <div className="bubble-stream" style={{ bottom: '0%', left: '65%', width: '7px', height: '7px', animationDelay: '2.8s' }}></div>
        <div className="bubble-stream" style={{ bottom: '0%', left: '85%', width: '13px', height: '13px', animationDelay: '1.2s' }}></div>

        <div className="bubble-float" style={{ bottom: '12%', left: '22%', width: '15px', height: '15px', animationDelay: '1.2s' }}></div>
        <div className="bubble-float" style={{ bottom: '18%', left: '50%', width: '10px', height: '10px', animationDelay: '2.2s' }}></div>
        <div className="bubble-float" style={{ bottom: '14%', left: '78%', width: '12px', height: '12px', animationDelay: '0.8s' }}></div>

        <div className="bubble-sparkle" style={{ bottom: '0%', left: '35%', width: '17px', height: '17px', animationDelay: '3.2s' }}></div>
        <div className="bubble-sparkle" style={{ bottom: '0%', left: '70%', width: '13px', height: '13px', animationDelay: '4.2s' }}></div>
      </div>

      {/* Header */}
      <header className="relative z-10 p-6 flex justify-between items-center">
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

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/')}
            className="text-cinema-silver hover:text-cinema-gold"
          >
            <BackIcon />
            <span className="ml-2">Back</span>
          </Button>
        </motion.div>
      </header>

      <div className="flex items-center justify-center min-h-[calc(100vh-120px)] p-6 relative z-10">

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="w-full max-w-md relative z-10"
        >
        <Card variant="immersive" size="lg" glow className="space-y-8 relative overflow-hidden">
          {/* Decorative background elements */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-cinema-purple/10 rounded-full blur-xl"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-cinema-blue/10 rounded-full blur-lg"></div>

          <motion.div
            className="text-center space-y-4 relative z-10"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.div
              className="w-16 h-16 bg-gradient-to-br from-cinema-purple-bright to-cinema-blue-bright rounded-2xl flex items-center justify-center mx-auto shadow-cinema-purple mb-4"
              whileHover={{ rotate: [0, -10, 10, 0] }}
              transition={{ duration: 0.5 }}
            >
              <span className="text-2xl">🎉</span>
            </motion.div>

            <motion.h1
              className="text-3xl font-display font-bold italic text-cinema-silver"
              variants={itemVariants}
            >
              Welcome Back
            </motion.h1>
            <motion.p
              className="text-cinema-silver/80 text-lg"
              variants={itemVariants}
            >
              {step === 'input' ? 'Sign in to your account' : 'Enter the verification code sent to your device'}
            </motion.p>
          </motion.div>

          <AnimatePresence mode="wait">
            {step === 'input' && (
              <motion.div
                key="input"
                className="space-y-4"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0, x: -20, transition: { duration: 0.3 } }}
              >
                <motion.div variants={itemVariants}>
                  <Input
                    label="Email Address"
                    type="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full text-center"
                    name="email"
                  />
                </motion.div>
                <motion.div variants={itemVariants}>
                  <Input
                    label="Phone Number (Optional)"
                    type="tel"
                    placeholder="Phone number (optional)"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    className="w-full text-center"
                    name="phone"
                  />
                </motion.div>
                <motion.div variants={itemVariants}>
                  <Button
                    variant="glow"
                    fullWidth
                    onClick={handleRequestOtp}
                    disabled={loading}
                    className="shadow-neon"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    {loading ? 'Sending...' : 'Send Verification Code'}
                  </Button>
                </motion.div>
              </motion.div>
            )}

            {step === 'otp' && (
              <motion.div
                key="otp"
                className="space-y-4"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0, x: 20, transition: { duration: 0.3 } }}
              >
                <motion.div variants={itemVariants}>
                  <Input
                    label="Verification Code"
                    type="text"
                    placeholder="Enter 6-digit verification code"
                    value={otp}
                    onChange={e => setOtp(e.target.value)}
                    className="w-full text-center text-lg tracking-widest font-mono"
                    maxLength={6}
                    name="otp"
                  />
                </motion.div>
                <motion.div variants={itemVariants} className="space-y-3">
                  <Button
                    variant="glow"
                    fullWidth
                    onClick={handleVerifyOtp}
                    disabled={loading || otp.length !== 6}
                    className="shadow-neon"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    {loading ? 'Verifying...' : 'Verify & Sign In'}
                  </Button>
                  <Button
                    variant="ghost"
                    fullWidth
                    onClick={() => setStep('input')}
                    disabled={loading}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    ← Change Contact Info
                  </Button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {error && (
              <motion.div
                className="p-4 bg-red-500/20 border border-red-500/30 rounded-xl text-red-400 text-sm text-center backdrop-blur-sm"
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center justify-center space-x-2">
                  <span>⚠️</span>
                  <span>{error}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div
            className="text-center space-y-3 pt-4 border-t border-cinema-silver/10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 0.5 }}
          >
            <div className="text-xs text-cinema-silver/60">
              By continuing, you agree to our{' '}
              <a href="#" className="text-cinema-gold hover:text-cinema-gold/80 underline">
                Terms of Service
              </a>{' '}
              and{' '}
              <a href="#" className="text-cinema-gold hover:text-cinema-gold/80 underline">
                Privacy Policy
              </a>
            </div>
            <div className="flex items-center justify-center space-x-4 text-xs text-cinema-silver/40">
              <span>🔒 Secure</span>
              <span>•</span>
              <span>⚡ Fast</span>
              <span>•</span>
              <span>🛡️ Private</span>
            </div>
          </motion.div>
        </Card>
        </motion.div>
      </div>
    </div>
  );
}

export default AuthPage;
