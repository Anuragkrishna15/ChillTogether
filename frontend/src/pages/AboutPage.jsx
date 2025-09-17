import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

function AboutPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-cinema-black via-cinema-deep-purple to-cinema-vibrant-blue">
        <div className="absolute top-0 -left-4 w-72 h-72 bg-gradient-to-r from-cinema-purple-bright to-cinema-blue-bright rounded-full mix-blend-screen filter blur-xl opacity-40 animate-blob-float"></div>
      </div>

      <header className="fixed top-0 left-0 right-0 z-50 p-4 sm:p-6 flex justify-between items-center bg-gradient-to-r from-cinema-black/20 via-cinema-deep-purple/15 to-cinema-vibrant-blue/20 backdrop-blur-xl border-b border-cinema-silver/10 shadow-lg">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center space-x-3">
          <img src="/logo.jpg" alt="ChillTogether Logo" className="w-10 h-10 rounded-xl shadow-neon cursor-pointer" onClick={() => navigate('/')} />
          <h1 className="text-3xl font-display font-bold italic text-cinema-silver glow-pulse cursor-pointer" onClick={() => navigate('/')}>ChillTogether</h1>
        </motion.div>
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/')}>Home</Button>
          <Button variant="ghost" size="sm" onClick={() => navigate('/contact')}>Contact</Button>
          <Button variant="ghost" size="sm" onClick={() => navigate('/feedback')}>Feedback</Button>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 pb-16 pt-20 sm:pt-24">
        <motion.div className="text-center max-w-4xl w-full" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
          <motion.h1 className="text-5xl md:text-7xl font-display font-bold text-cinema-silver mb-6" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
            About <span className="italic text-cinema-gold glow-pulse">ChillTogether</span>
          </motion.h1>
          <motion.p className="text-xl text-cinema-silver/80 mb-8 max-w-3xl mx-auto" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            We&#39;re revolutionizing virtual hangouts by creating immersive, high-quality experiences that bring people closer together.
          </motion.p>
          <Card variant="immersive" size="lg" className="max-w-2xl mx-auto p-8">
            <h3 className="text-2xl font-display font-bold text-cinema-silver mb-4">Our Story</h3>
            <p className="text-lg text-cinema-silver/80 mb-6 leading-relaxed">
              Founded in 2024, ChillTogether was born from a simple idea: virtual hangouts should feel as natural and enjoyable as
              meeting up with friends in person. We spent countless hours perfecting every detail to create the ultimate virtual hangout experience.
            </p>
            <Button variant="glow" size="lg" onClick={() => navigate('/auth')} className="shadow-neon">Join Our Community</Button>
          </Card>
        </motion.div>
      </main>

      <footer className="relative z-10 bg-gradient-to-br from-cinema-black via-cinema-slate/95 to-cinema-gunmetal/90 backdrop-blur-xl border-t border-cinema-silver/10 py-16">
        <div className="relative z-10 max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="md:col-span-2">
              <motion.div className="flex items-center space-x-4 mb-6" whileHover={{ scale: 1.02 }}>
                <img src="/logo.jpg" alt="ChillTogether Logo" className="w-12 h-12 rounded-2xl shadow-cinema-purple" />
                <div>
                  <h3 className="text-3xl font-display font-bold italic text-cinema-silver glow-pulse">ChillTogether</h3>
                  <p className="text-cinema-silver/60 text-sm">Virtual Hangouts Redefined</p>
                </div>
              </motion.div>
              <p className="text-cinema-silver/80 mb-6 text-lg leading-relaxed">
                Connect with friends and family through seamless video calls, screen sharing, and real-time chat.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-cinema-silver mb-6 text-lg">Quick Links</h4>
              <ul className="space-y-3">
                <li><button onClick={() => navigate('/')} className="text-cinema-silver/70 hover:text-cinema-gold transition-colors duration-300">Home</button></li>
                <li><button onClick={() => navigate('/contact')} className="text-cinema-silver/70 hover:text-cinema-gold transition-colors duration-300">Contact Us</button></li>
                <li><button onClick={() => navigate('/feedback')} className="text-cinema-silver/70 hover:text-cinema-gold transition-colors duration-300">Feedback</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-cinema-silver mb-6 text-lg">Support</h4>
              <ul className="space-y-3">
                <li><a href="#" className="text-cinema-silver/70 hover:text-cinema-gold transition-colors duration-300">Help Center</a></li>
                <li><a href="#" className="text-cinema-silver/70 hover:text-cinema-gold transition-colors duration-300">Privacy Policy</a></li>
                <li><a href="#" className="text-cinema-silver/70 hover:text-cinema-gold transition-colors duration-300">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          <motion.div className="border-t border-cinema-silver/10 pt-8 text-center">
            <div className="flex flex-col md:flex-row items-center justify-between">
              <p className="text-cinema-silver/60 mb-4 md:mb-0">© 2024 <span className="italic">ChillTogether</span>. Made with ❤️ by 6 Inch Boyz</p>
              <div className="flex items-center space-x-6 text-sm text-cinema-silver/50">
                <span>🌍 Global Community</span>
                <span>⭐ 4.9/5 Rating</span>
                <span>🚀 Always Improving</span>
              </div>
            </div>
          </motion.div>
        </div>
      </footer>
    </div>
  );
}

export default AboutPage;