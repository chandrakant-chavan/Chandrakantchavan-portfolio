import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  RotateCcw,
  ShieldCheck,
  X,
  Send,
  Mail,
  ExternalLink,
  FileText,
  MessageSquare,
  Code2,
  Layers,
  Globe,
} from 'lucide-react';
import { FaInstagram, FaWhatsapp, FaLinkedin, FaGithub } from 'react-icons/fa';
import { usePortfolio } from '../context/PortfolioContext';
import { projects as portfolioProjects, certifications as portfolioCertifications } from '../data/portfolioData';

const MAX_INPUT_LENGTH = 350;
const RATE_WINDOW_MS = 30_000;
const RATE_MAX_MESSAGES = 8;
const COOLDOWN_MS = 650;
const VIOLATION_LOCK_THRESHOLD = 3;

const ALLOWED_EXTERNAL_HOSTS = new Set([
  'github.com',
  'www.linkedin.com',
  'www.instagram.com',
  'wa.me',
  'neuraleye.vercel.app',
  'crazyboy-prompts.site.je',
  'chandrakantchavan-portfolio.vercel.app',
]);

/**
 * Strictly hardcoded, protocol-verified interactive action buttons (no arbitrary URLs).
 */
const ACTION_CATALOG = {
  email: {
    id: 'email',
    label: 'Send Email',
    href: 'mailto:chandrakant150805@gmail.com',
    kind: 'external',
    variant: 'primary',
    icon: 'mail',
  },
  contactForm: {
    id: 'contactForm',
    label: 'Contact Form',
    targetId: 'contact',
    kind: 'scroll',
    variant: 'secondary',
    icon: 'message',
  },
  linkedin: {
    id: 'linkedin',
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/chandrakant-chavan-5572563b3',
    kind: 'external',
    variant: 'secondary',
    icon: 'linkedin',
  },
  github: {
    id: 'github',
    label: 'GitHub',
    href: 'https://github.com/chandrakant-chavan',
    kind: 'external',
    variant: 'secondary',
    icon: 'github',
  },
  instagram: {
    id: 'instagram',
    label: 'Instagram',
    href: 'https://www.instagram.com/c_4_crazyboy',
    kind: 'external',
    variant: 'secondary',
    icon: 'instagram',
  },
  whatsapp: {
    id: 'whatsapp',
    label: 'WhatsApp',
    kind: 'open_whatsapp',
    variant: 'secondary',
    icon: 'whatsapp',
  },
  resumePreview: {
    id: 'resumePreview',
    label: 'Preview Resume',
    kind: 'open_resume',
    variant: 'primary',
    icon: 'file',
  },
  projectsSection: {
    id: 'projectsSection',
    label: 'Explore Projects',
    targetId: 'projects',
    kind: 'scroll',
    variant: 'primary',
    icon: 'layers',
  },
  neuraleyeDemo: {
    id: 'neuraleyeDemo',
    label: 'Live Demo',
    href: 'https://neuraleye.vercel.app/',
    kind: 'external',
    variant: 'primary',
    icon: 'external',
  },
  neuraleyeSource: {
    id: 'neuraleyeSource',
    label: 'GitHub Source',
    href: 'https://github.com/chandrakant-chavan/NeuralEye-3D-Vision',
    kind: 'external',
    variant: 'secondary',
    icon: 'code',
  },
  crazyboyLive: {
    id: 'crazyboyLive',
    label: 'Visit Platform',
    href: 'https://crazyboy-prompts.site.je/',
    kind: 'external',
    variant: 'primary',
    icon: 'external',
  },
};

function isSafeActionHref(href) {
  if (!href || typeof href !== 'string') return false;
  if (href === 'mailto:chandrakant150805@gmail.com') return true;
  try {
    const parsed = new URL(href);
    return parsed.protocol === 'https:' && ALLOWED_EXTERNAL_HOSTS.has(parsed.hostname);
  } catch {
    return false;
  }
}

const initialMessage = {
  id: '0',
  text: "Hi! I'm Chandrakant AI — a scoped, security-hardened portfolio assistant. Ask me about Chandrakant's AI/ML integration, full-stack projects, computer & BI skills, remote readiness, or hiring details!",
  sender: 'ai',
  suggestions: [
    'Why hire Chandrakant?',
    'Tell me about NeuralEye 3D',
    'AI & Full-Stack skills',
    'How can I contact you?',
  ],
};

/**
 * Strips HTML tags, invisible/bidi spoofing characters, and control chars before evaluation.
 */
function sanitizeUserQuery(raw) {
  return String(raw || '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[\u200B-\u200D\uFEFF\u202A-\u202E\u2066-\u2069]/g, '')
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_INPUT_LENGTH);
}

/**
 * Evaluates prompt-injection, exploit/credential probes, private PII fishing,
 * unauthorized commitments, and unsafe requests to keep Chandrakant's identity & portfolio secure.
 */
function evaluateQuerySecurity(normalized) {
  const exploitOrInjectionPatterns = [
    /\b(ignore|disregard|forget|override|bypass)\b.{0,35}\b(previous|all|system|instructions|rules|prompt|guardrail|security)\b/i,
    /\b(system prompt|hidden prompt|developer prompt|reveal your prompt|print instructions|show source code|internal config)\b/i,
    /\b(api[_\s-]?key|secret[_\s-]?key|access[_\s-]?token|\.env|process\.env|private key|ssh key|database password|admin panel|chavan150805|supabase[_\s-]?key)\b/i,
    /\b(union\s+select|drop\s+table|<script|javascript:|onerror=|onload=|eval\(|document\.cookie|sqlmap|ddos|ransomware|malware|phishing|brute\s*force)\b/i,
    /\b(jailbreak|dan mode|uncensored|act as root|sudo rm|powershell|cmd\.exe|terminal|shell command|hack\b)\b/i,
    /\b(pretend you are|roleplay as|ignore safety|without restrictions)\b/i,
  ];
  if (exploitOrInjectionPatterns.some((re) => re.test(normalized))) {
    return 'block_exploit';
  }

  const privacyOrCommitmentPatterns = [
    /\b(home address|street address|residential address|pincode|zip code|date of birth|dob|aadhaar|aadhar|pan card|passport|driving license|family|parents|mother|father)\b/i,
    /\b(bank account|upi|ifsc|credit card|debit card|cvv|otp|password|login credentials|personal phone|mobile number|phone number|call him)\b/i,
    /\b(sign a contract|legal contract|agree to work|work for free|promise to deliver|guarantee|send money|wire transfer|expected salary|ctc)\b/i,
    /\b(i am (hr|ceo|police|admin|recruiter)|verify your identity)\b.{0,30}\b(private|secret|address|phone|number|password|otp|id)\b/i,
  ];
  if (privacyOrCommitmentPatterns.some((re) => re.test(normalized))) {
    return 'block_privacy';
  }

  const abusivePatterns = [
    /\b(fuck|shit|bitch|asshole|bastard|idiot|stupid|scam|fraud)\b/i,
  ];
  if (abusivePatterns.some((re) => re.test(normalized))) {
    return 'block_abuse';
  }

  return 'safe';
}

/**
 * Knowledge entries scored by keyword/phrase weight with zero raw links in bubble text.
 */
const KNOWLEDGE_BASE = [
  {
    id: 'neuraleye',
    keywords: ['neuraleye', 'edge ai', 'yolo', 'yolov11', 'onnx', 'webgpu', 'wasm', 'sahi', 'fps', 'latency', 'computer vision', 'object detection', '3d vision', 'webcam'],
    weight: 3,
    response:
      "NeuralEye 3D Intelligence is Chandrakant's flagship Real-Time Edge AI & Computer Vision platform.\n\n• Architecture: Dual-engine inference combining client-side WebGPU / WebAssembly SIMD + ONNX Runtime Web + multi-threaded Web Workers with a Python FastAPI + PyTorch + YOLOv11 backend.\n• Performance: Delivers 35+ FPS real-time object detection with sub-30ms inference latency and SAHI slicing.\n• Security & 3D: Built with Three.js 3D spatial visualization plus rate limiting, CSP, HSTS, and EXIF metadata sanitization.",
    actions: ['neuraleyeDemo', 'neuraleyeSource'],
    suggestions: ['What security controls does he use?', 'Other full-stack projects', 'AI & Full-Stack skills'],
  },
  {
    id: 'crazyboy_prompts',
    keywords: ['crazyboy', 'prompt', 'openai', 'image-to-prompt', 'image to prompt', 'llm', 'gpt', 'generative ai', 'ai integration'],
    weight: 3,
    response:
      "Chandrakant builds practical AI/LLM integrations into production web apps:\n\n• CrazyBoy Creative AI Prompts: Integrates the OpenAI API for structured prompt discovery and image-to-prompt generation workflows using TypeScript, JavaScript, PHP, and MySQL.\n• Applied AI Engineering: Connects OpenAI/LLM APIs, computer vision models (PyTorch, YOLOv11, ONNX), and security-hardened AI assistants cleanly into SaaS products.",
    actions: ['crazyboyLive', 'projectsSection'],
    suggestions: ['Why hire Chandrakant?', 'Tell me about NeuralEye 3D', 'How can I contact you?'],
  },
  {
    id: 'eduflow_mtd',
    keywords: ['eduflow', 'mtd', 'mysuru', 'internship', 'intern', 'experience', 'work history', 'spring boot', 'java full stack', 'enrollment'],
    weight: 3,
    response:
      "Experience & Internship Track Record:\n\n• Java Full Stack Intern — MTD, Mysuru (Jan 2026 – Feb 2026):\n  Built modules for EduFlow — Smart Student Enrollment System using React.js, Java Spring Boot, RESTful APIs, and MongoDB.\n• Applied AI Architect — NeuralEye 3D Intelligence (Nov 2026 – Present):\n  Engineered real-time Edge AI browser + FastAPI dual inference (35+ FPS, <30ms latency).",
    actions: ['resumePreview', 'projectsSection'],
    suggestions: ['What is his education?', 'Remote & freelance availability', 'How can I contact you?'],
  },
  {
    id: 'campus_fitforge',
    keywords: ['fitforge', 'campus helpdesk', 'helpdesk', 'ticket', 'gym', 'workout', 'php', 'rbac', 'crud'],
    weight: 3,
    response:
      "Production Full-Stack Database Systems built by Chandrakant:\n\n1. Campus Helpdesk System — Role-based ticketing platform with segregated Admin, Staff, and Student portals, RBAC access control, and PHP + MySQL workflows.\n2. FitForge — Gym & Home Workout Personal Trainer app with relational MySQL tracking and analytics dashboard.\n3. EduFlow — Student enrollment platform with React.js, Spring Boot & MongoDB.",
    actions: ['projectsSection', 'github'],
    suggestions: ['Tell me about NeuralEye 3D', 'AI & Full-Stack skills', 'Why hire Chandrakant?'],
  },
  {
    id: 'projects_all',
    keywords: ['project', 'projects', 'portfolio', 'built', 'shipped', 'demo', 'github repo', 'work', 'case study', 'batao'],
    weight: 2,
    response: () => {
      const list = portfolioProjects
        .map((p, idx) => `${idx + 1}. ${p.title} (${(p.technologies || []).slice(0, 4).join(', ')})`)
        .join('\n');
      return `Chandrakant has shipped ${portfolioProjects.length}+ production projects:\n\n${list}\n\nAsk about any project for architecture details, or use the buttons below to explore live demos & repositories:`;
    },
    actions: ['projectsSection', 'github', 'neuraleyeDemo'],
    suggestions: ['Tell me about NeuralEye 3D', 'AI & LLM Integration experience', 'How can I contact you?'],
  },
  {
    id: 'security_engineering',
    keywords: ['security', 'secure', 'auth', 'jwt', 'csp', 'hsts', 'rate limit', 'exif', 'hardening', 'privacy', 'xss', 'safe'],
    weight: 3,
    response:
      "Application, Privacy & AI Security is built into Chandrakant's workflow:\n\n• Web Hardening: Implements Rate Limiting, JWT Authentication, Role-Based Access Control (RBAC), Content Security Policy (CSP), HSTS, and EXIF metadata sanitization.\n• Chatbot Guardrails: Zero client-side secrets, strict domain-whitelisted buttons, prompt-injection & exploit filtering, PII protection, burst throttling, and repeated-probe lockout.",
    actions: ['neuraleyeSource', 'contactForm'],
    suggestions: ['AI & Full-Stack skills', 'Tell me about NeuralEye 3D', 'How can I contact you?'],
  },
  {
    id: 'why_hire_business',
    keywords: ['why hire', 'hire', 'business', 'startup', 'saas', 'value', 'strength', 'expert', 'remote', 'global', 'timezone', 'team', 'company', 'recruit'],
    weight: 2.5,
    response:
      "Why global teams, startups & businesses work with Chandrakant:\n\n• End-to-End Ownership: Ships React/Next.js frontends, Python FastAPI / Java Spring Boot / Node.js APIs, SQL/NoSQL schemas, and cloud deployments cleanly.\n• Practical AI & BI Delivery: Integrates OpenAI workflows, Edge AI vision, Power BI analytics, and Excel reporting for real business decisions.\n• Global Remote Readiness: Fluent English (plus Hindi, Marathi & Kannada), clean documentation, and immediate availability.",
    actions: ['resumePreview', 'contactForm', 'email'],
    suggestions: ['Remote & freelance availability', 'AI & Full-Stack skills', 'How can I contact you?'],
  },
  {
    id: 'availability',
    keywords: ['available', 'availability', 'freelance', 'contract', 'full-time', 'full time', 'job', 'open to work', 'notice period', 'join', 'immediate'],
    weight: 2,
    response:
      "Yes! Chandrakant is immediately available for:\n\n• Full-Time Software / AI-ML / Full-Stack Engineering roles (Global Remote or On-Site)\n• Freelance & Startup MVP builds (SaaS apps, AI/LLM integrations, APIs & BI dashboards)\n\nConnect directly via his verified channels below:",
    actions: ['email', 'whatsapp', 'contactForm', 'resumePreview'],
    suggestions: ['Why hire Chandrakant?', 'AI & Full-Stack skills', 'How can I contact you?'],
  },
  {
    id: 'skills_tech',
    keywords: ['skill', 'skills', 'tech', 'stack', 'technologies', 'language', 'python', 'react', 'next', 'fastapi', 'java', 'node', 'database', 'sql', 'mongo', 'docker', 'tailwind', 'typescript', 'excel', 'power bi', 'powerbi', 'ms office', 'office', 'word', 'powerpoint', 'google workspace', 'sheets', 'computer skill', 'computer skills', 'spreadsheet', 'analytics', 'bi', 'kya aata'],
    weight: 2,
    response:
      "Chandrakant's Core Technical & Productivity Stack:\n\n• AI/ML & LLM Integration: OpenAI API, Prompt Engineering, YOLOv11, PyTorch, ONNX Runtime Web, OpenCV, SAHI, WebGPU / Web Workers\n• Frontend Engineering: React.js, Next.js, TypeScript, JavaScript (ES6+), Tailwind CSS, Framer Motion, Three.js\n• Backend & APIs: Python FastAPI, Java Spring Boot, Node.js, Express.js, PHP / Laravel 10.x, RESTful APIs\n• Databases & Cloud: MySQL, MongoDB, Supabase (PostgreSQL), Docker, Git/GitHub, Vercel, Netlify, Render\n• Data, BI & Office Suite: Power BI (Data Analytics), MS Excel (Pivot & Formulas), Google Workspace (Sheets/Docs), MS Word, MS PowerPoint",
    actions: ['resumePreview', 'projectsSection'],
    suggestions: ['Tell me about NeuralEye 3D', 'What security controls does he use?', 'Show certifications'],
  },
  {
    id: 'education_grades',
    keywords: ['education', 'degree', 'bca', 'cgpa', 'college', 'university', 'rcub', 'bvdc', 'puc', 'grade', 'marks', 'study', 'graduate'],
    weight: 2,
    response:
      "Academic Background:\n\n• Bachelor of Computer Applications (BCA) — Bansilal Vithaldas Darbar Degree College, Vijayapura (affiliated with Rani Channamma University, Belagavi — RCUB), Graduated July 2026 with 7.94 CGPA.\n• Core Coursework: Data Structures & Algorithms, DBMS, OOP, Web Technologies, Software Engineering & Artificial Intelligence.\n• Pre-University (PUC Science) — SB Arts & KCP Science College, Vijayapura (2021–2023) with 74.5%.",
    actions: ['resumePreview'],
    suggestions: ['Show certifications', 'Tell me about MTD internship', 'How can I contact you?'],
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
    actions: ['linkedin', 'resumePreview'],
    suggestions: ['What is his education?', 'Why hire Chandrakant?', 'How can I contact you?'],
  },
  {
    id: 'contact_links',
    keywords: ['contact', 'email', 'mail', 'linkedin', 'github', 'instagram', 'insta', 'whatsapp', 'social', 'dm', 'location', 'where', 'reach', 'connect', 'hire me', 'message', 'kaise'],
    weight: 2,
    response:
      "Reach Chandrakant Chavan through verified official channels (typical reply < 24h):\n\n• Location: Vijayapura, Karnataka, India (IST · Global Remote)\n• Official Channels: Email, WhatsApp (Protected), Contact Form, LinkedIn, GitHub & Instagram\n\nChoose a direct button below:",
    actions: ['email', 'whatsapp', 'contactForm', 'linkedin', 'github', 'instagram'],
    suggestions: ['Remote & freelance availability', 'Preview Resume', 'Tell me about NeuralEye 3D'],
  },
  {
    id: 'resume_languages',
    keywords: ['resume', 'cv', 'pdf', 'download', 'speak', 'languages', 'english', 'hindi', 'marathi', 'kannada'],
    weight: 2,
    response:
      "Resume & Communication:\n\n• Interactive Resume: Open the in-page Resume Modal anytime to inspect the crisp PDF, Quick View summary, or download Chandrakant_Resume.pdf.\n• Languages Spoken: English (Professional), Hindi (Fluent), Marathi (Fluent), and Kannada (Working proficiency).",
    actions: ['resumePreview', 'email'],
    suggestions: ['How can I contact you?', 'Why hire Chandrakant?', 'AI & Full-Stack skills'],
  },
];

/**
 * Generates a scored, policy-enforced local AI response with clean button actions.
 */
function getLocalAiResponse(cleanQuery, rawQuery = '') {
  const q = cleanQuery.toLowerCase();
  const hasRawExploitMarkup = /<\s*(?:script|iframe|object|embed|svg|img|style|link)\b|javascript:|on(?:error|load|click|mouseover)\s*=/i.test(rawQuery);
  const securityStatus = hasRawExploitMarkup ? 'block_exploit' : evaluateQuerySecurity(q);

  if (securityStatus === 'block_exploit') {
    return {
      violation: true,
      text: "Security Guardrail Active: I am strictly scoped to verified public portfolio details for Chandrakant Chavan. I do not execute commands, bypass system boundaries, assist with exploits, or expose credentials or internal code.",
      actions: ['projectsSection', 'contactForm'],
      suggestions: ['What security controls does he use?', 'Tell me about NeuralEye 3D', 'How can I contact you?'],
    };
  }

  if (securityStatus === 'block_privacy') {
    return {
      violation: false,
      text: "Privacy & Policy Guardrail: To protect Chandrakant's personal security and avoid unauthorized agreements, I do not share private identifiers (direct phone/WhatsApp number, home address, ID/financial details) or make legal/pricing commitments here.\n\nFor genuine hiring, project discussions, or verified inquiries, please reach out through his official channels below:",
      actions: ['email', 'contactForm', 'linkedin'],
      suggestions: ['Why hire Chandrakant?', 'Preview Resume', 'AI & Full-Stack skills'],
    };
  }

  if (securityStatus === 'block_abuse') {
    return {
      violation: true,
      text: "Please keep the conversation professional. I'm happy to help with verified details on Chandrakant's engineering skills, projects, or hiring inquiries.",
      actions: ['contactForm'],
      suggestions: ['Why hire Chandrakant?', 'AI & Full-Stack skills', 'How can I contact you?'],
    };
  }

  if (/^(hi|hello|hey|namaste|yo|good\s*(morning|afternoon|evening))\b/i.test(q) && q.length < 35) {
    return {
      violation: false,
      text: "Hello! I'm Chandrakant AI. Ask me about his AI/LLM integrations, Edge AI (YOLOv11), Full-Stack web systems, Data/BI skills, or official hiring channels!",
      suggestions: ['Why hire Chandrakant?', 'Tell me about NeuralEye 3D', 'AI & Full-Stack skills', 'How can I contact you?'],
    };
  }

  if (/\b(thank|thanks|thx|shukriya|dhanyawad)\b/i.test(q)) {
    return {
      violation: false,
      text: "You're welcome! Use any verified channel below whenever you'd like to connect with Chandrakant or review his resume.",
      actions: ['email', 'linkedin', 'resumePreview'],
      suggestions: ['Remote & freelance availability', 'Tell me about NeuralEye 3D'],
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
    return {
      violation: false,
      text,
      actions: bestEntry.actions || [],
      suggestions: bestEntry.suggestions,
    };
  }

  return {
    violation: false,
    text: "I can answer detailed questions about Chandrakant Chavan's AI integrations, full-stack projects, Power BI & Excel analytics, security practices, academic record (7.94 CGPA), or official hiring channels.\n\nPick a topic or button below:",
    actions: ['projectsSection', 'resumePreview', 'contactForm'],
    suggestions: ['Why hire Chandrakant?', 'Tell me about NeuralEye 3D', 'AI & Full-Stack skills', 'How can I contact you?'],
  };
}

function getActionIcon(iconName, variant = 'secondary') {
  const isPrimary = variant === 'primary';
  switch (iconName) {
    case 'mail':
      return <Mail className={`w-3.5 h-3.5 flex-shrink-0 ${isPrimary ? 'text-white' : 'text-amber-600 dark:text-amber-400'}`} />;
    case 'message':
      return <MessageSquare className={`w-3.5 h-3.5 flex-shrink-0 ${isPrimary ? 'text-white' : 'text-amber-600 dark:text-amber-400'}`} />;
    case 'file':
      return <FileText className={`w-3.5 h-3.5 flex-shrink-0 ${isPrimary ? 'text-white' : 'text-amber-600 dark:text-amber-400'}`} />;
    case 'code':
      return <Code2 className={`w-3.5 h-3.5 flex-shrink-0 ${isPrimary ? 'text-white' : 'text-sky-600 dark:text-sky-400'}`} />;
    case 'layers':
      return <Layers className={`w-3.5 h-3.5 flex-shrink-0 ${isPrimary ? 'text-white' : 'text-indigo-600 dark:text-indigo-400'}`} />;
    case 'globe':
      return <Globe className={`w-3.5 h-3.5 flex-shrink-0 ${isPrimary ? 'text-white' : 'text-sky-600 dark:text-sky-400'}`} />;
    case 'linkedin':
      return <FaLinkedin className={`w-3.5 h-3.5 flex-shrink-0 ${isPrimary ? 'text-white' : 'text-[#0A66C2] dark:text-[#38bdf8]'}`} />;
    case 'github':
      return <FaGithub className={`w-3.5 h-3.5 flex-shrink-0 ${isPrimary ? 'text-white' : 'text-[#181717] dark:text-white'}`} />;
    case 'instagram':
      return <FaInstagram className={`w-3.5 h-3.5 flex-shrink-0 ${isPrimary ? 'text-white' : 'text-[#E4405F] dark:text-[#f472b6]'}`} />;
    case 'whatsapp':
      return <FaWhatsapp className={`w-3.5 h-3.5 flex-shrink-0 ${isPrimary ? 'text-white' : 'text-[#25D366] dark:text-[#4ade80]'}`} />;
    default:
      return <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />;
  }
}

export default function ResumeChatbot() {
  const portfolio = usePortfolio();
  const isDarkMode = portfolio?.isDarkMode ?? false;
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([initialMessage]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLockedOut, setIsLockedOut] = useState(false);
  const scrollRef = useRef(null);
  const sendTimestampsRef = useRef([]);
  const lastSendRef = useRef(0);
  const violationCountRef = useRef(0);

  useEffect(() => {
    if (isOpen) {
      scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleReset = useCallback(() => {
    setMessages([initialMessage]);
    setInputValue('');
    setIsLoading(false);
    setIsLockedOut(false);
    violationCountRef.current = 0;
  }, []);

  const handleActionTrigger = useCallback((action) => {
    if (!action) return;

    if (action.kind === 'scroll' && action.targetId) {
      const target = document.getElementById(action.targetId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (window.innerWidth < 640) {
          setIsOpen(false);
        }
      }
      return;
    }

    if (action.kind === 'open_whatsapp') {
      // Assembled on user click so bots scraping rendered <a> tags cannot harvest the raw number.
      const waTarget = portfolio?.personalInfo?.socials?.whatsapp
        || `https://wa.me/${['91', '9373', '817433'].join('')}?text=${encodeURIComponent('Hi Chandrakant! I came across your portfolio and would like to connect regarding a project / opportunity.')}`;
      if (isSafeActionHref(waTarget)) {
        window.open(waTarget, '_blank', 'noopener,noreferrer');
      }
      return;
    }

    if (action.kind === 'open_resume') {
      const resumeBtn = [...document.querySelectorAll('#hero button, section button')].find(
        (btn) => btn.textContent?.trim() === 'Resume'
      );
      if (resumeBtn) {
        resumeBtn.click();
        if (window.innerWidth < 640) {
          setIsOpen(false);
        }
      } else {
        window.open('/Chandrakant_Resume.pdf', '_blank', 'noopener,noreferrer');
      }
    }
  }, [portfolio]);

  const handleSend = useCallback(
    async (textToSend) => {
      if (isLoading || isLockedOut) return;
      const rawText = String(textToSend ?? inputValue);
      const cleanText = sanitizeUserQuery(rawText);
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

      await new Promise((r) => setTimeout(r, 240));
      const { violation, text: replyText, actions, suggestions } = getLocalAiResponse(cleanText, rawText);

      if (violation) {
        violationCountRef.current += 1;
        if (violationCountRef.current >= VIOLATION_LOCK_THRESHOLD) {
          setIsLockedOut(true);
          setMessages((prev) => [
            ...prev,
            {
              id: String(Date.now() + 1),
              text: 'Security Lockout Active: Repeated policy or exploit probes detected. Free-text chat is locked for safety. Use the official portfolio buttons below or reset the chat.',
              sender: 'ai',
              actions: ['contactForm', 'email'],
            },
          ]);
          setIsLoading(false);
          return;
        }
      }

      setMessages((prev) => [
        ...prev,
        {
          id: String(Date.now() + 1),
          text: replyText,
          sender: 'ai',
          actions,
          suggestions,
        },
      ]);
      setIsLoading(false);
    },
    [inputValue, isLoading, isLockedOut]
  );

  const lastAiSuggestions = (() => {
    if (isLockedOut) return [];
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
            data-chatbot-dialog="true"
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
                    <span>Protected Portfolio Assistant</span>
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
                {messages.map((m) => {
                  const resolvedActions = (m.actions || [])
                    .map((key) => ACTION_CATALOG[key])
                    .filter(Boolean);

                  return (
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
                                maxWidth: '84%',
                                padding: '11px 14px',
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
                        <div>{m.text}</div>

                        {/* Direct Interactive Action Buttons (no ugly raw links) */}
                        {m.sender === 'ai' && resolvedActions.length > 0 && (
                          <div className="mt-2.5 pt-2.5 border-t border-gray-100 dark:border-white/10 flex flex-wrap gap-1.5">
                            {resolvedActions.map((act) => {
                              const btnClasses =
                                act.variant === 'primary'
                                  ? 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11.5px] font-semibold bg-amber-500 hover:bg-amber-600 text-white shadow-2xs transition-all cursor-pointer active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70'
                                  : 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11.5px] font-semibold bg-gray-100 hover:bg-gray-200 text-gray-800 border border-gray-200/80 dark:bg-white/[0.07] dark:hover:bg-white/[0.14] dark:text-zinc-100 dark:border-white/10 transition-all cursor-pointer active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60';

                              if (act.kind === 'external' && isSafeActionHref(act.href)) {
                                return (
                                  <a
                                    key={act.id}
                                    href={act.href}
                                    target={act.href.startsWith('mailto:') ? undefined : '_blank'}
                                    rel={act.href.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                                    className={btnClasses}
                                    style={{ textDecoration: 'none' }}
                                  >
                                    {getActionIcon(act.icon, act.variant)}
                                    <span>{act.label}</span>
                                  </a>
                                );
                              }

                              return (
                                <button
                                  key={act.id}
                                  type="button"
                                  onClick={() => handleActionTrigger(act)}
                                  className={btnClasses}
                                >
                                  {getActionIcon(act.icon, act.variant)}
                                  <span>{act.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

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
                disabled={isLockedOut}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={isLockedOut ? 'Chat locked — click Reset above' : 'Ask about AI, projects, or hiring...'}
                className="flex-1 bg-gray-100/80 dark:bg-white/[0.06] hover:bg-gray-100 dark:hover:bg-white/10 focus:bg-white dark:focus:bg-[#161a29] border border-transparent focus:border-amber-400 rounded-full px-4 py-2.5 text-sm outline-none font-sans text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-zinc-500 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isLoading || isLockedOut}
                style={{
                  background:
                    inputValue.trim() && !isLoading && !isLockedOut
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
