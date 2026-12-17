import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  projects as initialProjects,
  skills as initialSkills,
  milestones as initialMilestones,
  certifications as initialCertifications,
  services as initialServices
} from '../data/portfolioData';

export const defaultPersonalInfo = {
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
  resumeUrl: "/Chandrakant_Resume.pdf",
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
};

const PortfolioContext = createContext(null);

export function PortfolioProvider({ children }) {
  const [personalInfo, setPersonalInfo] = useState(defaultPersonalInfo);
  const [projects, setProjects] = useState(initialProjects);
  const [skills, setSkills] = useState(initialSkills);
  const [certifications, setCertifications] = useState(initialCertifications);
  const [milestones, setMilestones] = useState(initialMilestones);
  const [services, setServices] = useState(initialServices);

  const [theme, setTheme] = useState({
    primaryColor: '#f59e0b',
    heroProfileSize: 500,
    heroProfileRatio: '720/1127',
    heroProfileRadius: 28,
    headingScale: 1.0
  });

  const [showHeroBadges, setShowHeroBadges] = useState(false);

  const [isDarkMode, setIsDarkMode] = useState(() => {
    try {
      const saved = localStorage.getItem('portfolio-theme-mode');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  const toggleDarkMode = () => setIsDarkMode((prev) => !prev);

  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
    try {
      localStorage.setItem('portfolio-theme-mode', isDarkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDarkMode]);

  // Dynamic CSS Variables injection
  useEffect(() => {
    if (theme) {
      document.documentElement.style.setProperty('--primary-theme-color', theme.primaryColor || '#f59e0b');
      document.documentElement.style.setProperty('--primary-color', theme.primaryColor || '#f59e0b');
      document.documentElement.style.setProperty('--hero-profile-size', `${theme.heroProfileSize && theme.heroProfileSize > 380 ? theme.heroProfileSize : 500}px`);
      document.documentElement.style.setProperty('--hero-profile-radius', `${theme.heroProfileRadius || 28}px`);
      document.documentElement.style.setProperty('--hero-profile-ratio', (theme.heroProfileRatio || '720/1127').replace('/', ' / '));
    }
  }, [theme]);

  const value = {
    personalInfo,
    setPersonalInfo,
    projects,
    setProjects,
    skills,
    setSkills,
    certifications,
    setCertifications,
    milestones,
    setMilestones,
    services,
    setServices,
    theme,
    setTheme,
    showHeroBadges,
    setShowHeroBadges,
    isDarkMode,
    setIsDarkMode,
    toggleDarkMode
  };

  return (
    <PortfolioContext.Provider value={value}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const context = useContext(PortfolioContext);
  if (!context) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return context;
}
