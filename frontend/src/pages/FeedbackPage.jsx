import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';

const StarIcon = ({ filled }) => (
  <svg className={`w-6 h-6 ${filled ? 'text-cinema-gold' : 'text-cinema-silver/30'}`} fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
  </svg>
);

const ThumbsUpIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
  </svg>
);

const MessageIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-3.582 8-8 8a9.863 9.863 0 01-4.255-.949L5 20l1.395-3.72C5.512 15.042 5 13.574 5 12c0-4.418 3.582-8 8-8s8 3.582 8 8z" />
  </svg>
);

function FeedbackPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    rating: 0,
    category: '',
    feedback: '',
    improvement: ''
  });
  const [loading, setLoading] = useState(false);
  const [hoveredRating, setHoveredRating] = useState(0);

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

  const handleRatingClick = (rating) => {
    setFormData({
      ...formData,
      rating
    });
  };

  const categories = [
    { value: 'features', label: 'New Features', icon: ThumbsUpIcon },
    { value: 'bugs', label: 'Bug Reports', icon: MessageIcon },
    { value: 'ui', label: 'User Interface', icon: ThumbsUpIcon },
    { value: 'performance', label: 'Performance', icon: MessageIcon },
    { value: 'other', label: 'Other', icon: ThumbsUpIcon }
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
          <Button variant="ghost" size="sm" onClick={() => navigate('/contact')}>Contact</Button>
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
            Share Your <span className="italic text-cinema-gold glow-pulse">Feedback</span>
          </motion.h1>

          <motion.p
            className="text-lg sm:text-xl md:text-2xl text-gray-700 dark:text-cinema-silver/80 mb-6 md:mb-8 max-w-3xl mx-auto leading-relaxed px-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
          >
            Your feedback helps us improve ChillTogether and create the best virtual hangout experience possible.
            We value your input and read every submission.
          </motion.p>
        </motion.div>

        {/* Feedback Form */}
        <motion.div
          className="w-full max-w-4xl mx-auto"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <Card variant="immersive" size="lg" className="p-6 md:p-8">
            <form onSubmit={handleSubmit} className="space-y-6 md:space-y-8">
              {/* Personal Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Name (Optional)"
                  name="name"
                  placeholder="Your name"
                  value={formData.name}
                  onChange={handleChange}
                />
                <Input
                  label="Email (Optional)"
                  name="email"
                  type="email"
                  placeholder="your.email@example.com"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              {/* Rating */}
              <div>
                <label className="block text-sm font-medium text-cinema-silver mb-4">
                  How would you rate your experience? (Optional)
                </label>
                <div className="flex items-center space-x-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <motion.button
                      key={star}
                      type="button"
                      className="focus:outline-none"
                      onClick={() => handleRatingClick(star)}
                      onMouseEnter={() => setHoveredRating(star)}
                      onMouseLeave={() => setHoveredRating(0)}
                      whileHover={{ scale: 1.2 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <StarIcon filled={star <= (hoveredRating || formData.rating)} />
                    </motion.button>
                  ))}
                  <span className="ml-4 text-cinema-silver/60 text-sm">
                    {formData.rating > 0 && `${formData.rating} star${formData.rating > 1 ? 's' : ''}`}
                  </span>
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-cinema-silver mb-4">
                  What type of feedback is this?
                </label>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  {categories.map((category) => (
                    <motion.button
                      key={category.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, category: category.value })}
                      className={`p-3 rounded-xl border-2 transition-all duration-300 text-center ${
                        formData.category === category.value
                          ? 'border-cinema-gold bg-cinema-gold/10 text-cinema-gold'
                          : 'border-cinema-silver/20 bg-cinema-black/30 text-cinema-silver/70 hover:border-cinema-gold/50'
                      }`}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <category.icon className="w-5 h-5 mx-auto mb-2" />
                      <span className="text-xs font-medium">{category.label}</span>
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Feedback */}
              <div>
                <label className="block text-sm font-medium text-cinema-silver mb-2">
                  Your Feedback *
                </label>
                <textarea
                  name="feedback"
                  rows={6}
                  className="w-full px-4 py-3 bg-cinema-black/50 border border-cinema-silver/20 rounded-xl text-cinema-silver placeholder-cinema-silver/50 focus:outline-none focus:ring-2 focus:ring-cinema-gold focus:border-transparent transition-all duration-300 resize-none"
                  placeholder="Tell us what you think about ChillTogether. What do you love? What could be improved? Any bugs you've encountered?"
                  value={formData.feedback}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Improvement Suggestions */}
              <div>
                <label className="block text-sm font-medium text-cinema-silver mb-2">
                  Suggestions for Improvement (Optional)
                </label>
                <textarea
                  name="improvement"
                  rows={4}
                  className="w-full px-4 py-3 bg-cinema-black/50 border border-cinema-silver/20 rounded-xl text-cinema-silver placeholder-cinema-silver/50 focus:outline-none focus:ring-2 focus:ring-cinema-gold focus:border-transparent transition-all duration-300 resize-none"
                  placeholder="Any specific features or improvements you'd like to see?"
                  value={formData.improvement}
                  onChange={handleChange}
                />
              </div>

              {/* Submit Button */}
              <motion.div
                className="text-center pt-4"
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
                  {loading ? 'Submitting...' : 'Submit Feedback'}
                </Button>
              </motion.div>
            </form>
          </Card>
        </motion.div>

        {/* Thank You Message */}
        <motion.div
          className="text-center mt-8 md:mt-12"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
        >
          <Card variant="glass" className="max-w-2xl mx-auto p-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.9 }}
            >
              <h3 className="text-lg md:text-xl font-display font-bold text-cinema-silver mb-3">
                Thank You for Your Feedback! 🎉
              </h3>
              <p className="text-cinema-silver/80 text-sm md:text-base">
                Your input helps us make ChillTogether better for everyone. We review all feedback and use it to guide our development decisions.
              </p>
            </motion.div>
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
                    onClick={() => navigate('/contact')}
                    className="text-cinema-silver/70 hover:text-cinema-gold transition-colors duration-300 text-sm md:text-base"
                  >
                    Contact Us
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

export default FeedbackPage;