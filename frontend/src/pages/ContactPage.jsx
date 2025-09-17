import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';

const MailIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
);

const PhoneIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
  </svg>
);

const MapPinIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

function ContactPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Simulate form submission
    setTimeout(() => {
      setLoading(false);
      // You can add actual form submission logic here
    }, 2000);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const contactInfo = [
    {
      icon: MailIcon,
      title: "Email Us",
      content: "hello@chilltogether.com",
      description: "Send us an email anytime"
    },
    {
      icon: PhoneIcon,
      title: "Call Us",
      content: "+91 9966169755",
      description: "Mon-Fri from 8am to 5pm"
    },
    {
      icon: MapPinIcon,
      title: "Visit Us",
      content: "Chitkara University",
      description: "Come say hello at our office"
    }
  ];

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-cinema-black via-cinema-deep-purple to-cinema-vibrant-blue">
        <div className="absolute top-0 -left-4 w-72 h-72 bg-gradient-to-r from-cinema-purple-bright to-cinema-blue-bright rounded-full mix-blend-screen filter blur-xl opacity-40 animate-blob-float"></div>
        <div className="absolute top-0 -right-4 w-72 h-72 bg-gradient-to-r from-cinema-blue-soft to-cinema-purple-soft rounded-full mix-blend-screen filter blur-xl opacity-40 animate-blob-float animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-gradient-to-r from-cinema-purple-vibrant to-cinema-gold rounded-full mix-blend-screen filter blur-xl opacity-40 animate-blob-float animation-delay-4000"></div>
      </div>

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 p-4 sm:p-6 flex justify-between items-center bg-gradient-to-r from-cinema-black/20 via-cinema-deep-purple/15 to-cinema-vibrant-blue/20 backdrop-blur-xl border-b border-cinema-silver/10 shadow-lg">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center space-x-2 sm:space-x-3"
        >
          <img
            src="/logo.jpg"
            alt="ChillTogether Logo"
            className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl shadow-neon cursor-pointer"
            onClick={() => navigate('/')}
          />
          <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold italic text-gray-900 dark:text-cinema-silver glow-pulse cursor-pointer"
              onClick={() => navigate('/')}>
            ChillTogether
          </h1>
        </motion.div>

        <div className="flex items-center space-x-3 md:space-x-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/')}>Home</Button>
          <Button variant="ghost" size="sm" onClick={() => navigate('/about')}>About</Button>
          <Button variant="ghost" size="sm" onClick={() => navigate('/feedback')}>Feedback</Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex flex-col items-center px-4 sm:px-6 pb-12 sm:pb-16 pt-20 sm:pt-24">
        {/* Hero Section */}
        <motion.div
          className="text-center max-w-4xl w-full mb-12 md:mb-16"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <motion.h1
            className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-display font-bold text-gray-900 dark:text-cinema-silver mb-4 md:mb-6 leading-tight"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            Get in <span className="italic text-cinema-gold glow-pulse">Touch</span>
          </motion.h1>

          <motion.p
            className="text-lg sm:text-xl md:text-2xl text-gray-700 dark:text-cinema-silver/80 mb-6 md:mb-8 max-w-3xl mx-auto leading-relaxed px-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
          >
            Have questions, feedback, or just want to say hello? We&#39;d love to hear from you.
            Reach out and let&#39;s start a conversation.
          </motion.p>
        </motion.div>

        {/* Contact Info Cards */}
        <motion.div
          className="w-full max-w-6xl mx-auto mb-12 md:mb-16"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {contactInfo.map((info, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 * index }}
                whileHover={{ scale: 1.05 }}
              >
                <Card variant="feature" interactive className="text-center p-6 md:p-8 h-full">
                  <motion.div
                    className="w-12 h-12 md:w-16 md:h-16 bg-gradient-to-br from-cinema-purple-bright to-cinema-blue-bright rounded-2xl flex items-center justify-center mx-auto mb-4 md:mb-6"
                    whileHover={{ rotate: [0, -10, 10, 0] }}
                    transition={{ duration: 0.5 }}
                  >
                    <info.icon />
                  </motion.div>
                  <h3 className="text-lg md:text-xl font-semibold text-gray-900 dark:text-cinema-silver mb-2 md:mb-3">
                    {info.title}
                  </h3>
                  <p className="text-cinema-gold font-medium text-base md:text-lg mb-2">
                    {info.content}
                  </p>
                  <p className="text-sm md:text-base text-gray-700 dark:text-cinema-silver/80">
                    {info.description}
                  </p>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Contact Form */}
        <motion.div
          className="w-full max-w-4xl mx-auto"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <div className="text-center mb-8 md:mb-12">
            <motion.h2
              className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-display font-bold text-gray-900 dark:text-cinema-silver mb-4 md:mb-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.7 }}
            >
              Send us a <span className="text-cinema-gold">Message</span>
            </motion.h2>
            <motion.p
              className="text-base sm:text-lg md:text-xl text-gray-700 dark:text-cinema-silver/80 max-w-3xl mx-auto px-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
            >
              Fill out the form below and we&#39;ll get back to you as soon as possible.
            </motion.p>
          </div>

          <Card variant="immersive" size="lg" className="p-6 md:p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Name"
                  name="name"
                  placeholder="Your full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
                <Input
                  label="Email"
                  name="email"
                  type="email"
                  placeholder="your.email@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <Input
                label="Subject"
                name="subject"
                placeholder="What's this about?"
                value={formData.subject}
                onChange={handleChange}
                required
              />

              <div>
                <label htmlFor="contact-message" className="block text-sm font-medium text-cinema-silver mb-2">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={6}
                  className="w-full px-4 py-3 bg-cinema-black/50 border border-cinema-silver/20 rounded-xl text-cinema-silver placeholder-cinema-silver/50 focus:outline-none focus:ring-2 focus:ring-cinema-gold focus:border-transparent transition-all duration-300 resize-none"
                  placeholder="Tell us what's on your mind..."
                  value={formData.message}
                  onChange={handleChange}
                  required
                  aria-describedby="contact-message-help"
                />
                <p id="contact-message-help" className="sr-only">
                  Please provide details about your inquiry or feedback
                </p>
              </div>

              <motion.div
                className="text-center"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  type="submit"
                  variant="glow"
                  size="lg"
                  loading={loading}
                  className="shadow-neon"
                >
                  {loading ? 'Sending...' : 'Send Message'}
                </Button>
              </motion.div>
            </form>
          </Card>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 bg-gradient-to-br from-cinema-black via-cinema-slate/95 to-cinema-gunmetal/90 backdrop-blur-xl border-t border-cinema-silver/10 py-8 md:py-16 overflow-hidden">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12 mb-8 md:mb-12">
            <div className="md:col-span-2">
              <motion.div
                className="flex items-center space-x-3 md:space-x-4 mb-4 md:mb-6"
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.3 }}
              >
                <img
                  src="/logo.jpg"
                  alt="ChillTogether Logo"
                  className="w-10 h-10 md:w-12 md:h-12 rounded-2xl shadow-cinema-purple"
                />
                <div>
                  <h3 className="text-xl md:text-3xl font-display font-bold italic text-cinema-silver glow-pulse">ChillTogether</h3>
                  <p className="text-cinema-silver/60 text-xs md:text-sm">Virtual Hangouts Redefined</p>
                </div>
              </motion.div>
              <p className="text-cinema-silver/80 mb-4 md:mb-6 text-sm md:text-lg leading-relaxed">
                Connect with friends and family through seamless video calls, screen sharing, and real-time chat.
                Experience the future of virtual hangouts with crystal-clear quality and immersive interactions.
              </p>
            </div>

            <div>
              <h4 className="font-bold text-cinema-silver mb-4 md:mb-6 text-base md:text-lg">Quick Links</h4>
              <ul className="space-y-2 md:space-y-3">
                <li>
                  <button
                    onClick={() => navigate('/')}
                    className="text-cinema-silver/70 hover:text-cinema-gold transition-colors duration-300 text-sm md:text-base"
                  >
                    Home
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => navigate('/about')}
                    className="text-cinema-silver/70 hover:text-cinema-gold transition-colors duration-300 text-sm md:text-base"
                  >
                    About Us
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => navigate('/feedback')}
                    className="text-cinema-silver/70 hover:text-cinema-gold transition-colors duration-300 text-sm md:text-base"
                  >
                    Feedback
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-cinema-silver mb-4 md:mb-6 text-base md:text-lg">Support</h4>
              <ul className="space-y-2 md:space-y-3">
                <li>
                  <a
                    href="#"
                    className="text-cinema-silver/70 hover:text-cinema-gold transition-colors duration-300 text-sm md:text-base"
                  >
                    Help Center
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-cinema-silver/70 hover:text-cinema-gold transition-colors duration-300 text-sm md:text-base"
                  >
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-cinema-silver/70 hover:text-cinema-gold transition-colors duration-300 text-sm md:text-base"
                  >
                    Terms of Service
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <motion.div
            className="border-t border-cinema-silver/10 pt-6 md:pt-8 text-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <p className="text-cinema-silver/60 text-xs md:text-sm">
                © 2024 <span className="italic">ChillTogether</span>. Made with ❤️ by 6 Inch Boyz
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 md:gap-6 text-xs md:text-sm text-cinema-silver/50">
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

export default ContactPage;