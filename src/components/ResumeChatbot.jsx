import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

const initialMessage = {
  id: "0",
  text: "Hi! I'm Chandrakant's AI Assistant. Ask me anything about his skills, projects, or experience!",
  sender: "ai"
};

function getLocalAiResponse(query) {
  const t = query.toLowerCase();

  if (t.includes("what are your skills") || t.includes("skills") || (t.includes("skill") && !t.includes("project"))) {
    return "Chandrakant is an AI/ML Engineer & Full-Stack Developer proficient in:\n\n• AI/ML & Computer Vision: YOLOv11, PyTorch, OpenCV, SAHI, ONNX Runtime Web, Real-Time Edge AI\n\n• Programming Languages: Python, Java, JavaScript (ES6+), TypeScript, PHP, SQL\n\n• Frontend: React.js, Next.js, HTML5/CSS3, Tailwind CSS, Three.js 3D Web\n\n• Backend & APIs: FastAPI, Node.js, Express.js, Spring Boot, RESTful APIs, Hybrid Inference\n\n• Databases: MySQL, MongoDB, PostgreSQL (Supabase)\n\n• Tools & Cloud: Docker, Git, Postman, Vite, Web Workers, Netlify, Render.";
  }

  if (t.includes("tell me about your projects") || t.includes("project") || t.includes("neuraleye") || t.includes("work")) {
    return "Here are Chandrakant's featured key projects:\n\n1. NeuralEye 3D Intelligence — Real-Time Edge AI & Computer Vision Platform (PyTorch, YOLOv11, ONNX Runtime Web, FastAPI, React.js, OpenCV, SAHI, WebGPU) achieving 35+ FPS and sub-30ms latency.\n\n2. Interactive Portfolio Website — Modern high-performance responsive web experience with Framer Motion, real-time live Studio admin, and atmospheric FX (React.js, TypeScript, Tailwind CSS).\n\n3. CrazyBoy Creative AI Prompts — Live creator platform integrating OpenAI for prompt generation (TypeScript, React, PHP, MySQL).\n\n4. FitForge — Gym & workout personal trainer application with personalized routines and tracking (PHP, MySQL).\n\n5. Campus Helpdesk System — Fully dynamic role-based ticketing platform for Admin, Staff, and Students (PHP, MySQL, JavaScript).\n\n6. EduFlow — Smart student enrollment and management system (Java, Spring Boot, React, MongoDB).";
  }

  if (t.includes("are you available for freelance") || t.includes("freelance") || t.includes("hire") || t.includes("available") || t.includes("job")) {
    return "Yes! Chandrakant is actively available for full-time AI/ML & Full-Stack Engineering roles as well as freelance contract work. He specializes in Edge AI integration, modern full-stack web applications, and high-performance backend systems.";
  }

  if (t.includes("what technologies do you use") || t.includes("technology") || t.includes("technologies") || t.includes("tech stack")) {
    return "Chandrakant works with modern technologies including:\n\n• Python (FastAPI, PyTorch, OpenCV, SAHI, YOLOv11)\n• React.js, Next.js, TypeScript & Tailwind CSS\n• Java & Spring Boot (REST APIs, Microservices)\n• Node.js & Express.js\n• MySQL, MongoDB & Supabase (PostgreSQL)\n• ONNX Runtime Web, WebGPU & WebAssembly (WASM)";
  }

  if (t.includes("how can i contact you") || t.includes("contact") || t.includes("email") || t.includes("phone") || t.includes("reach")) {
    return "You can reach Chandrakant directly through:\n\n• Email: chandrakant150805@gmail.com\n• Phone / WhatsApp: +91 9373817433\n• Location: Vijayapura, Karnataka, India\n• LinkedIn: linkedin.com/in/chandrakant-chavan-5572563b3\n• GitHub: github.com/chandrakant-chavan\n\nFeel free to connect directly via email, phone, or WhatsApp!";
  }

  if (t.includes("education") || t.includes("degree") || t.includes("college") || t.includes("study")) {
    return "Education:\n\n• Bachelor of Computer Applications (BCA) — Bansilal Vithaldas Darbar Degree College, Vijayapura (Affiliated with Rani Channamma University, RCUB), Graduated July 2026 with 7.94 CGPA.\n\n• Pre-University Course (PUC) Science — SB Arts & KCP Science College, Vijayapura (2021–2023) with 74.5%.";
  }

  if (t.includes("experience") || t.includes("internship") || t.includes("mtd")) {
    return "Experience:\n\n• Java Full Stack Intern — MTD, Mysuru (Jan 2026 – Feb 2026):\n- Developed full-stack modules using React.js, Spring Boot, and MongoDB.\n- Integrated RESTful APIs for frontend-backend communication and database operations.\n- Handled backend services, debugging, and Git version control.";
  }

  if (t.includes("certif") || t.includes("credential") || t.includes("badge")) {
    return "Chandrakant holds 8+ verified certifications including:\n\n• AI Fundamentals (IBM SkillsBuild)\n• Mastering Power BI - Data Analytics (PHN Technology)\n• Java Full Stack Internship (MTD, Mysuru)\n• Google Ads Video Certification (Google)\n• Basics of Artificial Intelligence (uniathêna - CIQ, UK)\n• Google Play Store Listing Certificate (Google)\n• Business Analytics Certificate (GUVI | HCL)\n• Basics of Python (uniathêna - CIQ, UK)";
  }

  if (t.includes("hello") || t.includes("hi") || t.includes("hey")) {
    return "Hello! I'm Chandrakant's AI assistant. Ask me anything about his skills, projects, experience, or availability!";
  }

  if (t.includes("thank") || t.includes("thanks")) {
    return "You're welcome! Feel free to ask anything else about Chandrakant's work or reach out directly via email (chandrakant150805@gmail.com) or phone (+91 9373817433). Have a great day!";
  }

  return "I'm here to help you learn about Chandrakant! You can ask me about:\n\n• What are your skills?\n• Tell me about your projects\n• Are you available for freelance?\n• What technologies do you use?\n• How can I contact you?\n\nWhat would you like to know?";
}

const suggestedQuestions = [
  "What are your skills?",
  "Tell me about your projects",
  "Are you available for freelance?",
  "What technologies do you use?",
  "How can I contact you?",
  "What is your education?"
];

export default function ResumeChatbot() {
  const portfolio = usePortfolio();
  const isDarkMode = portfolio?.isDarkMode ?? false;
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([initialMessage]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  const handleSend = async (textToSend) => {
    const text = textToSend || inputValue;
    if (!text.trim()) return;

    setMessages((prev) => [...prev, { id: Date.now().toString(), text, sender: "user" }]);
    setInputValue("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text })
      });
      if (!res.ok) throw new Error("Fallback to local bot");
      const data = await res.json();
      if (!data?.response) throw new Error("Invalid format");
      setMessages((prev) => [...prev, { id: (Date.now() + 1).toString(), text: data.response, sender: "ai" }]);
    } catch {
      await new Promise((r) => setTimeout(r, 400));
      const response = getLocalAiResponse(text);
      setMessages((prev) => [...prev, { id: (Date.now() + 1).toString(), text: response, sender: "ai" }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            style={{
              position: 'fixed',
              bottom: '5.5rem',
              right: '1.25rem',
              width: 'calc(100vw - 2.5rem)',
              maxWidth: '385px',
              height: 'min(540px, calc(100dvh - 110px))',
              maxHeight: 'calc(100dvh - 110px)',
              zIndex: 9999,
              boxShadow: isDarkMode
                ? '0 25px 60px -15px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(245, 158, 11, 0.3)'
                : '0 25px 60px -15px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(245, 158, 11, 0.25)',
              borderRadius: '24px',
              backgroundColor: isDarkMode ? '#111420' : '#ffffff',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden'
            }}
          >
            {/* Header (Rich Amber-Gold matching reference image) */}
            <div
              style={{
                background: 'linear-gradient(135deg, #f59e0b 0%, #eab308 100%)',
                color: '#ffffff',
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexShrink: 0,
                borderTopLeftRadius: '24px',
                borderTopRightRadius: '24px',
                boxShadow: '0 2px 8px rgba(245, 158, 11, 0.25)'
              }}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/20 p-0.5 border border-white/60 flex items-center justify-center overflow-hidden flex-shrink-0 shadow-sm">
                  <img
                    src="/chatbot-80.webp"
                    alt="AI Avatar"
                    width="36"
                    height="36"
                    className="w-full h-full object-cover rounded-full"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "/chatbot-160.webp";
                    }}
                  />
                </div>
                <div>
                  <div className="font-bold text-sm leading-tight flex items-center gap-1.5 text-white tracking-tight font-display">
                    Chat with Chandrakant AI
                    <span className="w-2 h-2 rounded-full bg-emerald-300 ring-2 ring-emerald-400/50 animate-pulse" />
                  </div>
                  <span className="text-[11px] text-white/90 font-sans tracking-wide">
                    Instant AI Assistant
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-white hover:bg-white/20 rounded-full p-1.5 transition-colors cursor-pointer flex items-center justify-center"
                aria-label="Close chat"
              >
                <X size={20} />
              </button>
            </div>

            {/* Chat Messages Body */}
            <div
              className="flex-1 overflow-y-auto p-4 flex flex-col justify-between"
              style={{ backgroundColor: isDarkMode ? '#0b0d14' : '#ffffff' }}
            >
              <div className="space-y-3.5">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"} items-start gap-2.5`}
                  >
                    {m.sender === "ai" && (
                      <div className="w-8 h-8 rounded-full bg-white dark:bg-[#171b2b] border border-amber-200 dark:border-amber-500/30 shadow-2xs flex items-center justify-center overflow-hidden flex-shrink-0 mt-0.5">
                        <img
                          src="/chatbot-80.webp"
                          alt="AI Avatar"
                          width="30"
                          height="30"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "/chatbot-160.webp";
                          }}
                        />
                      </div>
                    )}
                    <div
                      style={
                        m.sender === "user"
                          ? {
                            background: 'linear-gradient(135deg, #d97706 0%, #f59e0b 100%)',
                            color: '#ffffff',
                            maxWidth: '82%',
                            padding: '10px 14px',
                            borderRadius: '16px',
                            borderTopRightRadius: '4px',
                            fontSize: '13px',
                            lineHeight: 1.5,
                            whiteSpace: 'pre-wrap',
                            boxShadow: '0 2px 8px rgba(217, 119, 6, 0.25)',
                            fontWeight: 500
                          }
                          : {
                            backgroundColor: isDarkMode ? '#161a29' : '#ffffff',
                            color: isDarkMode ? '#e4e4e7' : '#1f2937',
                            maxWidth: '82%',
                            padding: '10px 14px',
                            borderRadius: '16px',
                            borderTopLeftRadius: '4px',
                            fontSize: '13px',
                            lineHeight: 1.5,
                            whiteSpace: 'pre-wrap',
                            border: isDarkMode ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e5e7eb',
                            boxShadow: isDarkMode ? '0 2px 6px rgba(0,0,0,0.35)' : '0 1px 3px rgba(0,0,0,0.05)'
                          }
                      }
                    >
                      {m.text}
                    </div>
                  </div>
                ))}

                {isLoading && (
                  <div className="flex justify-start items-start gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-white dark:bg-[#171b2b] border border-amber-200 dark:border-amber-500/30 shadow-2xs flex items-center justify-center overflow-hidden flex-shrink-0">
                      <img
                        src="/chatbot-80.webp"
                        alt="AI Avatar"
                        width="30"
                        height="30"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="bg-white dark:bg-[#161a29] border border-gray-200 dark:border-white/10 shadow-xs text-gray-400 p-3 rounded-2xl rounded-tl-sm text-sm flex gap-1.5 items-center">
                      <span className="w-2 h-2 bg-amber-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="w-2 h-2 bg-amber-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="w-2 h-2 bg-amber-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                )}
                <div ref={scrollRef} />
              </div>

              {/* Suggested Questions Pills pinned at the BOTTOM directly above input matching user image */}
              {messages.length <= 2 && !isLoading && (
                <div className="pt-3 mt-auto border-t border-gray-100 dark:border-white/10 flex flex-wrap gap-2">
                  {suggestedQuestions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleSend(q)}
                      className="text-xs px-3.5 py-1.5 bg-white dark:bg-[#161a29] border border-gray-200/90 dark:border-white/10 hover:border-amber-400 dark:hover:border-amber-500/50 hover:bg-amber-50/60 dark:hover:bg-amber-500/10 text-gray-700 dark:text-zinc-300 hover:text-amber-700 dark:hover:text-amber-300 rounded-full transition-all duration-200 shadow-2xs cursor-pointer text-left font-sans font-medium hover:scale-[1.02] active:scale-[0.98]"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Input Form at Bottom matching reference image */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-3 bg-white dark:bg-[#111420] border-t border-gray-100 dark:border-white/10 flex items-center gap-2 flex-shrink-0"
            >
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask me anything..."
                className="flex-1 bg-gray-100/80 dark:bg-white/[0.06] hover:bg-gray-100 dark:hover:bg-white/10 focus:bg-white dark:focus:bg-[#161a29] border border-transparent focus:border-amber-400 rounded-full px-4 py-2.5 text-sm outline-none font-sans text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-zinc-500 transition-all"
              />
              <button
                type="submit"
                disabled={!inputValue.trim()}
                style={{
                  background: inputValue.trim()
                    ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
                    : (isDarkMode ? '#27272a' : '#d1d5db'),
                  color: '#ffffff'
                }}
                className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 shadow-sm cursor-pointer flex-shrink-0 disabled:cursor-not-allowed hover:scale-105 active:scale-95"
                aria-label="Send message"
              >
                <Send size={15} className="translate-x-[-0.5px]" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button (Noticeably larger 3D Robot matching Image 1) */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Close chat" : "Open chat with Chandrakant AI"}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        style={{
          position: 'fixed',
          bottom: '1.25rem',
          right: '1.25rem',
          zIndex: 9999,
          background: 'transparent',
          border: 'none',
          padding: 0,
          cursor: 'pointer'
        }}
        animate={isOpen ? {} : { y: [0, -8, 0] }}
        transition={isOpen ? {} : { duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
      >
        {isOpen ? (
          <div
            style={{
              width: '50px',
              height: '50px',
              background: 'linear-gradient(135deg, #f59e0b 0%, #eab308 100%)',
              borderRadius: '9999px',
              boxShadow: '0 8px 20px rgba(245, 158, 11, 0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              border: '2px solid #ffffff'
            }}
          >
            <X size={23} />
          </div>
        ) : (
          <div className="relative flex items-center justify-center group">
            {/* Glowing gold halo */}
            <div className="absolute inset-0 bg-amber-400/25 rounded-full blur-xl scale-80 animate-pulse" />
            
            {/* Tooltip on hover */}
            <div className="hidden sm:flex absolute right-full mr-3 top-1/2 -translate-y-1/2 items-center gap-1.5 px-3 py-1 bg-gray-900/90 backdrop-blur-md text-white text-xs font-semibold rounded-full shadow-xl border border-gray-700/50 whitespace-nowrap pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200 before:absolute before:left-full before:top-1/2 before:-translate-y-1/2 before:border-4 before:border-transparent before:border-l-gray-900/90">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Ask Chandrakant AI</span>
            </div>

            {/* Slightly refined 3D Robot Avatar */}
            <img
              src="/chatbot-160.webp"
              alt="Ask Chandrakant AI"
              width="82"
              height="90"
              className="w-[56px] h-[56px] sm:w-[82px] sm:h-[82px] object-contain drop-shadow-[0_8px_16px_rgba(245,158,11,0.4)] group-hover:drop-shadow-[0_12px_22px_rgba(245,158,11,0.55)] group-hover:scale-105 transition-all duration-300"
            />
          </div>
        )}
      </motion.button>
    </>
  );
}
