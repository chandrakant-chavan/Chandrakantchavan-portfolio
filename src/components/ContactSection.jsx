import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getContactColorClass } from '../utils/colorUtils';
import { usePortfolio } from '../context/PortfolioContext';
import {
  Mail,
  Phone,
  MapPin,
  Check,
  Copy,
  Send,
  MessageSquare
} from 'lucide-react';
import {
  FaLinkedinIn,
  FaGithub,
  FaFacebookF,
  FaInstagram,
  FaWhatsapp
} from 'react-icons/fa';

export default function ContactSection() {
  const portfolio = usePortfolio();
  const personalInfo = portfolio?.personalInfo;
  const email = personalInfo?.email || "chandrakant150805@gmail.com";
  const phone = personalInfo?.phone || "+91 9373817433";
  const location = personalInfo?.location || "Vijayapura, Karnataka, India";

  const directContacts = [
    {
      id: "email",
      icon: Mail,
      label: "Email",
      value: email,
      href: `mailto:${email}`,
      copyable: true,
      color: "#f59e0b"
    },
    {
      id: "phone",
      icon: Phone,
      label: "Phone",
      value: phone.startsWith("+") ? phone : `+91 ${phone}`,
      href: `tel:${phone.replace(/\s+/g, '')}`,
      copyable: true,
      color: "#eab308"
    },
    {
      id: "location",
      icon: MapPin,
      label: "Location",
      value: location,
      href: "#",
      copyable: false,
      color: "#fbbf24"
    }
  ];

  const socialLinks = [
    {
      icon: FaLinkedinIn,
      label: "LinkedIn",
      href: personalInfo?.socials?.linkedin || "https://www.linkedin.com/in/chandrakant-chavan-5572563b3",
      hoverClass: "hover:text-[#0077b5] hover:border-[#0077b5]/50 hover:shadow-[0_4px_16px_rgba(0,119,181,0.25)]"
    },
    {
      icon: FaGithub,
      label: "GitHub",
      href: personalInfo?.socials?.github || "https://github.com/chandrakant-chavan",
      hoverClass: "hover:text-gray-900 hover:border-gray-900/50 hover:shadow-[0_4px_16px_rgba(0,0,0,0.2)]"
    },
    {
      icon: FaFacebookF,
      label: "Facebook",
      href: personalInfo?.socials?.facebook || "https://facebook.com/",
      hoverClass: "hover:text-[#1877f2] hover:border-[#1877f2]/50 hover:shadow-[0_4px_16px_rgba(24,119,242,0.25)]"
    },
    {
      icon: FaInstagram,
      label: "Instagram",
      href: personalInfo?.socials?.instagram || "https://www.instagram.com/c_4_crazyboy",
      hoverClass: "hover:text-[#e4405f] hover:border-[#e4405f]/50 hover:shadow-[0_4px_16px_rgba(228,64,95,0.25)]"
    },
    {
      icon: FaWhatsapp,
      label: "WhatsApp",
      href: personalInfo?.socials?.whatsapp || "https://wa.me/919373817433?text=Hi%20Chandrakant!%20I%20came%20across%20your%20portfolio%20and%20would%20like%20to%20connect%20regarding%20a%20project%20%2F%20opportunity.",
      hoverClass: "hover:text-[#25d366] hover:border-[#25d366]/50 hover:shadow-[0_4px_16px_rgba(37,211,102,0.25)]"
    }
  ];
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    const handleServiceSelect = (e) => {
      if (e.detail) {
        setFormData((prev) => ({
          ...prev,
          subject: `Inquiry: ${e.detail}`
        }));
        const msgElem = document.getElementById("message");
        if (msgElem) msgElem.focus();
      }
    };
    window.addEventListener("select-service", handleServiceSelect);
    return () => window.removeEventListener("select-service", handleServiceSelect);
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const res = await fetch(`https://formsubmit.co/ajax/${email}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          subject: `Portfolio Contact: ${formData.subject}`,
          message: `From: ${formData.name} (${formData.email})\n\nSubject: ${formData.subject}\n\nMessage:\n${formData.message}`,
          _template: "box",
          _captcha: "false"
        })
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && (data.success === "true" || data.success === true)) {
        setIsSubmitted(true);
        setFormData({ name: "", email: "", subject: "", message: "" });
        setTimeout(() => setIsSubmitted(false), 6000);
      } else {
        const errorText = data.message || "Failed to deliver message. Please activate your form or email directly.";
        setErrorMessage(errorText);
      }
    } catch {
      setErrorMessage(`Network error. Please email directly at ${email}.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="text-center mb-10 md:mb-14"
      >
        <div className="inline-flex items-center gap-2 bg-amber-50/90 dark:bg-amber-500/10 border border-amber-200/70 dark:border-amber-500/25 rounded-full px-5 py-2 mb-4 shadow-sm">
          <MessageSquare className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span className="text-xs sm:text-sm text-amber-800 dark:text-amber-300 font-semibold font-mono tracking-tight">
            Direct Channel
          </span>
        </div>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-display mb-4 bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-600 dark:from-amber-400 dark:via-amber-300 dark:to-yellow-400 bg-clip-text text-transparent tracking-tight">
          Let's Build Something Great
        </h2>
        <p className="font-sans text-sm sm:text-lg text-gray-600 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed">
          Open for full-time engineering roles, AI/ML initiatives, and select high-impact freelance projects.
        </p>
      </motion.div>

      {/* 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Left Side: Direct Contacts & Social Channels */}
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="bg-white dark:bg-[#111420] rounded-3xl p-6 md:p-8 border border-gray-100 dark:border-white/[0.08] shadow-[-4px_-4px_12px_rgba(255,255,255,1),4px_6px_18px_rgba(0,0,0,0.05)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.45)] transition-colors duration-300"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
              <h3 className="font-display text-xl font-bold text-gray-900 dark:text-white tracking-tight">
                Direct Contacts
              </h3>
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/25 text-emerald-700 dark:text-emerald-400 font-mono text-[10px] font-bold uppercase tracking-wider">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                Available · &lt;24h Reply
              </span>
            </div>
            <div className="space-y-3.5">
              {directContacts.map((contact, idx) => {
                const Icon = contact.icon;
                const isCopied = copiedId === contact.id;
                return (
                  <motion.div
                    key={contact.id}
                    initial={{ opacity: 0, x: -16 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.4, delay: idx * 0.08 }}
                    className="flex items-center justify-between p-3.5 sm:p-4 rounded-2xl bg-gray-50/70 dark:bg-white/[0.03] border border-gray-100/90 dark:border-white/[0.06] hover:border-amber-200/80 dark:hover:border-amber-500/35 hover:bg-amber-50/30 dark:hover:bg-amber-500/[0.06] transition-all duration-300 group"
                  >
                    <a href={contact.href} className="flex items-center gap-3.5 flex-1 min-w-0">
                      <div className={`p-3 rounded-xl bg-white dark:bg-[#171b2b] border border-gray-100 dark:border-white/10 shadow-sm group-hover:scale-110 transition-transform ${getContactColorClass(contact.color)}`}>
                        <Icon size={18} className="text-amber-600 dark:text-amber-400" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-gray-500 dark:text-zinc-400 font-semibold font-mono uppercase tracking-wider">
                          {contact.label}
                        </p>
                        <p className="text-gray-900 dark:text-zinc-100 font-medium font-sans text-xs sm:text-sm group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors truncate">
                          {contact.value}
                        </p>
                      </div>
                    </a>

                    {contact.copyable && (
                      <button
                        onClick={() => handleCopy(contact.id, contact.value)}
                        className={`ml-2 p-2 rounded-xl border transition-all duration-300 flex items-center gap-1.5 cursor-pointer text-xs font-semibold ${
                          isCopied
                            ? "bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                            : "bg-white dark:bg-[#171b2b] border-gray-200/80 dark:border-white/10 text-gray-500 dark:text-zinc-400 hover:text-amber-600 dark:hover:text-amber-400 hover:border-amber-300 dark:hover:border-amber-500/40 shadow-sm"
                        }`}
                        title={`Copy ${contact.label}`}
                        aria-label={`Copy ${contact.label}`}
                      >
                        {isCopied ? (
                          <>
                            <Check size={14} className="text-emerald-600 dark:text-emerald-400 animate-bounce" />
                            <span className="hidden sm:inline font-mono">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy size={14} />
                            <span className="hidden sm:inline font-mono">Copy</span>
                          </>
                        )}
                      </button>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          {/* Social Channels */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-white dark:bg-[#111420] rounded-3xl p-6 md:p-8 border border-gray-100 dark:border-white/[0.08] shadow-[-4px_-4px_12px_rgba(255,255,255,1),4px_6px_18px_rgba(0,0,0,0.05)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.45)] transition-colors duration-300"
          >
            <h3 className="font-display text-xl font-bold text-gray-900 dark:text-white mb-4 tracking-tight">
              Social Channels
            </h3>
            <p className="font-sans text-xs text-gray-500 dark:text-zinc-400 mb-5">
              Connect with me across platforms for updates and collaborations.
            </p>
            <div className="flex flex-wrap gap-3 sm:gap-4">
              {socialLinks.map((soc, sIdx) => {
                const Icon = soc.icon;
                return (
                  <motion.a
                    key={soc.label}
                    href={soc.href}
                    target={soc.href.startsWith("mailto:") ? undefined : "_blank"}
                    rel={soc.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                    aria-label={soc.label}
                    title={soc.label}
                    initial={{ opacity: 0, scale: 0.85 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.4, delay: sIdx * 0.07 }}
                    className={`flex items-center justify-center w-12 h-12 rounded-2xl bg-white dark:bg-[#171b2b] border border-gray-200/80 dark:border-white/10 text-gray-600 dark:text-zinc-300 shadow-[-2px_-2px_6px_rgba(255,255,255,1),2px_3px_8px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_12px_rgba(0,0,0,0.35)] transition-all duration-300 ${soc.hoverClass} ${soc.label === "GitHub" ? "dark:hover:text-white dark:hover:border-white/40" : ""}`}
                    whileHover={{ scale: 1.12, y: -3 }}
                    whileTap={{ scale: 0.94 }}
                  >
                    <Icon size={soc.label === "Facebook" ? 18 : 20} />
                  </motion.a>
                );
              })}
            </div>
          </motion.div>
        </div>

        {/* Right Side: Message Form */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="bg-white dark:bg-[#111420] rounded-3xl p-6 md:p-8 border border-gray-100 dark:border-white/[0.08] shadow-[-4px_-4px_12px_rgba(255,255,255,1),4px_6px_18px_rgba(0,0,0,0.05)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.45)] transition-colors duration-300"
        >
          <h3 className="font-display text-xl font-bold text-gray-900 dark:text-white mb-6 tracking-tight">
            Send a Message
          </h3>

          {isSubmitted ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-10">
              <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mb-4 shadow-inner">
                <Check size={32} />
              </div>
              <h4 className="font-display text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Message Dispatched!
              </h4>
              <p className="font-sans text-gray-600 dark:text-zinc-400 text-sm">
                Thank you for reaching out. I'll get back to you shortly.
              </p>
              <button
                onClick={() => setIsSubmitted(false)}
                className="mt-6 text-amber-600 dark:text-amber-400 font-semibold font-sans text-sm hover:underline cursor-pointer"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 font-sans">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="block text-xs font-bold font-mono uppercase tracking-wider text-gray-700 dark:text-zinc-300 mb-1.5">
                    Your Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Alex Morgan"
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-[#0a0c14] border border-gray-200/80 dark:border-white/10 rounded-xl focus:bg-white dark:focus:bg-[#0f121e] text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-zinc-500 shadow-[inset_1.5px_1.5px_3px_rgba(0,0,0,0.03)] focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none transition-all text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-xs font-bold font-mono uppercase tracking-wider text-gray-700 dark:text-zinc-300 mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="alex@company.com"
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-[#0a0c14] border border-gray-200/80 dark:border-white/10 rounded-xl focus:bg-white dark:focus:bg-[#0f121e] text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-zinc-500 shadow-[inset_1.5px_1.5px_3px_rgba(0,0,0,0.03)] focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none transition-all text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="subject" className="block text-xs font-bold font-mono uppercase tracking-wider text-gray-700 dark:text-zinc-300 mb-1.5">
                  Subject
                </label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  required
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="Project Consultation / Full-Stack Role"
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-[#0a0c14] border border-gray-200/80 dark:border-white/10 rounded-xl focus:bg-white dark:focus:bg-[#0f121e] text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-zinc-500 shadow-[inset_1.5px_1.5px_3px_rgba(0,0,0,0.03)] focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none transition-all text-sm"
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-xs font-bold font-mono uppercase tracking-wider text-gray-700 dark:text-zinc-300 mb-1.5">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  required
                  rows={4}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Tell me about your project, timeline, and goals..."
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-[#0a0c14] border border-gray-200/80 dark:border-white/10 rounded-xl focus:bg-white dark:focus:bg-[#0f121e] text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-zinc-500 shadow-[inset_1.5px_1.5px_3px_rgba(0,0,0,0.03)] focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none transition-all resize-none text-sm"
                />
              </div>

              {errorMessage && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-sans leading-relaxed">
                  {errorMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="shimmer-hover-trigger w-full py-3.5 px-6 bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-500 text-white font-bold font-display tracking-tight text-sm rounded-xl shadow-lg shadow-amber-500/25 hover:shadow-xl hover:shadow-amber-500/40 hover:-translate-y-0.5 transform transition-all active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Transmitting...</span>
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    <span>Send Message</span>
                  </>
                )}
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  );
}
