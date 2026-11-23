import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  projects as initialProjects,
  skills as initialSkills,
  milestones as initialMilestones,
  certifications as initialCertifications,
  services as initialServices
} from '../data/portfolioData';

const STORAGE_KEY = 'chandrakant_portfolio_data_v17';

const defaultPersonalInfo = {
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
};

const PortfolioContext = createContext(null);

const portfolioBroadcast = typeof window !== 'undefined' && 'BroadcastChannel' in window
  ? new BroadcastChannel('chandrakant_portfolio_broadcast')
  : null;

export function PortfolioProvider({ children }) {
  const [personalInfo, setPersonalInfo] = useState(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_profile`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.profileImage && (parsed.profileImage.includes('chatbot') || parsed.profileImage === '/chatbot-160.webp')) {
          parsed.profileImage = defaultPersonalInfo.profileImage;
        }
        if (parsed.logoImage && (parsed.logoImage === '/logo-small.webp' || !parsed.logoImage.includes('clogo'))) {
          parsed.logoImage = '/clogo.webp';
        } else if (!parsed.logoImage) {
          parsed.logoImage = '/clogo.webp';
        }
        parsed.typewriterTexts = defaultPersonalInfo.typewriterTexts;
        if (parsed.languages) {
          parsed.languages = parsed.languages.map((l) =>
            l.name?.toLowerCase() === 'kannada' ? { ...l, level: "Basic / Working" } : l
          );
        } else {
          parsed.languages = defaultPersonalInfo.languages;
        }
        if (parsed.stats) {
          parsed.stats = parsed.stats.map((s, idx) => {
            if (idx === 0 || s.label?.toLowerCase().includes('project')) return { ...s, number: "6+", label: "Deployed Projects" };
            if (idx === 1 || s.label?.toLowerCase().includes('internship')) return { ...s, number: "2", label: "Internships Completed" };
            if (idx === 2 || s.label?.toLowerCase().includes('bca') || s.isBca) return { ...s, number: "BCA", label: "Graduate 2023–2026", isBca: true };
            if (idx === 3 || s.label?.toLowerCase().includes('certificat')) return { ...s, number: "8+", label: "Certifications" };
            return s;
          });
        }
        return parsed;
      }
      return defaultPersonalInfo;
    } catch {
      return defaultPersonalInfo;
    }
  });

  const [projects, setProjects] = useState(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_projects`) || localStorage.getItem('chandrakant_portfolio_data_v2_projects');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const hasInteractivePortfolio = parsed.some(p =>
            p.title?.toLowerCase().includes('interactive portfolio') ||
            p.id === 'portfolio-interactive' ||
            p.title === 'Interactive Portfolio Website'
          );
          if (!hasInteractivePortfolio) {
            const portfolioProj = initialProjects.find(p => p.title.includes('Interactive Portfolio'));
            if (portfolioProj) {
              parsed.splice(1, 0, portfolioProj);
            }
          }
          return parsed;
        }
      }
      return initialProjects;
    } catch {
      return initialProjects;
    }
  });

  const [skills, setSkills] = useState(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_skills`);
      return saved ? JSON.parse(saved) : initialSkills;
    } catch {
      return initialSkills;
    }
  });

  const [certifications, setCertifications] = useState(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_certifications`);
      return saved ? JSON.parse(saved) : initialCertifications;
    } catch {
      return initialCertifications;
    }
  });

  const [milestones, setMilestones] = useState(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_milestones`);
      return saved ? JSON.parse(saved) : initialMilestones;
    } catch {
      return initialMilestones;
    }
  });

  const [services, setServices] = useState(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_services`);
      return saved ? JSON.parse(saved) : initialServices;
    } catch {
      return initialServices;
    }
  });

  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('chandrakant_portfolio_theme');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (!parsed.heroProfileSize || parsed.heroProfileSize <= 380) {
          parsed.heroProfileSize = 500;
        }
        return parsed;
      }
      return {
        primaryColor: '#f59e0b',
        heroProfileSize: 500,
        heroProfileRatio: '720/1127',
        heroProfileRadius: 28,
        headingScale: 1.0
      };
    } catch {
      return {
        primaryColor: '#f59e0b',
        heroProfileSize: 500,
        heroProfileRatio: '720/1127',
        heroProfileRadius: 28,
        headingScale: 1.0
      };
    }
  });

  const [showHeroBadges, setShowHeroBadges] = useState(() => {
    try {
      const saved = localStorage.getItem('chandrakant_show_hero_badges');
      return saved !== null ? JSON.parse(saved) : false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('chandrakant_show_hero_badges', JSON.stringify(showHeroBadges));
    } catch (e) {
      console.warn('Failed to save showHeroBadges state:', e);
    }
  }, [showHeroBadges]);

  // Dynamic CSS Variables injection from Studio Theme
  useEffect(() => {
    if (theme) {
      document.documentElement.style.setProperty('--primary-theme-color', theme.primaryColor || '#f59e0b');
      document.documentElement.style.setProperty('--primary-color', theme.primaryColor || '#f59e0b');
      document.documentElement.style.setProperty('--hero-profile-size', `${theme.heroProfileSize && theme.heroProfileSize > 380 ? theme.heroProfileSize : 500}px`);
      document.documentElement.style.setProperty('--hero-profile-radius', `${theme.heroProfileRadius || 28}px`);
      document.documentElement.style.setProperty('--hero-profile-ratio', (theme.heroProfileRatio || '720/1127').replace('/', ' / '));
    }
  }, [theme]);

  // Cloud Live Deployment listener: Fetch latest published config on mount
  useEffect(() => {
    fetch('/portfolioConfig.json?t=' + Date.now())
      .then((r) => (r.ok ? r.json() : null))
      .then((cfg) => {
        if (cfg?.data) {
          if (cfg.data.personalInfo) setPersonalInfo(cfg.data.personalInfo);
          if (cfg.data.projects) setProjects(cfg.data.projects);
          if (cfg.data.skills) setSkills(cfg.data.skills);
          if (cfg.data.certifications) setCertifications(cfg.data.certifications);
          if (cfg.data.theme) setTheme(cfg.data.theme);
        }
      })
      .catch(() => { });
  }, []);

  // Cross-tab real-time storage event listener
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (!e.key || !e.newValue) return;
      try {
        if (e.key === `${STORAGE_KEY}_projects` || e.key === 'chandrakant_portfolio_data_v2_projects') {
          const updated = JSON.parse(e.newValue);
          if (Array.isArray(updated)) setProjects(updated);
        } else if (e.key === `${STORAGE_KEY}_profile` || e.key === 'chandrakant_portfolio_data_v2_profile') {
          setPersonalInfo(JSON.parse(e.newValue));
        } else if (e.key === `${STORAGE_KEY}_skills` || e.key === 'chandrakant_portfolio_data_v2_skills') {
          setSkills(JSON.parse(e.newValue));
        } else if (e.key === `${STORAGE_KEY}_certifications` || e.key === 'chandrakant_portfolio_data_v2_certifications') {
          setCertifications(JSON.parse(e.newValue));
        } else if (e.key === `${STORAGE_KEY}_services` || e.key === 'chandrakant_portfolio_data_v2_services') {
          setServices(JSON.parse(e.newValue));
        } else if (e.key === `${STORAGE_KEY}_milestones`) {
          setMilestones(JSON.parse(e.newValue));
        } else if (e.key === 'chandrakant_portfolio_theme') {
          setTheme(JSON.parse(e.newValue));
        }
      } catch (err) {
        console.warn('Cross-tab storage sync error:', err);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Instant multi-tab BroadcastChannel sync
  useEffect(() => {
    if (!portfolioBroadcast) return;
    const handleBroadcast = (e) => {
      if (e.data?.type === 'PROJECTS_SYNC' && Array.isArray(e.data.data)) {
        setProjects(e.data.data);
      } else if (e.data?.type === 'PROFILE_SYNC' && e.data.data) {
        setPersonalInfo(e.data.data);
      }
    };
    portfolioBroadcast.addEventListener('message', handleBroadcast);
    return () => portfolioBroadcast.removeEventListener('message', handleBroadcast);
  }, []);

  useEffect(() => {
    if (portfolioBroadcast) {
      try {
        portfolioBroadcast.postMessage({ type: 'PROJECTS_SYNC', data: projects });
      } catch (e) {
        console.warn('Broadcast send failed:', e);
      }
    }
  }, [projects]);

  // Auto-sync state to localStorage (with individual try-catch and projects priority)
  useEffect(() => {
    // 1. Projects first (highest priority)
    try {
      localStorage.setItem(`${STORAGE_KEY}_projects`, JSON.stringify(projects));
    } catch (err) {
      console.warn("Storage sync failed for projects:", err);
    }

    // 2. Profile
    try {
      localStorage.setItem(`${STORAGE_KEY}_profile`, JSON.stringify(personalInfo));
    } catch (err) {
      console.warn("Storage sync failed for profile:", err);
    }

    // 3. Skills, certifications, milestones, services
    try {
      localStorage.setItem(`${STORAGE_KEY}_skills`, JSON.stringify(skills));
      localStorage.setItem(`${STORAGE_KEY}_certifications`, JSON.stringify(certifications));
      localStorage.setItem(`${STORAGE_KEY}_milestones`, JSON.stringify(milestones));
      localStorage.setItem(`${STORAGE_KEY}_services`, JSON.stringify(services));
    } catch (err) {
      console.warn("Storage sync failed for metadata:", err);
    }

    // 4. Secondary backup
    try {
      localStorage.setItem('chandrakant_portfolio_data_v2_projects', JSON.stringify(projects));
      localStorage.setItem('chandrakant_portfolio_data_v2_profile', JSON.stringify(personalInfo));
    } catch (err) {}
  }, [personalInfo, projects, skills, certifications, milestones, services]);

  // Profile operations
  const updatePersonalInfo = (newInfo) => {
    setPersonalInfo((prev) => ({ ...prev, ...newInfo }));
  };

  // Projects operations
  const addProject = (project) => {
    const newProj = {
      ...project,
      id: project.id || String(Date.now()),
      technologies: Array.isArray(project.technologies) ? project.technologies : (project.technologies || "").split(',').map(s => s.trim()).filter(Boolean),
      highlights: Array.isArray(project.highlights) ? project.highlights : (project.highlights || "").split(',').map(s => s.trim()).filter(Boolean),
      color: project.color || "#f59e0b"
    };
    setProjects((prev) => [newProj, ...prev]);
  };

  const updateProject = (id, updatedProject) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          return {
            ...p,
            ...updatedProject,
            technologies: Array.isArray(updatedProject.technologies) ? updatedProject.technologies : (updatedProject.technologies || "").split(',').map(s => s.trim()).filter(Boolean),
            highlights: Array.isArray(updatedProject.highlights) ? updatedProject.highlights : (updatedProject.highlights || "").split(',').map(s => s.trim()).filter(Boolean)
          };
        }
        return p;
      })
    );
  };

  const deleteProject = (id) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const moveProject = (index, direction) => {
    setProjects((prev) => {
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const result = [...prev];
      const temp = result[index];
      result[index] = result[targetIndex];
      result[targetIndex] = temp;
      return result;
    });
  };

  const reorderProjectToPosition = (fromIndex, toIndex) => {
    setProjects((prev) => {
      if (toIndex < 0 || toIndex >= prev.length || fromIndex === toIndex) return prev;
      const result = [...prev];
      const [movedItem] = result.splice(fromIndex, 1);
      result.splice(toIndex, 0, movedItem);
      return result;
    });
  };

  const reorderProjects = (newProjects) => {
    setProjects(newProjects);
  };

  // Certifications operations
  const addCertification = (cert) => {
    const newCert = {
      ...cert,
      id: cert.id || String(Date.now()),
      badge: cert.badge || "📜",
      year: cert.year || new Date().getFullYear().toString()
    };
    setCertifications((prev) => [newCert, ...prev]);
  };

  const updateCertification = (id, updatedCert) => {
    setCertifications((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updatedCert } : c))
    );
  };

  const deleteCertification = (id) => {
    setCertifications((prev) => prev.filter((c) => c.id !== id));
  };

  // Skills operations
  const addSkill = (skill) => {
    setSkills((prev) => [...prev, { ...skill, level: Number(skill.level) || 80, color: skill.color || "#f59e0b" }]);
  };

  const updateSkill = (name, updatedSkill) => {
    setSkills((prev) =>
      prev.map((s) => (s.name === name ? { ...s, ...updatedSkill, level: Number(updatedSkill.level) || s.level } : s))
    );
  };

  const deleteSkill = (name) => {
    setSkills((prev) => prev.filter((s) => s.name !== name));
  };

  // Reset to original factory defaults
  const resetToDefaults = () => {
    localStorage.removeItem(`${STORAGE_KEY}_profile`);
    localStorage.removeItem(`${STORAGE_KEY}_projects`);
    localStorage.removeItem(`${STORAGE_KEY}_skills`);
    localStorage.removeItem(`${STORAGE_KEY}_certifications`);
    localStorage.removeItem(`${STORAGE_KEY}_milestones`);
    localStorage.removeItem(`${STORAGE_KEY}_services`);
    setPersonalInfo(defaultPersonalInfo);
    setProjects(initialProjects);
    setSkills(initialSkills);
    setCertifications(initialCertifications);
    setMilestones(initialMilestones);
    setServices(initialServices);
  };

  // Export all data as downloadable JSON
  const exportDataJson = () => {
    const fullData = {
      personalInfo,
      projects,
      skills,
      certifications,
      milestones,
      services,
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(fullData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfolio-data-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Import JSON backup
  const importDataJson = (jsonString) => {
    try {
      const data = JSON.parse(jsonString);
      if (data.personalInfo) setPersonalInfo(data.personalInfo);
      if (data.projects) setProjects(data.projects);
      if (data.skills) setSkills(data.skills);
      if (data.certifications) setCertifications(data.certifications);
      if (data.milestones) setMilestones(data.milestones);
      if (data.services) setServices(data.services);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  return (
    <PortfolioContext.Provider
      value={{
        personalInfo,
        updatePersonalInfo,
        projects,
        addProject,
        updateProject,
        deleteProject,
        moveProject,
        reorderProjectToPosition,
        reorderProjects,
        skills,
        addSkill,
        updateSkill,
        deleteSkill,
        certifications,
        addCertification,
        updateCertification,
        deleteCertification,
        milestones,
        services,
        theme,
        setTheme,
        showHeroBadges,
        setShowHeroBadges,
        resetToDefaults,
        exportDataJson,
        importDataJson
      }}
    >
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
