export const initialDefaultState = {
  theme: {
    primaryColor: '#f59e0b',
    secondaryColor: '#d97706',
    accentColor: '#fbbf24',
    fontFamily: 'Inter',
    headingScale: 1.0,
    bodyFontSize: 16,
    heroProfileSize: 500,
    heroProfileRatio: '720/1127',
    heroProfileRadius: 28,
    heroProfileShadow: 20,
    heroProfileGlow: true,
    projectCardRatio: '16/9',
    projectCardRadius: 24,
    showRainEffect: true
  },
  personalInfo: {
    name: "CHANDRAKANT",
    lastName: "CHAVAN",
    brandName: "Chandrakant",
    roleTitle: "AI/ML Engineer | Full-Stack Software Developer",
    statusText: "Available for freelance & full-time",
    email: "chandrakant150805@gmail.com",
    phone: "+91 9373817433",
    location: "Vijayapura, Karnataka, India",
    bio: "Full-Stack Developer & AI/ML Engineer. Building digital experiences that solve real-world problems with cutting-edge technology.",
    profileImage: "/profile.webp",
    logoImage: "/clogo.webp",
    resumeUrl: "/resume.pdf",
    typewriterTexts: [
      "AI/ML Engineer",
      "Full-Stack Developer",
      "UI/UX Designer",
      "Creative Developer",
      "Problem Solver"
    ],
    stats: [
      { number: "6+", label: "Deployed Projects", color: "#f59e0b" },
      { number: "2", label: "Internships Completed", color: "#8b5cf6" },
      { number: "BCA", label: "Graduate 2023–2026", color: "#059669", isBca: true },
      { number: "8+", label: "Certifications", color: "#f97316" }
    ],
    languages: [
      { name: "English", level: "Professional" },
      { name: "Hindi", level: "Fluent" },
      { name: "Kannada", level: "Basic / Working" },
      { name: "Marathi", level: "Fluent / Conversational" }
    ],
    socials: {
      github: "https://github.com/chandrakant-chavan",
      linkedin: "https://www.linkedin.com/in/chandrakant-chavan-5572563b3",
      whatsapp: "https://wa.me/919373817433?text=Hi%20Chandrakant!%20I%20came%20across%20your%20portfolio%20and%20would%20like%20to%20connect%20regarding%20a%20project%20%2F%20opportunity.",
      facebook: "https://facebook.com/",
      instagram: "https://www.instagram.com/c_4_crazyboy"
    }
  },
  projects: [
    {
      id: "1",
      title: "NeuralEye 3D Intelligence — Real-Time Edge AI & Computer Vision Platform",
      description: "Architected a hybrid Edge AI platform integrating YOLOv11, ONNX Runtime Web, WebAssembly SIMD, WebGPU, and multi-threaded Web Workers for real-time browser-based object detection and continuous webcam inference.",
      type: "fullstack",
      technologies: ["PyTorch", "YOLOv11", "ONNX", "FastAPI", "React.js", "OpenCV", "SAHI", "WebGPU"],
      highlights: [
        "Engineered computer vision pipelines using SAHI, OpenCV & coordinate transforms (35+ FPS, sub-30ms latency)",
        "Dual-engine inference combining client-side WebGPU/WASM with Python FastAPI backend",
        "Three.js-based 3D spatial visualization with real-time object localization and detection telemetry",
        "Application security controls including rate limiting, CSP, HSTS, and EXIF metadata sanitization"
      ],
      image: "/ai-architecture-generator.webp",
      demoUrl: "https://github.com/chandrakant-chavan",
      githubUrl: "https://github.com/chandrakant-chavan",
      color: "#f59e0b"
    },
    {
      id: "portfolio-interactive",
      title: "Interactive Portfolio Website",
      description: "A modern portfolio website featuring interactive animations, smooth transition, and responsive design built with cutting-edge web technologies.",
      type: "web",
      technologies: ["React.js", "TypeScript", "Framer Motion", "Tailwind CSS"],
      highlights: [
        "Engineered interactive UI with Framer Motion animations, 3D tilt effects, and real-time customizer",
        "Built dedicated executive Studio Admin panel with instant localStorage & cloud config sync",
        "Optimized performance with modern WebP images, responsive design, and accessible components",
        "Dynamic weather FX toggle and multi-device interactive preview"
      ],
      image: "/profile.webp",
      demoUrl: "https://github.com/chandrakant-chavan",
      githubUrl: "https://github.com/chandrakant-chavan",
      color: "#eab308"
    },
    {
      id: "4",
      title: "CrazyBoy Creative AI Prompts – AI Powered Prompt Generation Platform",
      description: "An AI-powered platform helping creators, designers, brands, educators, and students discover and create structured AI prompts with OpenAI image-to-prompt generation.",
      type: "web",
      technologies: ["TypeScript", "JavaScript", "PHP", "MySQL", "OpenAI API"],
      highlights: [
        "AI-powered prompt discovery and structured prompt generation workflows",
        "Integrated OpenAI API to generate descriptive text prompts from user-uploaded images",
        "On-demand prompt generation, copy-to-clipboard functionality, and prompt library management",
        "Live deployed web platform serving digital creators and students"
      ],
      image: "/portfolio-website.webp",
      demoUrl: "https://crazyboy-prompts.site.je/",
      githubUrl: "https://github.com/chandrakant-chavan",
      color: "#f59e0b"
    },
    {
      id: "3",
      title: "FitForge – Gym & Home Workout Personal Trainer App",
      description: "A comprehensive fitness web application offering personalized workout routines for gym and home training, equipped with a motivation dashboard, daily activity tracking, and efficient schema management.",
      type: "fullstack",
      technologies: ["PHP", "MySQL", "JavaScript", "HTML5", "CSS3", "Data Analytics"],
      highlights: [
        "Personalized workout routines tailored for gym and home training",
        "Motivation dashboard and daily activity tracking to keep users consistent",
        "Designed MySQL schema to store user profiles, exercise plans, and progress history",
        "Mobile-first responsive interface with intuitive workout logs"
      ],
      image: "/detect-fruit-vegetable.webp",
      demoUrl: "https://github.com/chandrakant-chavan",
      githubUrl: "https://github.com/chandrakant-chavan",
      color: "#f97316"
    },
    {
      id: "2",
      title: "Campus Helpdesk System",
      description: "A fully dynamic campus helpdesk ticketing system featuring role-based access control with segregated modules for Admin, Staff, and Students, complete with database-driven CRUD workflows.",
      type: "web",
      technologies: ["PHP", "MySQL", "JavaScript", "HTML5", "CSS3", "CRUD Architecture"],
      highlights: [
        "Role-based access control for separate Admin, Staff, and Student modules",
        "Implemented CRUD operations and database-driven workflows using PHP and MySQL",
        "Created a responsive, deployment-ready user interface",
        "Optimized query performance and role authentication"
      ],
      image: "/restaurant-hero.webp",
      demoUrl: "https://github.com/chandrakant-chavan",
      githubUrl: "https://github.com/chandrakant-chavan",
      color: "#eab308"
    },
    {
      id: "5",
      title: "EduFlow — Smart Student Enrollment System (MTD Internship)",
      description: "Full-stack student enrollment and registration workflow management platform built during internship at MTD Education, managing role-based access, automated approvals, student profiles, and database operations.",
      type: "fullstack",
      technologies: ["Java", "Spring Boot", "React.js", "JavaScript", "MongoDB", "REST APIs"],
      highlights: [
        "Developed full-stack web application modules using React.js and Spring Boot",
        "Integrated RESTful APIs to enable frontend-backend communication and database operations",
        "Handled backend services, debugging, and Git version control under mentor guidance",
        "Engineered automated student registration and status tracking workflows"
      ],
      image: "/casesight-new.webp",
      demoUrl: "https://github.com/chandrakant-chavan",
      githubUrl: "https://github.com/chandrakant-chavan",
      color: "#dc2626"
    }
  ],
  certifications: [
    {
      id: "cert-1",
      title: "AI Fundamentals - Foundations for Understanding AI",
      issuer: "IBM SkillsBuild",
      year: "2026",
      badge: "🤖",
      image: "/cirtificats/IBM - Introduction to Inferential and Descriptive Statistics.webp",
      link: "#"
    },
    {
      id: "cert-2",
      title: "Mastering Power BI - Data Analytics",
      issuer: "PHN TECHNOLOGY Pvt. Ltd.",
      year: "2026",
      badge: "📊",
      image: "/cirtificats/IBM - Data Classification.webp",
      link: "#"
    },
    {
      id: "cert-3",
      title: "Java Full Stack Internship",
      issuer: "Mysuru Trainers & Developers (MTD)",
      year: "2026",
      badge: "☕",
      image: "/cirtificats/Java Full Stack Internship – ReactJS, Spring Boot & MongoDB — MTD, Mysuru.webp",
      link: "#"
    },
    {
      id: "cert-4",
      title: "Google Ads Video Certification",
      issuer: "Google",
      year: "2026",
      badge: "🎯",
      image: "/cirtificats/Certificate of Appreciation — DevTown, dated 20 March 2024..webp",
      link: "#"
    },
    {
      id: "cert-5",
      title: "Basics of Artificial Intelligence (CR1271)",
      issuer: "uniathêna - CIQ, UK",
      year: "2026",
      badge: "⚡",
      image: "/cirtificats/Oracle Certified Foundations Associate Agentic AI Certified Foundations Associate.webp",
      link: "#"
    },
    {
      id: "cert-6",
      title: "Google Play Store Listing Certificate",
      issuer: "Google",
      year: "2026",
      badge: "📱",
      image: "/cirtificats/JavaScript & React.JS from A to Z  Certificate of Completion  DevTownAWS Community Builders..webp",
      link: "#"
    },
    {
      id: "cert-7",
      title: "Business Analytics Certificate",
      issuer: "GUVI | HCL",
      year: "2026",
      badge: "📈",
      image: "/cirtificats/GenAI Powered Data Analytics Job Simulation Tata Forage.webp",
      link: "#"
    },
    {
      id: "cert-8",
      title: "Basics of Python (CR641)",
      issuer: "uniathêna - CIQ, UK",
      year: "2026",
      badge: "🐍",
      image: "/cirtificats/PG-DCA Diploma in Computer Application — IACT.webp",
      link: "#"
    }
  ],
  skills: [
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

    // Cloud, DevOps & Tools
    { name: "VS Code", purpose: "IDE Environment", level: 94, color: "#007acc", category: "Tools" },
    { name: "Composer", purpose: "PHP Packages", level: 88, color: "#885630", category: "Tools" },
    { name: "XAMPP / WAMP", purpose: "Local Web Stack", level: 88, color: "#fb7a24", category: "Tools" },
    { name: "MS Excel", purpose: "Spreadsheets", level: 90, color: "#107c41", category: "Tools" },
    { name: "MS Word", purpose: "Documentation", level: 92, color: "#2b579a", category: "Tools" },
    { name: "MS PowerPoint", purpose: "Presentations", level: 90, color: "#d24726", category: "Tools" },
    { name: "Git & GitHub", purpose: "Version Control", level: 90, color: "#f05032", category: "Tools" },
    { name: "Docker", purpose: "Containerization", level: 84, color: "#2496ed", category: "Tools" },
    { name: "Vite", purpose: "Next-Gen Build Tool", level: 90, color: "#646cff", category: "Tools" },
    { name: "Postman", purpose: "API Testing & Mocking", level: 88, color: "#ff6c37", category: "Tools" },
    { name: "Web Workers (Multi-Threading)", purpose: "Background Processing", level: 86, color: "#8b5cf6", category: "Tools" },
    { name: "Application Security (JWT, CSP, HSTS)", purpose: "Security Hardening", level: 88, color: "#10b981", category: "Tools" }
  ],
  services: [
    {
      id: "1",
      title: "Full-Stack Web Development",
      description: "End-to-end web applications built with React, Node.js, Flask, and modern databases — deployed and production-ready.",
      features: "React & Next.js, Flask / Node.js APIs, MongoDB & PostgreSQL, JWT Auth & Supabase",
      color: "#f59e0b"
    },
    {
      id: "2",
      title: "AI / ML Development",
      description: "Machine learning models and intelligent features using TensorFlow, Keras, and Python — from training to deployment.",
      features: "TensorFlow & Keras, Computer Vision (MobileNetV2), NLP & Classification, Flask-based ML APIs",
      color: "#eab308"
    },
    {
      id: "3",
      title: "UI/UX Design & Frontend",
      description: "Beautiful, pixel-perfect interfaces with smooth animations using React, Tailwind CSS, and Framer Motion.",
      features: "React & TypeScript, Tailwind CSS, Framer Motion, Responsive Design",
      color: "#fbbf24"
    },
    {
      id: "4",
      title: "Edge AI & Real-Time Computer Vision",
      description: "Browser-based and cloud-hybrid Edge AI applications integrating YOLOv11, ONNX Runtime Web, SAHI, and OpenCV for high-speed object detection at 35+ FPS.",
      features: "YOLOv11 & PyTorch Models, ONNX Runtime Web & WebGPU, SAHI High-Res Image Slicing, Continuous Live Webcam Telemetry",
      color: "#f59e0b"
    },
    {
      id: "5",
      title: "FastAPI & Python Backend Architecture",
      description: "High-throughput asynchronous microservices and dual-engine AI inference backends engineered with Python, FastAPI, and Spring Boot.",
      features: "Python FastAPI Microservices, Spring Boot Enterprise APIs, Asynchronous Video Streaming, JWT & Application Security (CSP/HSTS)",
      color: "#009688"
    },
    {
      id: "6",
      title: "Database Design & Optimization",
      description: "Structured schema design and query optimization for high-concurrency databases using MySQL, MongoDB, and Supabase (PostgreSQL).",
      features: "Normalized MySQL Schemas, MongoDB Document Stores, Supabase PostgreSQL Setup, CRUD & Transaction Optimization",
      color: "#f97316"
    }
  ],
  chatbot: {
    botName: "Chandrakant AI",
    statusText: "Instant AI Assistant",
    welcomeMessage: "Hi! I'm Chandrakant's AI Assistant. Ask me anything about his Edge AI, Computer Vision, or Full-Stack projects!",
    suggestedQuestions: [
      "Tell me about NeuralEye 3D Intelligence",
      "What AI & Full-Stack technologies do you use?",
      "Are you available for full-time or freelance?",
      "How can I contact you?"
    ]
  },
  mediaAssets: [
    { id: "asset-1", name: "Profile Photo (Primary)", path: "/profile.webp", category: "Profile" },
    { id: "asset-2", name: "Profile Photo (High-Res)", path: "/profile.png", category: "Profile" },
    { id: "asset-3", name: "Navbar Brand Logo", path: "/clogo.webp", category: "Logo" },
    { id: "asset-4", name: "NeuralEye 3D Intelligence Screenshot", path: "/ai-architecture-generator.webp", category: "Projects" },
    { id: "asset-5", name: "EduFlow Enrollment Screenshot", path: "/casesight-new.webp", category: "Projects" },
    { id: "asset-6", name: "CrazyBoy Prompts Screenshot", path: "/portfolio-website.webp", category: "Projects" },
    { id: "asset-7", name: "Campus Helpdesk Screenshot", path: "/restaurant-hero.webp", category: "Projects" },
    { id: "asset-8", name: "FitForge Workout Screenshot", path: "/detect-fruit-vegetable.webp", category: "Projects" },
    { id: "asset-9", name: "CyberGuard Platform Screenshot", path: "/cyberguard-platform.webp", category: "Projects" },
    { id: "asset-10", name: "MediGu Healthcare Screenshot", path: "/medigu.webp", category: "Projects" },
    { id: "asset-11", name: "HeavyDuty Parts Screenshot", path: "/heavydutyparts-shop.webp", category: "Projects" },
    { id: "asset-12", name: "IBM AI Fundamentals Certificate", path: "/cirtificats/IBM - Introduction to Inferential and Descriptive Statistics.webp", category: "Certificates" },
    { id: "asset-13", name: "Java Full Stack Internship — MTD", path: "/cirtificats/Java Full Stack Internship – ReactJS, Spring Boot & MongoDB — MTD, Mysuru.webp", category: "Certificates" },
    { id: "asset-14", name: "Oracle Agentic AI Certified Associate", path: "/cirtificats/Oracle Certified Foundations Associate Agentic AI Certified Foundations Associate.webp", category: "Certificates" },
    { id: "asset-15", name: "Cybersecurity Analyst — Tata Forage", path: "/cirtificats/Cybersecurity Analyst Job Simulation Tata  Forage.webp", category: "Certificates" },
    { id: "asset-16", name: "GenAI Data Analytics — Tata Forage", path: "/cirtificats/GenAI Powered Data Analytics Job Simulation Tata Forage.webp", category: "Certificates" },
    { id: "asset-17", name: "PHN Power BI Certificate", path: "/cirtificats/IBM - Data Classification.webp", category: "Certificates" },
    { id: "asset-18", name: "Google Ads Video Certificate", path: "/cirtificats/Certificate of Appreciation — DevTown, dated 20 March 2024..webp", category: "Certificates" },
    { id: "asset-19", name: "Google Play Store Certificate", path: "/cirtificats/JavaScript & React.JS from A to Z  Certificate of Completion  DevTownAWS Community Builders..webp", category: "Certificates" },
    { id: "asset-20", name: "Python Certificate — CIQ UK", path: "/cirtificats/PG-DCA Diploma in Computer Application — IACT.webp", category: "Certificates" },
    { id: "asset-21", name: "AI Chatbot Avatar (Robot 3D)", path: "/chatbot-160.webp", category: "Chatbot" }
  ]
};
