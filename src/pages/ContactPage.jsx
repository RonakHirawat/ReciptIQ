import { motion } from "framer-motion";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { useState } from "react";
import { cn } from "../utils/cn";

export function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 3000);
    }, 1500);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8 page-enter pb-12 w-full">
      
      <div className="text-center mb-6 sm:mb-10">
        <h1 className="text-2xl sm:text-3xl font-syne font-bold text-text-primary mb-2 sm:mb-3">Get in Touch</h1>
        <p className="text-xs sm:text-sm text-text-muted">Have a question about ReceiptIQ? We'd love to hear from you.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        
        {/* Contact Information */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-6"
        >
          <div className="glass-card p-5 sm:p-8 h-full space-y-6 sm:space-y-8">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-text-primary mb-4 sm:mb-6">Contact Information</h2>
              <p className="text-text-muted text-xs sm:text-sm mb-6 sm:mb-8 leading-relaxed">
                Fill out the form and our team will get back to you within 24 hours. We're here to help you optimize your financial intelligence.
              </p>
            </div>

            <div className="space-y-4 sm:space-y-6">
              <div className="flex items-center gap-3 sm:gap-4 group">
                <div className="p-2.5 sm:p-3 bg-secondary rounded-xl group-hover:bg-info/20 transition-colors border border-border group-hover:border-info/50 shrink-0">
                  <Mail className="w-4 h-4 sm:w-5 sm:h-5 text-info" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] sm:text-xs text-text-muted">Email Us</p>
                  <p className="font-medium text-xs sm:text-sm text-text-primary truncate">ronak@receiptiq.ai</p>
                </div>
              </div>

              <div className="flex items-center gap-3 sm:gap-4 group">
                <div className="p-2.5 sm:p-3 bg-secondary rounded-xl group-hover:bg-accent/20 transition-colors border border-border group-hover:border-accent/50 shrink-0">
                  <Phone className="w-4 h-4 sm:w-5 sm:h-5 text-accent" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] sm:text-xs text-text-muted">Call Us</p>
                  <p className="font-medium text-xs sm:text-sm text-text-primary truncate">+91 9573790070</p>
                </div>
              </div>

              <div className="flex items-center gap-3 sm:gap-4 group">
                <div className="p-2.5 sm:p-3 bg-secondary rounded-xl group-hover:bg-danger/20 transition-colors border border-border group-hover:border-danger/50 shrink-0">
                  <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-danger" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] sm:text-xs text-text-muted">Visit Us</p>
                  <p className="font-medium text-xs sm:text-sm text-text-primary leading-snug">Abode_Valley, Puppalaguda, Hyderabad.</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Contact Form */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <form onSubmit={handleSubmit} className="glass-card p-5 sm:p-8 space-y-4 sm:space-y-6">
            <div className="space-y-4">
              <div>
                <label htmlFor="contact-name" className="block text-[10px] sm:text-xs text-text-muted mb-1.5 sm:mb-2 uppercase tracking-wider font-bold">Your Name</label>
                <input 
                  id="contact-name"
                  name="name"
                  type="text" 
                  required
                  className="w-full bg-surface border border-border rounded-xl px-3.5 sm:px-4 py-2.5 sm:py-3 text-base sm:text-sm text-text-primary focus:outline-none focus:border-info/50 transition-colors placeholder:text-text-muted/50 min-h-[44px]"
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-[10px] sm:text-xs text-text-muted mb-1.5 sm:mb-2 uppercase tracking-wider font-bold">Email Address</label>
                <input 
                  id="contact-email"
                  name="email"
                  type="email" 
                  required
                  className="w-full bg-surface border border-border rounded-xl px-3.5 sm:px-4 py-2.5 sm:py-3 text-base sm:text-sm text-text-primary focus:outline-none focus:border-info/50 transition-colors placeholder:text-text-muted/50 min-h-[44px]"
                  placeholder="john@example.com"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-[10px] sm:text-xs text-text-muted mb-1.5 sm:mb-2 uppercase tracking-wider font-bold">Message</label>
                <textarea 
                  id="contact-message"
                  name="message"
                  required
                  rows={4}
                  className="w-full bg-surface border border-border rounded-xl px-3.5 sm:px-4 py-2.5 sm:py-3 text-base sm:text-sm text-text-primary focus:outline-none focus:border-info/50 transition-colors placeholder:text-text-muted/50 resize-none"
                  placeholder="How can we help you?"
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={isSubmitting || submitted}
              className={cn(
                "w-full py-3 sm:py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all min-h-[48px] text-xs sm:text-sm",
                submitted ? "bg-accent text-[#000]" : "bg-info text-[#000] hover:bg-info/90 shadow-[0_0_15px_rgba(110,181,255,0.3)]",
                isSubmitting && "opacity-80 cursor-not-allowed"
              )}
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-[#000]/20 border-t-[#000] rounded-full animate-spin" />
                  Sending...
                </span>
              ) : submitted ? (
                "Message Sent! ✓"
              ) : (
                <>
                  Send Message <Send className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
