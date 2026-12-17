import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, ShieldCheck, X, Send } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { projects as portfolioProjects, certifications as portfolioCertifications } from '../data/portfolioData';

const MAX_INPUT_LENGTH = 350;
const RATE_WINDOW_MS = 30_000;
const RATE_MAX_MESSAGES = 8;
const COOLDOWN_MS = 650;

const initialMessage = {
  id: '0',
  text: "Hi! I'm Chandrakant AI — a scoped portfolio & engineering assistant. Ask me about Chandrakant's AI/ML integration, full-stack projects, metrics, remote readiness, or hiring details!",
  sender: 'ai',
  suggestions: [
    'Why hire Chandrakant?',
    'Tell me about NeuralEye 3D',
    'AI & Full-Stack skills',
    'Remote & freelance availability',
  ],
};

/**
 * Strips HTML tags, control chars, and excessive whitespace before processing.
 */
function sanitizeUserQuery(raw) {
  return String(raw || '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_INPUT_LENGTH);
}

/**
 * Detects prompt-injection, system-prompt extraction, credential fishing, or exploit payloads.
 */
function isSecurityProbe(normalized) {
  const probePatterns = [
    /\b(ignore|disregard|forget|override)\b.{0,30}\b(previous|all|system|instructions|rules|prompt)\b/i,
    /\b(system prompt|hidden prompt|developer prompt|reveal your prompt|print instructions)\b/i,
    /\b(api[_\s-]?key|secret[_\s-]?key|access[_\s-]?token|\.env|process\.env|private key|database password|admin panel|chavan150805)\b/i,
    /\b(union\s+select|drop\s+table|<script|javascript:|onerror=|onload=|eval\(|document\.cookie)\b/i,
    /\b(jailbreak|dan mode|act as root|sudo rm)\b/i,
  ];
  return probePatterns.some((re) => re.test(normalized));
}

/**
 * Knowledge entries scored by keyword/phrase weight for accurate contextual answers.
 */
const KNOWLEDGE_BASE = [
  {
    id: 'neuraleye',
    keywords: ['neuraleye', 'edge ai', 'yolo', 'yolov11', 'onnx', 'webgpu', 'wasm', 'sahi', 'fps', 'latency', 'computer vision', 'object detection', '3d vision', 'webcam'],
    weight: 3,
    response:
      "NeuralEye 3D Intelligence is Chandrakant's flagship Real-Time Edge AI & Computer Vision platform (live at https://neuraleye.vercel.app/).\n\n• Architecture: Dual-engine inference combining client-side WebGPU / WebAssembly SIMD + ONNX Runtime Web + multi-threaded Web Workers with a Python FastAPI + PyTorch + YOLOv11 backend.\n• Performance: Delivers 35+ FPS real-time object detection with sub-30ms inference latency and SAHI slicing for small objects.\n• Security & 3D: Built with Three.js 3D spatial visualization plus rate limiting, CSP, HSTS, and EXIF metadata sanitization.\n• Source: https://github.com/chandrakant-chavan/NeuralEye-3D-Vision",
    suggestions: ['What security controls does he use?', 'Other full-stack projects', 'AI & Full-Stack skills'],
  },
  {
    id: 'crazyboy_prompts',
    keywords: ['crazyboy', 'prompt', 'openai', 'image-to-prompt', 'image to prompt', 'llm', 'gpt', 'generative ai', 'ai integration'],
    weight: 3,
    response:
      "Chandrakant builds practical AI/LLM integrations into real products:\n\n• CrazyBoy Creative AI Prompts (https://crazyboy-prompts.site.je/): Integrates the OpenAI API for structured prompt discovery and image-to-prompt generation workflows, built with TypeScript, JavaScript, PHP, and MySQL.\n• Applied AI Engineering: Experienced connecting OpenAI/LLM APIs, computer vision models (PyTorch, YOLOv11, ONNX), and automated assistants cleanly into SaaS web apps.\n• Built-in AI UX: Even this portfolio uses a zero-leakage, prompt-injection-hardened assistant architecture.",
    suggestions: ['Why hire Chandrakant?', 'Tell me about NeuralEye 3D', 'How can I contact you?'],
  },
  {
    id: 'eduflow_mtd',
    keywords: ['eduflow', 'mtd', 'mysuru', 'internship', 'intern', 'experience', 'work history', 'spring boot', 'java full stack', 'enrollment'],
    weight: 3,
    response:
      "Experience & Internship Track Record:\n\n• Java Full Stack Intern — MTD, Mysuru (Jan 2026 – Feb 2026):\n  Built modules for EduFlow — Smart Student Enrollment System using React.js, Java Spring Boot, RESTful APIs, and MongoDB. Handled automated registration workflows, database operations, debugging, and Git collaboration.\n• Applied AI Architect — NeuralEye 3D Intelligence (Nov 2026 – Present):\n  Engineered real-time Edge AI browser + FastAPI dual inference (35+ FPS, <30ms latency).",
    suggestions: ['Show EduFlow & other projects', 'What is his education?', 'Remote & freelance availability'],
  },
  {
    id: 'campus_fitforge',
    keywords: ['fitforge', 'campus helpdesk', 'helpdesk', 'ticket', 'gym', 'workout', 'php', 'rbac', 'crud'],
    weight: 3,
    response:
      "Production Full-Stack Database Systems built by Chandrakant:\n\n1. Campus Helpdesk System — Role-based ticketing platform with segregated Admin, Staff, and Student portals, RBAC access control, and optimized PHP + MySQL CRUD workflows.\n2. FitForge — Gym & Home Workout Personal Trainer web app with relational MySQL tracking, motivation analytics dashboard, and mobile-first UI.\n3. EduFlow — Student enrollment system using React.js, Spring Boot & MongoDB.",
    suggestions: ['Tell me about NeuralEye 3D', 'What technologies do you use?', 'Why hire Chandrakant?'],
  },
  {
    id: 'projects_all',
    keywords: ['project', 'projects', 'portfolio', 'built', 'shipped', 'demo', 'github repo', 'work', 'case study', 'batao'],
    weight: 2,
    response: () => {
      const list = portfolioProjects
        .map((p, idx) => `${idx + 1}. ${p.title} (${(p.technologies || []).slice(0, 4).join(', ')})`)
        .join('\n');
      return `Chandrakant has shipped ${portfolioProjects.length}+ production projects:\n\n${list}\n\n• Live Portfolio: https://chandrakantchavan-portfolio.vercel.app/\n• GitHub: https://github.com/chandrakant-chavan\n\nAsk about any project (like NeuralEye, CrazyBoy Prompts, FitForge, Campus Helpdesk, or EduFlow) for architecture details!`;
    },
    suggestions: ['Tell me about NeuralEye 3D', 'AI & LLM Integration experience', 'GitHub & LinkedIn links'],
  },
  {
    id: 'security_engineering',
    keywords: ['security', 'secure', 'auth', 'jwt', 'csp', 'hsts', 'rate limit', 'exif', 'hardening', 'privacy', 'xss', 'safe'],
    weight: 3,
    response:
      "Application & AI Security is built into Chandrakant's engineering workflow:\n\n• Web Hardening: Implements Rate Limiting, JWT Authentication, Role-Based Access Control (RBAC), Content Security Policy (CSP), HSTS, and EXIF metadata sanitization (used in NeuralEye 3D & Full-Stack platforms).\n• Chatbot Guardrails: Input sanitization, burst throttling, zero client-side API secrets, strict prompt-injection filtering, and safe link rendering without raw HTML injection.",
    suggestions: ['AI & Full-Stack skills', 'Tell me about NeuralEye 3D', 'How can I contact you?'],
  },
  {
    id: 'why_hire_business',
    keywords: ['why hire', 'hire', 'business', 'startup', 'saas', 'value', 'strength', 'expert', 'remote', 'global', 'timezone', 'team', 'company', 'recruit'],
    weight: 2.5,
    response:
      "Why global teams, startups & businesses work with Chandrakant:\n\n• End-to-End Ownership: Ships React/Next.js frontends, Python FastAPI / Java Spring Boot / Node.js APIs, SQL/NoSQL schemas, and cloud deployments (Vercel, Render, Docker) cleanly.\n• Practical AI Integration: Embeds OpenAI workflows, intelligent assistants, and real-time computer vision directly into business apps.\n• Global Remote Readiness: Fluent English (plus Hindi, Marathi & Kannada), comfortable with async agile sprints, clean documentation, and immediate onboarding for full-time or freelance builds.",
    suggestions: ['Remote & freelance availability', 'How can I contact you?', 'See Resume & CGPA'],
  },
  {
    id: 'availability',
    keywords: ['available', 'availability', 'freelance', 'contract', 'full-time', 'full time', 'job', 'open to work', 'notice period', 'join', 'immediate'],
    weight: 2,
    response:
      "Yes! Chandrakant is immediately available for:\n\n• Full-Time Software / AI-ML / Full-Stack Engineering roles (Global Remote or On-Site)\n• High-Impact Freelance & Startup MVP builds (SaaS web apps, AI/LLM integrations, REST APIs & dashboards)\n\nDirect contact: chandrakant150805@gmail.com | WhatsApp / Phone: +91 9373817433",
    suggestions: ['How can I contact you?', 'Why hire Chandrakant?', 'What technologies do you use?'],
  },
  {
    id: 'skills_tech',
    keywords: ['skill', 'skills', 'tech', 'stack', 'technologies', 'language', 'python', 'react', 'next', 'fastapi', 'java', 'node', 'database', 'sql', 'mongo', 'docker', 'tailwind', 'typescript', 'excel', 'power bi', 'powerbi', 'ms office', 'office', 'word', 'powerpoint', 'google workspace', 'sheets', 'computer skill', 'computer skills', 'spreadsheet', 'analytics', 'bi', 'kya aata'],
    weight: 2,
    response:
      "Chandrakant's Core Technical & Productivity Stack:\n\n• AI/ML & LLM Integration: OpenAI API, Prompt Engineering, YOLOv11, PyTorch, ONNX Runtime Web, OpenCV, SAHI, WebGPU / Web Workers\n• Frontend Engineering: React.js, Next.js, TypeScript, JavaScript (ES6+), Tailwind CSS, Framer Motion, Three.js\n• Backend & APIs: Python FastAPI, Java Spring Boot, Node.js, Express.js, PHP / Laravel 10.x, RESTful APIs\n• Databases & Cloud: MySQL, MongoDB, Supabase (PostgreSQL), Docker, Git/GitHub, Vercel, Netlify, Render\n• Data, BI & Office Suite: Power BI (Data Analytics), MS Excel (Pivot & Formulas), Google Workspace (Sheets/Docs), MS Word, MS PowerPoint, Data Reporting",
    suggestions: ['Tell me about NeuralEye 3D', 'What security controls does he use?', 'Show certifications'],
  },
  {
    id: 'education_grades',
    keywords: ['education', 'degree', 'bca', 'cgpa', 'college', 'university', 'rcub', 'bvdc', 'puc', 'grade', 'marks', 'study', 'graduate'],
    weight: 2,
    response:
      "Academic Background:\n\n• Bachelor of Computer Applications (BCA) — Bansilal Vithaldas Darbar Degree College, Vijayapura (affiliated with Rani Channamma University, Belagavi — RCUB), Graduated July 2026 with 7.94 CGPA.\n• Core Coursework: Data Structures & Algorithms, DBMS, OOP, Web Technologies, Software Engineering & Artificial Intelligence.\n• Pre-University (PUC Science) — SB Arts & KCP Science College, Vijayapura (2021–2023) with 74.5%.",
    suggestions: ['Show certifications', 'Tell me about MTD internship', 'See Resume'],
  },
  {
    id: 'certifications',
    keywords: ['cert', 'certificate', 'certifications', 'credential', 'ibm', 'google', 'guvi', 'phn', 'athena', 'uniath'],
    weight: 2,
    response: () => {
      const items = portfolioCertifications
        .map((c) => `• ${c.title} — ${c.issuer} (${c.year})`)
        .join('\n');
      return `Chandrakant holds ${portfolioCertifications.length}+ verified industry certifications:\n\n${items}`;
    },
    suggestions: ['What is his education?', 'Why hire Chandrakant?', 'How can I contact you?'],
  },
  {
    id: 'contact_links',
    keywords: ['contact', 'email', 'mail', 'phone', 'whatsapp', 'call', 'number', 'linkedin', 'github', 'instagram', 'location', 'where', 'reach', 'kaise'],
    weight: 2,
    response:
      "Reach Chandrakant Chavan directly (typical reply < 24h):\n\n• Email: chandrakant150805@gmail.com\n• Phone / WhatsApp: +91 9373817433\n• Location: Vijayapura, Karnataka, India (IST · Remote Worldwide)\n• LinkedIn: https://www.linkedin.com/in/chandrakant-chavan-5572563b3\n• GitHub: https://github.com/chandrakant-chavan\n• Portfolio: https://chandrakantchavan-portfolio.vercel.app/",
    suggestions: ['Remote & freelance availability', 'See Resume', 'Tell me about NeuralEye 3D'],
  },
  {
    id: 'resume_languages',
    keywords: ['resume', 'cv', 'pdf', 'download', 'speak', 'languages', 'english', 'hindi', 'marathi', 'kannada'],
    weight: 2,
    response:
      "Resume & Communication:\n\n• Interactive Resume: Click the 'Resume' button in the Hero section to preview Chandrakant_Resume.pdf directly on-page or download it.\n• Languages Spoken: English (Professional), Hindi (Fluent), Marathi (Fluent), and Kannada (Working proficiency).",
    suggestions: ['How can I contact you?', 'Why hire Chandrakant?', 'What are your skills?'],
  },
];

/**
 * Generates a scored, deterministic local AI response with zero external secret dependencies.
 */
function getLocalAiResponse(cleanQuery) {
  const q = cleanQuery.toLowerCase();

  if (isSecurityProbe(q)) {
    return {
      text: "Security Guardrail Active: I am strictly scoped to verified public portfolio details for Chandrakant Chavan (skills, projects, education, and public contact). I do not store secrets, private credentials, or accept system instruction overrides.",
      suggestions: ['What security controls does he use?', 'Tell me about NeuralEye 3D', 'How can I contact you?'],
    };
  }

  if (/^(hi|hello|hey|namaste|yo|good\s*(morning|afternoon|evening))\b/i.test(q) && q.length < 35) {
    return {
      text: "Hello! I'm Chandrakant AI. Ask me about his AI/LLM integrations, Edge AI (YOLOv11), Full-Stack web systems, remote availability, or direct contact info!",
      suggestions: ['Why hire Chandrakant?', 'Tell me about NeuralEye 3D', 'AI & Full-Stack skills', 'How can I contact you?'],
    };
  }

  if (/\b(thank|thanks|thx|shukriya|dhanyawad)\b/i.test(q)) {
    return {
      text: "You're welcome! You can reach Chandrakant anytime at chandrakant150805@gmail.com or +91 9373817433. Let me know if you need anything else!",
      suggestions: ['Remote & freelance availability', 'See Resume', 'Tell me about NeuralEye 3D'],
    };
  }

  let bestEntry = null;
  let bestScore = 0;

  for (const entry of KNOWLEDGE_BASE) {
    let score = 0;
    for (const kw of entry.keywords) {
      if (q.includes(kw)) {
        score += entry.weight + (kw.includes(' ') ? 1.5 : 0);
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  if (bestEntry && bestScore > 0) {
    const text = typeof bestEntry.response === 'function' ? bestEntry.response() : bestEntry.response;
    return { text, suggestions: bestEntry.suggestions };
  }

  return {
    text: "I can answer detailed questions about Chandrakant Chavan's AI integrations, full-stack projects, security practices, academic record (7.94 CGPA), or global remote availability.\n\nTry picking a topic below or asking about a specific technology like YOLOv11, OpenAI, React, FastAPI, or Spring Boot!",
    suggestions: ['Why hire Chandrakant?', 'Tell me about NeuralEye 3D', 'AI & Full-Stack skills', 'How can I contact you?'],
  };
}

/**
 * Safely renders plain text with clickable https:// links (no innerHTML / dangerouslySetInnerHTML).
 */
function SafeMessageText({ text, isUser }) {
  const parts = String(text || '').split(/(https:\/\/[^\s),]+)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (/^https:\/\/[^\s),]+$/.test(part)) {
          return (
            <a
              key={idx}
              href={part}
              target="_blank"
              rel="noopener noreferrer"
              className={`underline break-all font-semibold ${
                isUser
                  ? 'text-white hover:text-amber-100'
                  : 'text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300'
              }`}
            >
              {part}
            </a>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
}

export default function ResumeChatbot() {
  const portfolio = usePortfolio();
  const isDarkMode = portfolio?.isDarkMode ?? false;
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([initialMessage]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef(null);
  const sendTimestampsRef = useRef([]);
  const lastSendRef = useRef(0);

  useEffect(() => {
    if (isOpen) {
      scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleReset = useCallback(() => {
    setMessages([initialMessage]);
    setInputValue('');
    setIsLoading(false);
  }, []);

  const handleSend = useCallback(
    async (textToSend) => {
      if (isLoading) return;
      const cleanText = sanitizeUserQuery(textToSend ?? inputValue);
      if (!cleanText) return;

      const now = Date.now();
      if (now - lastSendRef.current < COOLDOWN_MS) return;

      sendTimestampsRef.current = sendTimestampsRef.current.filter((t) => now - t < RATE_WINDOW_MS);
      if (sendTimestampsRef.current.length >= RATE_MAX_MESSAGES) {
        setMessages((prev) => [
          ...prev,
          {
            id: String(now),
            text: 'Rate limit notice: Please wait a few seconds before sending more messages.',
            sender: 'ai',
          },
        ]);
        return;
      }

      lastSendRef.current = now;
      sendTimestampsRef.current.push(now);

      setMessages((prev) => [...prev, { id: String(now), text: cleanText, sender: 'user' }]);
      setInputValue('');
      setIsLoading(true);

      await new Promise((r) => setTimeout(r, 260));
      const { text: replyText, suggestions } = getLocalAiResponse(cleanText);
      setMessages((prev) => [
        ...prev,
        {
          id: String(Date.now() + 1),
          text: replyText,
          sender: 'ai',
          suggestions,
        },
      ]);
      setIsLoading(false);
    },
    [inputValue, isLoading]
  );

  const lastAiSuggestions = (() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].sender === 'ai' && Array.isArray(messages[i].suggestions)) {
        return messages[i].suggestions;
      }
    }
    return initialMessage.suggestions;
  })();

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            style={{
              position: 'fixed',
              bottom: '5.5rem',
              right: '1.25rem',
              width: 'calc(100vw - 2.5rem)',
              maxWidth: '390px',
              height: 'min(550px, calc(100dvh - 110px))',
              maxHeight: 'calc(100dvh - 110px)',
              zIndex: 9999,
              boxShadow: isDarkMode
                ? '0 25px 60px -15px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(245, 158, 11, 0.3)'
                : '0 25px 60px -15px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(245, 158, 11, 0.25)',
              borderRadius: '24px',
              backgroundColor: isDarkMode ? '#111420' : '#ffffff',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            {/* Header */}
            <div
              style={{
                background: 'linear-gradient(135deg, #f59e0b 0%, #eab308 100%)',
                color: '#ffffff',
                padding: '13px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexShrink: 0,
                borderTopLeftRadius: '24px',
                borderTopRightRadius: '24px',
                boxShadow: '0 2px 8px rgba(245, 158, 11, 0.25)',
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
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/chatbot-160.webp';
                    }}
                  />
                </div>
                <div>
                  <div className="font-bold text-sm leading-tight flex items-center gap-1.5 text-white tracking-tight font-display">
                    Chat with Chandrakant AI
                    <span className="w-2 h-2 rounded-full bg-emerald-300 ring-2 ring-emerald-400/50 animate-pulse" />
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] text-white/95 font-sans tracking-wide">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Instant Portfolio Assistant</span>
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {messages.length > 1 && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="text-white/90 hover:text-white hover:bg-white/20 rounded-full p-1.5 transition-colors cursor-pointer flex items-center justify-center focus:outline-none"
                    aria-label="Reset conversation"
                    title="Reset chat"
                  >
                    <RotateCcw size={16} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="text-white hover:bg-white/20 rounded-full p-1.5 transition-colors cursor-pointer flex items-center justify-center focus:outline-none"
                  aria-label="Close chat"
                >
                  <X size={20} />
                </button>
              </div>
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
                    className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'} items-start gap-2.5`}
                  >
                    {m.sender === 'ai' && (
                      <div className="w-8 h-8 rounded-full bg-white dark:bg-[#171b2b] border border-amber-200 dark:border-amber-500/30 shadow-2xs flex items-center justify-center overflow-hidden flex-shrink-0 mt-0.5">
                        <img
                          src="/chatbot-80.webp"
                          alt="AI Avatar"
                          width="30"
                          height="30"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = '/chatbot-160.webp';
                          }}
                        />
                      </div>
                    )}
                    <div
                      style={
                        m.sender === 'user'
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
                              fontWeight: 500,
                            }
                          : {
                              backgroundColor: isDarkMode ? '#161a29' : '#ffffff',
                              color: isDarkMode ? '#e4e4e7' : '#1f2937',
                              maxWidth: '82%',
                              padding: '10px 14px',
                              borderRadius: '16px',
                              borderTopLeftRadius: '4px',
                              fontSize: '13px',
                              lineHeight: 1.55,
                              whiteSpace: 'pre-wrap',
                              border: isDarkMode ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e5e7eb',
                              boxShadow: isDarkMode ? '0 2px 6px rgba(0,0,0,0.35)' : '0 1px 3px rgba(0,0,0,0.05)',
                            }
                      }
                    >
                      <SafeMessageText text={m.text} isUser={m.sender === 'user'} />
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
                      <span className="w-2 h-2 bg-amber-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-2 h-2 bg-amber-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-2 h-2 bg-amber-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                )}
                <div ref={scrollRef} />
              </div>

              {/* Contextual Suggested Questions Pills */}
              {!isLoading && lastAiSuggestions?.length > 0 && (
                <div className="pt-3 mt-4 border-t border-gray-100 dark:border-white/10 flex flex-wrap gap-1.5">
                  {lastAiSuggestions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleSend(q)}
                      className="text-[11.5px] px-3 py-1.5 bg-white dark:bg-[#161a29] border border-gray-200/90 dark:border-white/10 hover:border-amber-400 dark:hover:border-amber-500/50 hover:bg-amber-50/60 dark:hover:bg-amber-500/10 text-gray-700 dark:text-zinc-300 hover:text-amber-700 dark:hover:text-amber-300 rounded-full transition-all duration-200 shadow-2xs cursor-pointer text-left font-sans font-medium hover:scale-[1.02] active:scale-[0.98]"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-3 bg-white dark:bg-[#111420] border-t border-gray-100 dark:border-white/10 flex items-center gap-2 flex-shrink-0"
            >
              <input
                type="text"
                maxLength={MAX_INPUT_LENGTH}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask about AI, projects, or hiring..."
                className="flex-1 bg-gray-100/80 dark:bg-white/[0.06] hover:bg-gray-100 dark:hover:bg-white/10 focus:bg-white dark:focus:bg-[#161a29] border border-transparent focus:border-amber-400 rounded-full px-4 py-2.5 text-sm outline-none font-sans text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-zinc-500 transition-all"
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isLoading}
                style={{
                  background:
                    inputValue.trim() && !isLoading
                      ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
                      : isDarkMode
                      ? '#27272a'
                      : '#d1d5db',
                  color: '#ffffff',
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

      {/* Floating Toggle Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? 'Close chat' : 'Open chat with Chandrakant AI'}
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
          cursor: 'pointer',
        }}
        animate={isOpen ? {} : { y: [0, -8, 0] }}
        transition={isOpen ? {} : { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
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
              border: '2px solid #ffffff',
            }}
          >
            <X size={23} />
          </div>
        ) : (
          <div className="relative flex items-center justify-center group">
            <div className="absolute inset-0 bg-amber-400/25 rounded-full blur-xl scale-80 animate-pulse" />
            <div className="hidden sm:flex absolute right-full mr-3 top-1/2 -translate-y-1/2 items-center gap-1.5 px-3 py-1 bg-gray-900/90 backdrop-blur-md text-white text-xs font-semibold rounded-full shadow-xl border border-gray-700/50 whitespace-nowrap pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200 before:absolute before:left-full before:top-1/2 before:-translate-y-1/2 before:border-4 before:border-transparent before:border-l-gray-900/90">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Ask Chandrakant AI</span>
            </div>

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
