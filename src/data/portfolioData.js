import {
  Code,
  Cpu,
  Palette,
  Layers,
  Database,
  Terminal,
  Brain,
  Award,
  Briefcase,
  GraduationCap,
  Sparkles,
  ShieldCheck,
  Eye
} from 'lucide-react';

export const projects = [
  {
    id: "1",
    title: "NeuralEye 3D Intelligence — Real-Time Edge AI & Computer Vision Platform",
    description: "Architected a hybrid Edge AI platform integrating YOLOv11, ONNX Runtime Web, WebAssembly SIMD, WebGPU, and multi-threaded Web Workers for real-time browser-based object detection and continuous webcam inference.",
    type: "ai/ml",
    technologies: ["PyTorch", "YOLOv11", "ONNX", "FastAPI", "React.js", "OpenCV", "SAHI", "WebGPU"],
    image: "/Projects/NeuralEye 3D Intelligence — Real-Time Edge AI & Computer Vision Platform.webp",
    demoUrl: "https://neuraleye.vercel.app/",
    githubUrl: "https://github.com/chandrakant-chavan/NeuralEye-3D-Vision",
    highlights: [
      "Engineered computer vision pipelines using SAHI, OpenCV & coordinate transforms (35+ FPS, sub-30ms latency)",
      "Dual-engine inference combining client-side WebGPU/WASM with Python FastAPI backend",
      "Three.js-based 3D spatial visualization with real-time object localization and detection telemetry",
      "Application security controls including rate limiting, CSP, HSTS, and EXIF metadata sanitization"
    ],
    color: "#f59e0b"
  },
  {
    id: "portfolio-interactive",
    title: "Interactive Portfolio Website",
    description: "A modern portfolio website featuring interactive animations, smooth transition, and responsive design built with cutting-edge web technologies.",
    type: "web",
    technologies: ["React.js", "TypeScript", "Framer Motion", "Tailwind CSS"],
    image: "/Projects/Interactive Portfolio Website.webp",
    demoUrl: "https://chandrakantchavan-portfolio.vercel.app/",
    githubUrl: "https://github.com/chandrakant-chavan/Chandrakantchavan-portfolio",
    highlights: [
      "Engineered interactive UI with Framer Motion animations, 3D tilt effects, and real-time customizer",
      "Deployed on Vercel Edge Network with sub-second global loading speed and automated CI/CD",
      "Optimized performance with modern WebP images, responsive design, and accessible components",
      "Dynamic atmospheric rain FX toggle and multi-device interactive preview"
    ],
    color: "#eab308"
  },
  {
    id: "2",
    title: "Campus Helpdesk System",
    description: "A fully dynamic campus helpdesk ticketing system featuring role-based access control with segregated modules for Admin, Staff, and Students, complete with database-driven CRUD workflows.",
    type: "fullstack",
    technologies: ["PHP", "MySQL", "JavaScript", "HTML5", "CSS3", "CRUD Architecture"],
    image: "/Projects/Campus Helpdesk System.webp",
    demoUrl: "https://github.com/chandrakant-chavan",
    githubUrl: "https://github.com/chandrakant-chavan",
    highlights: [
      "Dynamic role-based access for separate Admin, Staff, and Student modules",
      "Implemented CRUD operations and database-driven workflows using PHP and MySQL",
      "Created a responsive, deployment-ready user interface",
      "Optimized query performance and role authentication"
    ],
    color: "#eab308"
  },
  {
    id: "4",
    title: "CrazyBoy Creative AI Prompts – AI Powered Prompt Generation Platform",
    description: "An AI-powered platform helping creators, designers, brands, educators, and students discover and create structured AI prompts with OpenAI image-to-prompt generation.",
    type: "web",
    technologies: ["TypeScript", "JavaScript", "PHP", "MySQL", "OpenAI API"],
    image: "/Projects/CrazyBoy Creative AI Prompts – AI Powered Prompt Generation Platform.webp",
    demoUrl: "https://crazyboy-prompts.site.je/",
    githubUrl: "https://github.com/chandrakant-chavan",
    highlights: [
      "AI-powered prompt discovery and structured generation workflows",
      "Integrated OpenAI API to generate descriptive text prompts from user-uploaded images",
      "On-demand prompt generation, copy-to-clipboard functionality, and prompt library management",
      "Live deployed web platform serving digital creators and students"
    ],
    color: "#f59e0b"
  },
  {
    id: "3",
    title: "FitForge – Gym & Home Workout Personal Trainer App",
    description: "A comprehensive fitness web application offering personalized workout routines for gym and home training, equipped with a motivation dashboard, daily activity tracking, and efficient schema management.",
    type: "fullstack",
    technologies: ["PHP", "MySQL", "JavaScript", "HTML5", "CSS3", "Data Analytics"],
    image: "/Projects/FitForge – Gym & Home Workout Personal Trainer App.webp",
    demoUrl: "https://github.com/chandrakant-chavan",
    githubUrl: "https://github.com/chandrakant-chavan",
    highlights: [
      "Personalized workout routines tailored for gym and home training",
      "Motivation dashboard and daily activity tracking to keep users consistent",
      "Designed MySQL schema to store user profiles, exercise plans, and progress history",
      "Mobile-first responsive interface with intuitive workout logs"
    ],
    color: "#f97316"
  },
  {
    id: "5",
    title: "EduFlow — Smart Student Enrollment System (MTD Internship)",
    description: "Full-stack student enrollment and registration workflow management platform built during internship at MTD Education, managing role-based access, automated approvals, student profiles, and database operations.",
    type: "fullstack",
    technologies: ["Java", "Spring Boot", "React.js", "JavaScript", "MongoDB", "REST APIs"],
    image: "/Projects/EduFlow — Smart Student Enrollment System (MTD Internship).webp",
    demoUrl: "https://github.com/chandrakant-chavan",
    githubUrl: "https://github.com/chandrakant-chavan",
    highlights: [
      "Developed full-stack web application modules using React.js and Spring Boot",
      "Integrated RESTful APIs to enable frontend-backend communication and database operations",
      "Handled backend services, debugging, and Git version control under mentor guidance",
      "Engineered automated student registration and status tracking workflows"
    ],
    color: "#dc2626"
  }
];

export const skills = [
  // Programming Languages (First)
  { name: "Python", purpose: "Backend & AI Scripting", level: 92, color: "#3776ab", category: "Programming" },
  { name: "Java", purpose: "Enterprise Backend", level: 90, color: "#ed8b00", category: "Programming" },
  { name: "C++", purpose: "High-Performance Systems", level: 88, color: "#00599c", category: "Programming" },
  { name: "C Language", purpose: "System Programming", level: 88, color: "#00599c", category: "Programming" },
  { name: "R Programming", purpose: "Statistical Computing", level: 85, color: "#276dc3", category: "Programming" },
  { name: "JavaScript (ES6+)", purpose: "Web Logic & Interactivity", level: 90, color: "#f7df1e", category: "Programming" },
  { name: "TypeScript", purpose: "Type-Safe Architecture", level: 86, color: "#3178c6", category: "Programming" },
  { name: "PHP", purpose: "Server-Side Web Dev", level: 88, color: "#777bb4", category: "Programming" },
  { name: "SQL", purpose: "Relational Queries", level: 88, color: "#e38c00", category: "Programming" },

  // Frontend Development (Second)
  { name: "React.js", purpose: "Component UI Engine", level: 92, color: "#61dafb", category: "Frontend" },
  { name: "Next.js", purpose: "SSR & Full-Stack React", level: 86, color: "#000000", category: "Frontend" },
  { name: "Three.js & 3D Web", purpose: "3D Graphics & WebGL", level: 84, color: "#000000", category: "Frontend" },
  { name: "Tailwind CSS", purpose: "Utility-First Styling", level: 92, color: "#06b6d4", category: "Frontend" },
  { name: "Framer Motion", purpose: "Fluid UI Animations", level: 88, color: "#0055ff", category: "Frontend" },
  { name: "HTML5", purpose: "Semantic Web Structure", level: 95, color: "#e34f26", category: "Frontend" },
  { name: "CSS3", purpose: "Responsive Web Layouts", level: 92, color: "#1572b6", category: "Frontend" },
  { name: "AJAX (XMLHttpRequest)", purpose: "Async Data Fetching", level: 88, color: "#005a9c", category: "Frontend" },
  { name: "Chart.js", purpose: "Interactive Visual Charts", level: 88, color: "#ff6384", category: "Frontend" },
  { name: "jsPDF", purpose: "Client PDF Generation", level: 85, color: "#ea580c", category: "Frontend" },
  { name: "Bootstrap Icons", purpose: "Vector UI Icons", level: 90, color: "#7952b3", category: "Frontend" },

  // AI/ML & Computer Vision (Third)
  { name: "Prompt Engineering", purpose: "Context Tuning", isPro: true, level: 94, color: "#10b981", category: "AI/ML" },
  { name: "YOLOv11", purpose: "Real-Time Object Detection", level: 92, color: "#00ffff", category: "AI/ML" },
  { name: "PyTorch", purpose: "Deep Learning Models", level: 92, color: "#ee4c2c", category: "AI/ML" },
  { name: "OpenCV", purpose: "Computer Vision & Filters", level: 90, color: "#5c3ee8", category: "AI/ML" },
  { name: "Data Analysis", purpose: "Analytics & EDA", level: 88, color: "#3b82f6", category: "AI/ML" },
  { name: "Data Preparation", purpose: "Data Pipeline", level: 88, color: "#059669", category: "AI/ML" },
  { name: "Pandas", purpose: "Data Manipulation", level: 90, color: "#150458", category: "AI/ML" },
  { name: "NumPy", purpose: "Numerical Arrays", level: 90, color: "#013243", category: "AI/ML" },
  { name: "ONNX Runtime Web", purpose: "Browser Model Inference", level: 86, color: "#005ced", category: "AI/ML" },
  { name: "SAHI (Slicing Aided Inference)", purpose: "Small Object Detection", level: 85, color: "#10b981", category: "AI/ML" },
  { name: "WebWorker Inference", purpose: "Browser ML", level: 88, color: "#f59e0b", category: "AI/ML" },

  // Backend Development
  { name: "FastAPI", purpose: "High-Speed Python APIs", level: 90, color: "#009688", category: "Backend" },
  { name: "Node.js", purpose: "Async Server Runtime", level: 86, color: "#339933", category: "Backend" },
  { name: "Express.js", purpose: "REST API Microservices", level: 84, color: "#000000", category: "Backend" },
  { name: "Spring Boot", purpose: "Enterprise Java Services", level: 88, color: "#6db33f", category: "Backend" },
  { name: "Laravel 10.x", purpose: "Full-Stack PHP Framework", level: 88, color: "#ff2d20", category: "Backend" },
  { name: "Nodemailer", purpose: "SMTP Mailer", level: 86, color: "#22c55e", category: "Backend" },
  { name: "JSON", purpose: "Structured Data Exchange", level: 92, color: "#f59e0b", category: "Backend" },
  { name: "RESTful APIs", purpose: "API Endpoint Integration", level: 92, color: "#009688", category: "Backend" },
  { name: "Hybrid AI Architecture", purpose: "Edge + Cloud Inference", level: 88, color: "#f59e0b", category: "Backend" },

  // Databases
  { name: "MySQL", purpose: "Relational Database", level: 90, color: "#4479a1", category: "Databases" },
  { name: "MongoDB", purpose: "NoSQL Document Store", level: 86, color: "#47a248", category: "Databases" },
  { name: "Supabase (PostgreSQL)", purpose: "Cloud Postgres & Auth", level: 85, color: "#3ecf8e", category: "Databases" },

  // Cloud Deployment & Hosting Platforms
  { name: "Vercel", purpose: "Frontend Cloud & Edge CDN", level: 92, color: "#000000", category: "Deployment" },
  { name: "Netlify", purpose: "JAMstack & Automated CI/CD", level: 90, color: "#00c7b7", category: "Deployment" },
  { name: "Render", purpose: "Full-Stack Cloud Hosting", level: 88, color: "#46e3b7", category: "Deployment" },
  { name: "InfinityFree", purpose: "PHP & MySQL Web Hosting", level: 85, color: "#0e6efd", category: "Deployment" },

  // Cloud, DevOps & Tools
  { name: "VS Code", purpose: "IDE Environment", level: 94, color: "#007acc", category: "Tools" },
  { name: "Composer", purpose: "PHP Packages", level: 88, color: "#885630", category: "Tools" },
  { name: "XAMPP / WAMP", purpose: "Local Web Stack", level: 88, color: "#fb7a24", category: "Tools" },
  { name: "Power BI", purpose: "Business Intelligence & Analytics", level: 88, color: "#f2c811", category: "Tools" },
  { name: "MS Excel", purpose: "Spreadsheets, Formulas & Pivot Tables", level: 90, color: "#107c41", category: "Tools" },
  { name: "Google Workspace", purpose: "Sheets, Docs & Cloud Collaboration", level: 90, color: "#4285f4", category: "Tools" },
  { name: "MS Word", purpose: "Documentation", level: 92, color: "#2b579a", category: "Tools" },
  { name: "MS PowerPoint", purpose: "Presentations", level: 90, color: "#d24726", category: "Tools" },
  { name: "Git & GitHub", purpose: "Version Control", level: 90, color: "#f05032", category: "Tools" },
  { name: "Docker", purpose: "Containerization", level: 84, color: "#2496ed", category: "Tools" },
  { name: "Vite", purpose: "Next-Gen Build Tool", level: 90, color: "#646cff", category: "Tools" },
  { name: "Postman", purpose: "API Testing & Mocking", level: 88, color: "#ff6c37", category: "Tools" },
  { name: "Web Workers (Multi-Threading)", purpose: "Background Processing", level: 86, color: "#8b5cf6", category: "Tools" },
  { name: "Application Security (JWT, CSP, HSTS)", purpose: "Security Hardening", level: 88, color: "#10b981", category: "Tools" }
];

export const milestones = [
  {
    year: "2021 – 2023",
    title: "Pre-University Course (PUC) — Science",
    description: "Completed PUC Science at SB Arts & KCP Science College, Vijayapura with 74.5% aggregate, building strong analytical and mathematical fundamentals.",
    color: "milestone-yellow",
    align: "left"
  },
  {
    year: "2023 – 2026",
    title: "Bachelor of Computer Applications (BCA)",
    description: "Graduated July 2026 from Bansilal Vithaldas Darbar Degree College, Vijayapura (affiliated with Rani Channamma University, RCUB) with a strong 7.94 CGPA. Mastered Data Structures, DBMS, Web Technologies, Software Engineering, OOP, and AI.",
    color: "milestone-amber",
    align: "right"
  },
  {
    year: "Jan 2026 – Feb 2026",
    title: "Java Full Stack Intern — MTD, Mysuru",
    description: "Developed full-stack web application modules using React.js, Spring Boot, and MongoDB. Integrated RESTful APIs to enable communication and database operations, and performed debugging and Git version control under mentor guidance.",
    color: "milestone-orange",
    align: "left"
  },
  {
    year: "Nov 2026 – Present",
    title: "AI/ML Engineer — NeuralEye 3D Intelligence",
    description: "Architected a hybrid Edge AI platform integrating YOLOv11, ONNX Runtime Web, WebAssembly SIMD, WebGPU, and multi-threaded Web Workers for real-time 35+ FPS object detection with Python FastAPI dual-engine inference.",
    color: "milestone-amber",
    align: "right"
  }
];

export const certifications = [
  {
    id: "1",
    title: "AI Fundamentals - Foundations for Understanding AI",
    issuer: "IBM SkillsBuild",
    year: "2026",
    badge: "🤖",
    image: "/Certificates/AI Fundamentals - Foundation for Understanding AI.jpg",
    link: "#"
  },
  {
    id: "2",
    title: "Google Play Store Listing Certificate",
    issuer: "Google",
    year: "2026",
    badge: "📱",
    image: "/Certificates/Google Play Store Listing Certificate.jpg",
    link: "#"
  },
  {
    id: "3",
    title: "Java Full Stack Internship",
    issuer: "Mysuru Trainers & Developers (MTD)",
    year: "2026",
    badge: "☕",
    image: "/Certificates/Java Full Stack Intership.jpg",
    link: "#"
  },
  {
    id: "4",
    title: "Basics of Python (CR641)",
    issuer: "uniathêna - CIQ, UK",
    year: "2026",
    badge: "🐍",
    image: "/Certificates/Basics of Python (CR641).jpg",
    link: "#"
  },
  {
    id: "5",
    title: "Google Ads Video Certification",
    issuer: "Google",
    year: "2026",
    badge: "🎯",
    image: "/Certificates/Google Ads Video Certification.jpg",
    link: "#"
  },
  {
    id: "6",
    title: "Basics of Artificial Intelligence (CR1271)",
    issuer: "uniathêna - CIQ, UK",
    year: "2026",
    badge: "⚡",
    image: "/Certificates/Basic of Artificial Intelligence (CR1271).jpg",
    link: "#"
  },
  {
    id: "7",
    title: "Business Analytics Certificate",
    issuer: "GUVI | HCL",
    year: "2026",
    badge: "📈",
    image: "/Certificates/Business Analytics Certificate.jpg",
    link: "#"
  },
  {
    id: "8",
    title: "Mastering Power BI - Data Analytics",
    issuer: "PHN TECHNOLOGY Pvt. Ltd.",
    year: "2026",
    badge: "📊",
    image: "/Certificates/Mastering Power BI -  Data Analytics.jpg",
    link: "#"
  }
];

export const services = [
  {
    id: "1",
    title: "Full-Stack Web Development",
    description: "End-to-end web applications built with React, Node.js, Flask, and modern databases — deployed and production-ready.",
    icon: "Code",
    features: ["React & Next.js", "Flask / Node.js APIs", "MongoDB & PostgreSQL", "JWT Auth & Supabase"],
    color: "#f59e0b",
    gradient: "from-amber-500 to-yellow-500"
  },
  {
    id: "2",
    title: "AI / ML Development",
    description: "Machine learning models and intelligent features using TensorFlow, Keras, and Python — from training to deployment.",
    icon: "Zap",
    features: ["TensorFlow & Keras", "Computer Vision (MobileNetV2)", "NLP & Classification", "Flask-based ML APIs"],
    color: "#eab308",
    gradient: "from-yellow-500 to-amber-500"
  },
  {
    id: "3",
    title: "UI/UX Design & Frontend",
    description: "Beautiful, pixel-perfect interfaces with smooth animations using React, Tailwind CSS, and Framer Motion.",
    icon: "Palette",
    features: ["React & TypeScript", "Tailwind CSS", "Framer Motion", "Responsive Design"],
    color: "#fbbf24",
    gradient: "from-amber-400 to-yellow-500"
  },
  {
    id: "4",
    title: "Edge AI & Real-Time Computer Vision",
    description: "Browser-based and cloud-hybrid Edge AI applications integrating YOLOv11, ONNX Runtime Web, SAHI, and OpenCV for high-speed object detection at 35+ FPS.",
    icon: "Brain",
    features: ["YOLOv11 & PyTorch Models", "ONNX Runtime Web & WebGPU", "SAHI High-Res Image Slicing", "Continuous Live Webcam Telemetry"],
    color: "#f59e0b",
    gradient: "from-amber-500 to-yellow-500"
  },
  {
    id: "5",
    title: "FastAPI & Python Backend Architecture",
    description: "High-throughput asynchronous microservices and dual-engine AI inference backends engineered with Python, FastAPI, and Spring Boot.",
    icon: "Terminal",
    features: ["Python FastAPI Microservices", "Spring Boot Enterprise APIs", "Asynchronous Video Streaming", "JWT & Application Security (CSP/HSTS)"],
    color: "#009688",
    gradient: "from-emerald-500 to-teal-500"
  },
  {
    id: "6",
    title: "Database Design & Optimization",
    description: "Structured schema design and query optimization for high-concurrency databases using MySQL, MongoDB, and Supabase (PostgreSQL).",
    icon: "Database",
    features: ["Normalized MySQL Schemas", "MongoDB Document Stores", "Supabase PostgreSQL Setup", "CRUD & Transaction Optimization"],
    color: "#f97316",
    gradient: "from-orange-500 to-amber-500"
  }
];
