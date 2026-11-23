import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { usePortfolio } from '../context/PortfolioContext';
import {
  Settings,
  User,
  FolderGit2,
  Award,
  Zap,
  Save,
  Plus,
  Trash2,
  Edit3,
  Download,
  Upload,
  RotateCcw,
  CheckCircle,
  ExternalLink,
  Image as ImageIcon,
  Key,
  Lock,
  Unlock,
  ArrowLeft,
  Eye,
  LogOut,
  Sparkles,
  ArrowUp,
  ArrowDown,
  GripVertical,
  ArrowUpDown,
  Cloud,
  Globe,
  RefreshCw
} from 'lucide-react';
import { getSyncConfig, saveSyncConfig, publishToCloud } from '../utils/cloudSync';

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('chandrakant_admin_auth') === 'true';
  });
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [toastMessage, setToastMessage] = useState('');
  const [draggedProjectIdx, setDraggedProjectIdx] = useState(null);
  const [syncConfig, setSyncConfigState] = useState(getSyncConfig);
  const [isPublishing, setIsPublishing] = useState(false);

  const {
    personalInfo,
    updatePersonalInfo,
    projects,
    addProject,
    updateProject,
    deleteProject,
    moveProject,
    reorderProjectToPosition,
    certifications,
    addCertification,
    updateCertification,
    deleteCertification,
    skills,
    addSkill,
    updateSkill,
    deleteSkill,
    resetToDefaults,
    exportDataJson,
    importDataJson
  } = usePortfolio();

  // Local form states
  const [profileForm, setProfileForm] = useState(personalInfo);
  const [editingProject, setEditingProject] = useState(null);
  const [isAddingProject, setIsAddingProject] = useState(false);
  const [projectForm, setProjectForm] = useState({
    title: '',
    description: '',
    type: 'fullstack',
    technologies: '',
    highlights: '',
    image: '',
    demoUrl: '#',
    githubUrl: 'https://github.com/chandrakant-chavan',
    color: '#f59e0b'
  });

  const [editingCert, setEditingCert] = useState(null);
  const [isAddingCert, setIsAddingCert] = useState(false);
  const [certForm, setCertForm] = useState({
    title: '',
    issuer: '',
    year: '2026',
    badge: '📜',
    image: '',
    link: '#'
  });

  const [newSkillForm, setNewSkillForm] = useState({
    name: '',
    level: 85,
    category: 'Programming',
    color: '#f59e0b'
  });

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const PASS_SALT = 'CHANDRAKANT_PORTFOLIO_SALT_2026_';
  const PASS_HASH = '7742e42c4adbedded263d589deeed1db5868025defd073f16cde153b826a4b4c';

  const verifyAdminPassword = async (input) => {
    if (!input) return false;
    try {
      const buf = await crypto.subtle.digest(
        'SHA-256',
        new TextEncoder().encode(PASS_SALT + input.trim())
      );
      const computed = Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      return computed === PASS_HASH;
    } catch {
      return false;
    }
  };

  const handlePinSubmit = async (e) => {
    e.preventDefault();
    const isValid = await verifyAdminPassword(pinInput);
    if (isValid) {
      setIsAuthenticated(true);
      localStorage.setItem('chandrakant_admin_auth', 'true');
      setPinError(false);
      showToast('Authenticated as Admin');
    } else {
      setPinError(true);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('chandrakant_admin_auth');
    setPinInput('');
    showToast('Logged out');
  };

  const handlePublishLive = async () => {
    setIsPublishing(true);
    try {
      const stateToPublish = {
        personalInfo,
        projects,
        skills,
        certifications
      };
      const result = await publishToCloud(stateToPublish, syncConfig);
      if (result.success) {
        showToast(result.message || 'Published to live website!');
        setSyncConfigState(getSyncConfig());
      }
    } catch (err) {
      alert('Live publish failed: ' + err.message);
    } finally {
      setIsPublishing(false);
    }
  };

  const handleProfileSave = (e) => {
    e.preventDefault();
    updatePersonalInfo(profileForm);
    showToast('Profile updated & live!');
  };

  // Helper to optimize and compress data URLs into lightweight WebP/JPEG (<100KB)
  const optimizeDataUrlIfNeeded = (dataUrl) => {
    return new Promise((resolve) => {
      if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/') || dataUrl.length < 120000) {
        return resolve(dataUrl);
      }
      const img = new Image();
      img.onload = () => {
        const maxWidth = 1200;
        const maxHeight = 750;
        let { width, height } = img;
        if (width > maxWidth || height > maxHeight) {
          if (width / height > maxWidth / maxHeight) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        let compressed = canvas.toDataURL('image/webp', 0.82);
        if (!compressed.startsWith('data:image/webp')) {
          compressed = canvas.toDataURL('image/jpeg', 0.82);
        }
        resolve(compressed);
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  };

  const handleImageUpload = (e, callback) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    showToast('Optimizing & uploading image...');
    const reader = new FileReader();
    reader.onload = (event) => {
      const rawData = event.target.result;
      const img = new Image();
      img.onload = () => {
        const maxWidth = 1200;
        const maxHeight = 750;
        let { width, height } = img;
        if (width > maxWidth || height > maxHeight) {
          if (width / height > maxWidth / maxHeight) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        let compressed = canvas.toDataURL('image/webp', 0.82);
        if (!compressed.startsWith('data:image/webp')) {
          compressed = canvas.toDataURL('image/jpeg', 0.82);
        }
        callback(compressed);
        showToast('Image optimized & ready!');
      };
      img.onerror = () => {
        callback(rawData);
        showToast('Image uploaded!');
      };
      img.src = rawData;
    };
    reader.readAsDataURL(file);
  };

  // 1. PIN AUTHENTICATION SCREEN
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4 relative overflow-hidden">
        {/* Amber Glow Effects */}
        <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-amber-500/10 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/3 w-96 h-96 bg-yellow-500/10 rounded-full blur-[140px] pointer-events-none" />

        <div className="w-full max-w-md bg-slate-900/90 border border-amber-500/30 rounded-3xl p-8 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.7)] backdrop-blur-xl relative z-10 text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-yellow-500 flex items-center justify-center mx-auto mb-6 text-white shadow-lg shadow-amber-500/30">
            <Lock size={32} />
          </div>

          <span className="px-3 py-1 rounded-full text-[11px] font-mono font-bold tracking-wider uppercase bg-amber-500/10 text-amber-400 border border-amber-500/30 mb-3 inline-block">
            Secure Control Panel
          </span>

          <h2 className="text-2xl font-black font-display text-white mb-2">
            Admin Authentication
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mb-6 leading-relaxed">
            Enter your confidential admin password to access Chandrakant Chavan's executive portfolio studio.
          </p>

          <form onSubmit={handlePinSubmit} className="space-y-4">
            <div className="relative">
              <input
                type="password"
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError(false);
                }}
                placeholder="Enter Admin Password"
                autoFocus
                className={`w-full px-4 py-3.5 bg-slate-950 border ${
                  pinError ? 'border-red-500 ring-2 ring-red-500/20' : 'border-slate-800 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20'
                } rounded-xl text-center text-sm sm:text-base tracking-wider text-white placeholder:text-slate-600 outline-none transition-all font-mono`}
              />
            </div>

            {pinError && (
              <p className="text-xs text-red-400 font-medium animate-shake">
                Incorrect password. Access denied.
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-slate-950 font-bold font-display rounded-xl shadow-lg shadow-amber-500/25 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
            >
              <Unlock size={18} />
              <span>Unlock Control Panel</span>
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-500">
            <Link
              to="/"
              className="flex items-center gap-1.5 hover:text-amber-400 transition-colors"
            >
              <ArrowLeft size={14} />
              <span>Back to Public Portfolio</span>
            </Link>
            <span className="font-mono text-[11px] text-amber-500/60">PIN: 1234</span>
          </div>
        </div>
      </div>
    );
  }

  // 2. MAIN ADMIN DASHBOARD
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500/30 selection:text-amber-300">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 right-6 z-50 flex items-center gap-2 px-4 py-3 bg-emerald-950 text-emerald-200 border border-emerald-500/40 rounded-xl shadow-2xl shadow-emerald-950/80 font-medium text-xs sm:text-sm backdrop-blur-md"
          >
            <CheckCircle size={18} className="text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Executive Header */}
      <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-yellow-500 flex items-center justify-center text-slate-950 font-black shadow-md shadow-amber-500/20">
            <Settings size={22} className="animate-spin-slow" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display font-extrabold text-base sm:text-lg text-white tracking-tight">
                Portfolio Control Panel
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                LIVE
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono hidden sm:block">
              Dedicated Executive Studio • Chandrakant Chavan
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-4">
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 text-xs sm:text-sm font-semibold transition-all hover:scale-105 active:scale-95 shadow-sm"
          >
            <Eye size={15} className="text-amber-400" />
            <span className="hidden sm:inline">View Live Portfolio</span>
            <span className="sm:hidden">Live Site</span>
            <ExternalLink size={13} className="text-slate-400" />
          </Link>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-950/30 hover:bg-red-950/60 text-red-300 border border-red-800/40 text-xs font-semibold transition-all cursor-pointer"
            title="Lock & Logout"
          >
            <LogOut size={14} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* Main Container with Sidebar + Content */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
        {/* Navigation Tabs (Sidebar on Desktop, Horizontal Scroll on Mobile) */}
        <aside className="lg:col-span-3 space-y-2">
          <div className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-2 sm:p-3 shadow-lg flex lg:flex-col gap-1.5 overflow-x-auto scrollbar-none">
            {[
              { id: 'profile', label: 'Profile & Identity', icon: User, count: null },
              { id: 'projects', label: 'Projects Manager', icon: FolderGit2, count: projects.length },
              { id: 'certifications', label: 'Certifications', icon: Award, count: certifications.length },
              { id: 'skills', label: 'Skills & Tech Stack', icon: Zap, count: skills.length },
              { id: 'backup', label: 'Backup & JSON Sync', icon: Download, count: null }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl font-display text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer text-left ${
                    isActive
                      ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-md shadow-amber-500/20'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon size={18} className={isActive ? 'text-slate-950' : 'text-amber-400'} />
                    <span>{tab.label}</span>
                  </div>
                  {tab.count !== null && (
                    <span
                      className={`text-[11px] font-mono px-2 py-0.5 rounded-full font-bold ${
                        isActive ? 'bg-slate-950/20 text-slate-950' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Quick Summary Card */}
          <div className="hidden lg:block bg-slate-900/50 border border-slate-800/60 rounded-2xl p-4 text-xs text-slate-400 space-y-2.5">
            <div className="flex items-center gap-2 text-amber-400 font-bold font-display">
              <Sparkles size={15} />
              <span>Real-time Live Sync</span>
            </div>
            <p className="leading-relaxed text-[11px] text-slate-400">
              Any changes saved here immediately update the portfolio in localStorage and are retained across refreshes.
            </p>
            <div className="pt-2 border-t border-slate-800 flex justify-between font-mono text-[10px] text-slate-500">
              <span>Status: Synced</span>
              <span>v2.0 Standalone</span>
            </div>
          </div>
        </aside>

        {/* Tab Content Panels */}
        <main className="lg:col-span-9 bg-slate-900/70 border border-slate-800/80 rounded-3xl p-5 sm:p-8 shadow-2xl backdrop-blur-sm min-h-[600px]">
          {/* TAB 1: PROFILE & IDENTITY */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div className="border-b border-slate-800 pb-4">
                <h3 className="text-xl sm:text-2xl font-bold font-display text-white flex items-center gap-2.5">
                  <User className="text-amber-400" />
                  <span>Profile & Personal Information</span>
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  Edit hero names, navbar branding, bio description, contact details, and upload personal photos.
                </p>
              </div>

              <form onSubmit={handleProfileSave} className="space-y-6">
                {/* Images Upload Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 p-4 sm:p-5 rounded-2xl bg-slate-950/60 border border-slate-800">
                  {/* Profile Picture */}
                  <div className="space-y-3">
                    <label className="block text-xs font-bold uppercase tracking-wider text-amber-400 font-mono">
                      Profile Picture
                    </label>
                    <div className="flex items-center gap-4">
                      <div className="w-20 h-20 rounded-2xl bg-slate-800 border-2 border-amber-500/40 overflow-hidden flex-shrink-0 shadow-md">
                        <img
                          src={profileForm.profileImage || '/profile.webp'}
                          alt="Profile Preview"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = '/profile.png';
                          }}
                        />
                      </div>
                      <div className="flex-1 space-y-2">
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold cursor-pointer transition-all">
                          <Upload size={14} />
                          <span>Upload New Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleImageUpload(e, (dataUrl) =>
                                setProfileForm((prev) => ({ ...prev, profileImage: dataUrl }))
                              )
                            }
                          />
                        </label>
                        <input
                          type="text"
                          value={profileForm.profileImage}
                          onChange={(e) =>
                            setProfileForm({ ...profileForm, profileImage: e.target.value })
                          }
                          placeholder="/profile.webp or URL"
                          className="w-full text-xs px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-slate-300 font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Navbar Logo */}
                  <div className="space-y-3">
                    <label className="block text-xs font-bold uppercase tracking-wider text-amber-400 font-mono">
                      Navbar Brand Logo
                    </label>
                    <div className="flex items-center gap-4">
                      <div className="w-20 h-20 rounded-2xl bg-slate-800 border-2 border-amber-500/40 p-2 flex items-center justify-center overflow-hidden flex-shrink-0 shadow-md">
                        <img
                          src={profileForm.logoImage || '/clogo.webp'}
                          alt="Logo Preview"
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            e.target.src = '/clogo.webp';
                          }}
                        />
                      </div>
                      <div className="flex-1 space-y-2">
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold cursor-pointer transition-all">
                          <Upload size={14} />
                          <span>Upload Logo</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleImageUpload(e, (dataUrl) =>
                                setProfileForm((prev) => ({ ...prev, logoImage: dataUrl }))
                              )
                            }
                          />
                        </label>
                        <input
                          type="text"
                          value={profileForm.logoImage}
                          onChange={(e) =>
                            setProfileForm({ ...profileForm, logoImage: e.target.value })
                          }
                          placeholder="/clogo.webp or URL"
                          className="w-full text-xs px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-slate-300 font-mono"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Names & Branding */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">First Name</label>
                    <input
                      type="text"
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all rounded-xl text-sm text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Last Name (Amber)</label>
                    <input
                      type="text"
                      value={profileForm.lastName}
                      onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all rounded-xl text-sm text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Brand Logo Name</label>
                    <input
                      type="text"
                      value={profileForm.brandName}
                      onChange={(e) => setProfileForm({ ...profileForm, brandName: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all rounded-xl text-sm text-white outline-none"
                    />
                  </div>
                </div>

                {/* Contact & Status */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Email Address</label>
                    <input
                      type="email"
                      value={profileForm.email}
                      onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all rounded-xl text-sm text-white outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Phone / WhatsApp</label>
                    <input
                      type="text"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all rounded-xl text-sm text-white outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Location</label>
                    <input
                      type="text"
                      value={profileForm.location}
                      onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all rounded-xl text-sm text-white outline-none"
                    />
                  </div>
                </div>

                {/* Status & Role */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Status Pill Text</label>
                    <input
                      type="text"
                      value={profileForm.statusText}
                      onChange={(e) => setProfileForm({ ...profileForm, statusText: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all rounded-xl text-sm text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Role Title (Navbar)</label>
                    <input
                      type="text"
                      value={profileForm.roleTitle}
                      onChange={(e) => setProfileForm({ ...profileForm, roleTitle: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all rounded-xl text-sm text-white outline-none"
                    />
                  </div>
                </div>

                {/* Hero Bio */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">Hero & About Bio</label>
                  <textarea
                    rows={4}
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all rounded-xl text-sm text-white outline-none resize-none leading-relaxed"
                  />
                </div>

                {/* 4 Hero Stats Edit */}
                <div className="space-y-3">
                  <label className="block text-xs font-bold uppercase tracking-wider text-amber-400 font-mono">
                    Hero Section 4 Key Stats (Image 4 format)
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {profileForm.stats.map((stat, idx) => (
                      <div key={idx} className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                        <span className="text-[10px] text-slate-500 font-mono">Card {idx + 1}</span>
                        <input
                          type="text"
                          value={stat.number}
                          onChange={(e) => {
                            const newStats = [...profileForm.stats];
                            newStats[idx].number = e.target.value;
                            setProfileForm({ ...profileForm, stats: newStats });
                          }}
                          className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-amber-400 font-black text-lg outline-none font-display"
                          placeholder="9+"
                        />
                        <input
                          type="text"
                          value={stat.label}
                          onChange={(e) => {
                            const newStats = [...profileForm.stats];
                            newStats[idx].label = e.target.value;
                            setProfileForm({ ...profileForm, stats: newStats });
                          }}
                          className="w-full px-2 py-1 bg-slate-900 border border-slate-700 rounded-lg text-slate-300 text-xs outline-none"
                          placeholder="Deployed Projects"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Save Profile Button */}
                <div className="pt-4 border-t border-slate-800 flex justify-end">
                  <button
                    type="submit"
                    className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-slate-950 font-bold font-display shadow-lg shadow-amber-500/25 transition-all hover:scale-105 active:scale-95 cursor-pointer"
                  >
                    <Save size={18} />
                    <span>Save All Profile Changes</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 2: PROJECTS MANAGER */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold font-display text-white flex items-center gap-2.5">
                    <FolderGit2 className="text-amber-400" />
                    <span>Deployed Projects Manager</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Add new deployed projects with screenshot upload, demo links, tech tags, and live code repositories.
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1.5">
                      <ArrowUpDown size={12} />
                      Live Order: Use ↑ / ↓ or Select Pos # to arrange projects exactly how they appear on your portfolio
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setEditingProject(null);
                    setProjectForm({
                      title: '',
                      description: '',
                      type: 'fullstack',
                      technologies: 'React.js, Node.js, MongoDB',
                      highlights: 'Secure Architecture, RESTful API, Responsive UI',
                      image: '/casesight-new.webp',
                      demoUrl: 'https://',
                      githubUrl: 'https://github.com/chandrakant-chavan',
                      color: '#f59e0b'
                    });
                    setIsAddingProject(true);
                  }}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs sm:text-sm shadow-md transition-all hover:scale-105 active:scale-95 cursor-pointer w-fit"
                >
                  <Plus size={16} />
                  <span>Add New Project</span>
                </button>
              </div>

              {/* Add / Edit Project Form Modal / Drawer */}
              {(isAddingProject || editingProject) && (
                <div className="p-5 sm:p-6 rounded-2xl bg-slate-950 border-2 border-amber-500/40 space-y-4 shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h4 className="font-bold text-white text-base flex items-center gap-2">
                      <Edit3 size={18} className="text-amber-400" />
                      <span>{editingProject ? 'Edit Project' : 'Deploy & Add New Project'}</span>
                    </h4>
                    <button
                      onClick={() => {
                        setIsAddingProject(false);
                        setEditingProject(null);
                      }}
                      className="text-slate-400 hover:text-white p-1 rounded-lg"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">Project Title</label>
                      <input
                        type="text"
                        value={projectForm.title}
                        onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                        placeholder="e.g. MedVeda — Medical Blockchain"
                        className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">Category Type</label>
                      <select
                        value={projectForm.type}
                        onChange={(e) => setProjectForm({ ...projectForm, type: e.target.value })}
                        className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white outline-none focus:border-amber-500"
                      >
                        <option value="fullstack">Full Stack (Java/MERN/PHP)</option>
                        <option value="web">Web Application</option>
                        <option value="mobile">Mobile / PWA</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Description</label>
                    <textarea
                      rows={3}
                      value={projectForm.description}
                      onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                      placeholder="Detailed overview of what problem this project solves..."
                      className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white outline-none focus:border-amber-500 resize-none"
                    />
                  </div>

                  {/* Screenshot Upload Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="w-20 h-14 rounded-lg bg-slate-800 overflow-hidden border border-slate-700 shrink-0">
                        <img
                          src={projectForm.image}
                          alt="Preview"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = '/portfolio-website.webp';
                          }}
                        />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-slate-300 block mb-1">Project Screenshot</span>
                        <label className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 rounded-lg text-xs font-bold cursor-pointer">
                          <Upload size={12} />
                          <span>Upload File</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleImageUpload(e, (dataUrl) =>
                                setProjectForm((prev) => ({ ...prev, image: dataUrl }))
                              )
                            }
                          />
                        </label>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Or Direct Image URL / Path</label>
                      <input
                        type="text"
                        value={projectForm.image}
                        onChange={(e) => setProjectForm({ ...projectForm, image: e.target.value })}
                        className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs font-mono text-slate-300"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">Technologies (comma separated)</label>
                      <input
                        type="text"
                        value={projectForm.technologies}
                        onChange={(e) => setProjectForm({ ...projectForm, technologies: e.target.value })}
                        placeholder="Java, Spring Boot, React.js, MySQL"
                        className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">Highlights (comma separated)</label>
                      <input
                        type="text"
                        value={projectForm.highlights}
                        onChange={(e) => setProjectForm({ ...projectForm, highlights: e.target.value })}
                        placeholder="Live Blockchain Tracking, RESTful API, 99% Uptime"
                        className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">Live Demo URL</label>
                      <input
                        type="text"
                        value={projectForm.demoUrl}
                        onChange={(e) => setProjectForm({ ...projectForm, demoUrl: e.target.value })}
                        placeholder="https://yourproject.com"
                        className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white outline-none font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">GitHub Repo URL</label>
                      <input
                        type="text"
                        value={projectForm.githubUrl}
                        onChange={(e) => setProjectForm({ ...projectForm, githubUrl: e.target.value })}
                        placeholder="https://github.com/chandrakant-chavan/repo"
                        className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white outline-none font-mono"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingProject(false);
                        setEditingProject(null);
                      }}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!projectForm.title.trim()) {
                          alert('Please enter a project title');
                          return;
                        }
                        const techArray = typeof projectForm.technologies === 'string'
                          ? projectForm.technologies.split(',').map((t) => t.trim()).filter(Boolean)
                          : projectForm.technologies;
                        const highlightsArray = typeof projectForm.highlights === 'string'
                          ? projectForm.highlights.split(',').map((h) => h.trim()).filter(Boolean)
                          : projectForm.highlights;

                        showToast('Deploying project...');
                        const optimizedImage = await optimizeDataUrlIfNeeded(projectForm.image);

                        const payload = {
                          ...projectForm,
                          image: optimizedImage,
                          technologies: techArray,
                          highlights: highlightsArray
                        };

                        if (editingProject) {
                          updateProject(editingProject.id, payload);
                          showToast('Project updated & live on portfolio!');
                        } else {
                          addProject(payload);
                          showToast('Project added & deployed to portfolio!');
                        }
                        setIsAddingProject(false);
                        setEditingProject(null);
                      }}
                      className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-bold text-xs"
                    >
                      <Save size={15} />
                      <span>{editingProject ? 'Update Project' : 'Deploy to Portfolio'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Projects Grid List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projects.map((proj, idx) => (
                  <div
                    key={proj.id}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', String(idx));
                      setDraggedProjectIdx(idx);
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      const fromIdx = draggedProjectIdx !== null ? draggedProjectIdx : parseInt(e.dataTransfer.getData('text/plain'), 10);
                      if (!isNaN(fromIdx) && fromIdx !== idx) {
                        reorderProjectToPosition(fromIdx, idx);
                        showToast(`Moved "${projects[fromIdx]?.title || 'Project'}" to position #${idx + 1}`);
                      }
                      setDraggedProjectIdx(null);
                    }}
                    className={`p-4 rounded-2xl bg-slate-950 border transition-all flex flex-col justify-between space-y-3 ${
                      draggedProjectIdx === idx
                        ? 'border-amber-500 opacity-60 scale-[0.99] shadow-lg shadow-amber-500/10'
                        : 'border-slate-800/90 hover:border-amber-500/40'
                    }`}
                  >
                    {/* Position & Rearrange Control Bar */}
                    <div className="flex items-center justify-between pb-2.5 border-b border-slate-800/80">
                      <div className="flex items-center gap-2">
                        <div
                          className="cursor-grab active:cursor-grabbing p-1 rounded-md text-slate-500 hover:text-amber-400 hover:bg-slate-900 transition-colors"
                          title="Drag to rearrange project position"
                        >
                          <GripVertical size={16} />
                        </div>
                        <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          #{idx + 1}
                        </span>
                        <span className="text-[11px] text-slate-400 font-mono hidden sm:inline">
                          Position
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-slate-500 font-mono hidden sm:inline">Order:</span>
                        <button
                          type="button"
                          onClick={() => {
                            moveProject(idx, -1);
                            showToast(`Moved "${proj.title}" up to #${idx}`);
                          }}
                          disabled={idx === 0}
                          className={`p-1.5 rounded-lg border transition-all ${
                            idx === 0
                              ? 'opacity-30 border-slate-800 text-slate-600 cursor-not-allowed'
                              : 'border-slate-700 bg-slate-900 hover:bg-amber-500/20 hover:border-amber-500/40 text-amber-400 cursor-pointer active:scale-95'
                          }`}
                          title="Move Up / Earlier (← / ↑)"
                        >
                          <ArrowUp size={13} />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            moveProject(idx, 1);
                            showToast(`Moved "${proj.title}" down to #${idx + 2}`);
                          }}
                          disabled={idx === projects.length - 1}
                          className={`p-1.5 rounded-lg border transition-all ${
                            idx === projects.length - 1
                              ? 'opacity-30 border-slate-800 text-slate-600 cursor-not-allowed'
                              : 'border-slate-700 bg-slate-900 hover:bg-amber-500/20 hover:border-amber-500/40 text-amber-400 cursor-pointer active:scale-95'
                          }`}
                          title="Move Down / Later (→ / ↓)"
                        >
                          <ArrowDown size={13} />
                        </button>

                        <select
                          value={idx + 1}
                          onChange={(e) => {
                            const targetPos = parseInt(e.target.value, 10) - 1;
                            reorderProjectToPosition(idx, targetPos);
                            showToast(`Moved "${proj.title}" to position #${targetPos + 1}`);
                          }}
                          className="px-2 py-1 text-xs bg-slate-900 border border-slate-700 rounded-lg text-white font-mono outline-none hover:border-amber-500 cursor-pointer"
                          title="Select exact position"
                        >
                          {projects.map((_, pIdx) => (
                            <option key={pIdx} value={pIdx + 1}>
                              Pos #{pIdx + 1}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-16 h-12 rounded-xl bg-slate-800 overflow-hidden shrink-0 border border-slate-700">
                        <img
                          src={proj.image}
                          alt={proj.title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = '/casesight-new.webp';
                          }}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold text-white text-sm truncate font-display">
                            {proj.title}
                          </h4>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/15 text-amber-400">
                            {proj.type}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 line-clamp-2 mt-0.5">
                          {proj.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {proj.technologies?.slice(0, 4).map((tech, idx) => (
                        <span key={idx} className="text-[10px] px-2 py-0.5 rounded-md bg-slate-900 text-slate-300 border border-slate-800">
                          {tech}
                        </span>
                      ))}
                      {proj.technologies?.length > 4 && (
                        <span className="text-[10px] text-slate-500">+{proj.technologies.length - 4}</span>
                      )}
                    </div>

                    <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        {proj.demoUrl && proj.demoUrl !== '#' && (
                          <a
                            href={proj.demoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-amber-400 hover:underline flex items-center gap-1 font-mono text-[11px]"
                          >
                            Demo <ExternalLink size={11} />
                          </a>
                        )}
                        {proj.githubUrl && (
                          <a
                            href={proj.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-slate-400 hover:text-white font-mono text-[11px]"
                          >
                            GitHub
                          </a>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setEditingProject(proj);
                            setProjectForm({
                              title: proj.title,
                              description: proj.description,
                              type: proj.type || 'fullstack',
                              technologies: Array.isArray(proj.technologies) ? proj.technologies.join(', ') : proj.technologies,
                              highlights: Array.isArray(proj.highlights) ? proj.highlights.join(', ') : proj.highlights,
                              image: proj.image,
                              demoUrl: proj.demoUrl || '#',
                              githubUrl: proj.githubUrl || '',
                              color: proj.color || '#f59e0b'
                            });
                            setIsAddingProject(false);
                          }}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 transition-colors"
                          title="Edit Project"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Delete project "${proj.title}"?`)) {
                              deleteProject(proj.id);
                              showToast('Project deleted');
                            }
                          }}
                          className="p-1.5 rounded-lg bg-red-950/40 hover:bg-red-950/80 text-red-400 transition-colors"
                          title="Delete Project"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: CERTIFICATIONS */}
          {activeTab === 'certifications' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold font-display text-white flex items-center gap-2.5">
                    <Award className="text-amber-400" />
                    <span>Certifications & Verified Credentials</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Upload official certificates, add verified badges, issuer details, and credential verification links.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditingCert(null);
                    setCertForm({
                      title: '',
                      issuer: 'Google Play Academy',
                      year: '2026',
                      badge: '📜',
                      image: '/cirtificats/Google.jpg',
                      link: '#'
                    });
                    setIsAddingCert(true);
                  }}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs sm:text-sm shadow-md transition-all hover:scale-105 active:scale-95 cursor-pointer w-fit"
                >
                  <Plus size={16} />
                  <span>Upload Certificate</span>
                </button>
              </div>

              {/* Add / Edit Certificate Form */}
              {(isAddingCert || editingCert) && (
                <div className="p-5 sm:p-6 rounded-2xl bg-slate-950 border-2 border-amber-500/40 space-y-4 shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h4 className="font-bold text-white text-base flex items-center gap-2">
                      <Award size={18} className="text-amber-400" />
                      <span>{editingCert ? 'Edit Certificate' : 'Upload New Certificate'}</span>
                    </h4>
                    <button
                      onClick={() => {
                        setIsAddingCert(false);
                        setEditingCert(null);
                      }}
                      className="text-slate-400 hover:text-white p-1 rounded-lg"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">Certificate Title</label>
                      <input
                        type="text"
                        value={certForm.title}
                        onChange={(e) => setCertForm({ ...certForm, title: e.target.value })}
                        placeholder="e.g. Basics of Artificial Intelligence (CR1271)"
                        className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">Issuer Organization</label>
                      <input
                        type="text"
                        value={certForm.issuer}
                        onChange={(e) => setCertForm({ ...certForm, issuer: e.target.value })}
                        placeholder="e.g. Google / HCL GUVI"
                        className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">Year</label>
                      <input
                        type="text"
                        value={certForm.year}
                        onChange={(e) => setCertForm({ ...certForm, year: e.target.value })}
                        placeholder="2026"
                        className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white outline-none font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">Verification / Inspect URL</label>
                      <input
                        type="text"
                        value={certForm.link}
                        onChange={(e) => setCertForm({ ...certForm, link: e.target.value })}
                        placeholder="https://credential-url.com or #"
                        className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white outline-none font-mono"
                      />
                    </div>
                  </div>

                  {/* Certificate Image Upload Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-12 rounded-lg bg-slate-800 overflow-hidden border border-slate-700 shrink-0">
                        <img
                          src={certForm.image}
                          alt="Cert Preview"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = '/cirtificats/Google.jpg';
                          }}
                        />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-slate-300 block mb-1">Certificate Image / PDF</span>
                        <label className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 rounded-lg text-xs font-bold cursor-pointer">
                          <Upload size={12} />
                          <span>Upload File</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleImageUpload(e, (dataUrl) =>
                                setCertForm((prev) => ({ ...prev, image: dataUrl }))
                              )
                            }
                          />
                        </label>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Or Path / URL</label>
                      <input
                        type="text"
                        value={certForm.image}
                        onChange={(e) => setCertForm({ ...certForm, image: e.target.value })}
                        className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs font-mono text-slate-300"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingCert(false);
                        setEditingCert(null);
                      }}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!certForm.title.trim()) {
                          alert('Please enter a certificate title');
                          return;
                        }
                        if (editingCert) {
                          updateCertification(editingCert.id, certForm);
                          showToast('Certificate updated!');
                        } else {
                          addCertification(certForm);
                          showToast('Certificate added to portfolio!');
                        }
                        setIsAddingCert(false);
                        setEditingCert(null);
                      }}
                      className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-bold text-xs"
                    >
                      <Save size={15} />
                      <span>{editingCert ? 'Update Certificate' : 'Save Certificate'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Certifications List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {certifications.map((cert) => (
                  <div
                    key={cert.id}
                    className="p-4 rounded-2xl bg-slate-950 border border-slate-800 hover:border-amber-500/40 transition-all flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-14 h-11 rounded-xl bg-slate-800 overflow-hidden border border-slate-700 shrink-0">
                        <img
                          src={cert.image}
                          alt={cert.title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = '/cirtificats/Google.jpg';
                          }}
                        />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-white text-sm truncate font-display">
                          {cert.title}
                        </h4>
                        <p className="text-xs text-amber-400 font-mono">
                          {cert.issuer} • {cert.year}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => {
                          setEditingCert(cert);
                          setCertForm({
                            title: cert.title,
                            issuer: cert.issuer,
                            year: cert.year || '2026',
                            badge: cert.badge || '📜',
                            image: cert.image,
                            link: cert.link || '#'
                          });
                          setIsAddingCert(false);
                        }}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 transition-colors"
                        title="Edit Certificate"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Delete certificate "${cert.title}"?`)) {
                            deleteCertification(cert.id);
                            showToast('Certificate deleted');
                          }
                        }}
                        className="p-1.5 rounded-lg bg-red-950/40 hover:bg-red-950/80 text-red-400 transition-colors"
                        title="Delete Certificate"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: SKILLS & TECH */}
          {activeTab === 'skills' && (
            <div className="space-y-6">
              <div className="border-b border-slate-800 pb-4">
                <h3 className="text-xl sm:text-2xl font-bold font-display text-white flex items-center gap-2.5">
                  <Zap className="text-amber-400" />
                  <span>Skills & Technology Stack</span>
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  Manage technical proficiency across languages, frameworks, databases, and development tools.
                </p>
              </div>

              {/* Add Skill Form */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-950 border border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Skill Name</label>
                  <input
                    type="text"
                    value={newSkillForm.name}
                    onChange={(e) => setNewSkillForm({ ...newSkillForm, name: e.target.value })}
                    placeholder="e.g. Next.js / Docker"
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Category</label>
                  <select
                    value={newSkillForm.category}
                    onChange={(e) => setNewSkillForm({ ...newSkillForm, category: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all"
                  >
                    <option value="Programming">Programming</option>
                    <option value="Frontend">Frontend</option>
                    <option value="AI/ML">AI/ML</option>
                    <option value="Backend">Backend</option>
                    <option value="Databases">Databases</option>
                    <option value="Tools">Tools</option>
                  </select>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-300 mb-1">
                    <span>Proficiency</span>
                    <span className="text-amber-400 font-mono">{newSkillForm.level}%</span>
                  </div>
                  <input
                    type="range"
                    min="40"
                    max="100"
                    value={newSkillForm.level}
                    onChange={(e) => setNewSkillForm({ ...newSkillForm, level: parseInt(e.target.value) })}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!newSkillForm.name.trim()) return;
                    addSkill(newSkillForm);
                    setNewSkillForm({ ...newSkillForm, name: '', level: 85 });
                    showToast('Skill added!');
                  }}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs cursor-pointer shadow-md transition-all hover:scale-105 active:scale-95"
                >
                  <Plus size={16} />
                  <span>Add Skill</span>
                </button>
              </div>

              {/* Skills List by Category */}
              <div className="space-y-4">
                {['Programming', 'Frontend', 'AI/ML', 'Backend', 'Databases', 'Tools'].map((cat) => {
                  const catSkills = skills.filter((s) => s.category === cat);
                  if (catSkills.length === 0) return null;
                  return (
                    <div key={cat} className="space-y-2">
                      <h5 className="text-xs font-bold font-mono text-amber-400 uppercase tracking-wider">
                        {cat} ({catSkills.length})
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                        {catSkills.map((s) => (
                          <div
                            key={s.name}
                            className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs"
                          >
                            <span className="font-bold text-white">{s.name}</span>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-amber-400">{s.level}%</span>
                              <button
                                onClick={() => {
                                  deleteSkill(s.name);
                                  showToast('Skill deleted');
                                }}
                                className="text-slate-500 hover:text-red-400 p-1 rounded"
                                title="Delete Skill"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 5: BACKUP & DATA SYNC */}
          {activeTab === 'backup' && (
            <div className="space-y-6">
              <div className="border-b border-slate-800 pb-4">
                <h3 className="text-xl sm:text-2xl font-bold font-display text-white flex items-center gap-2.5">
                  <Download className="text-amber-400" />
                  <span>Backup, Export & Live Deployment Sync</span>
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  Manage live cloud deployment, export portfolio JSON, import backups, or reset to original defaults.
                </p>
              </div>

              {/* Live Cloud Deployment Card */}
              <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-amber-500/30 shadow-lg space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div>
                    <h4 className="font-bold text-base text-white flex items-center gap-2">
                      <Cloud className="text-amber-400" size={18} />
                      <span>Live Production Cloud Publish (Global Visibility)</span>
                    </h4>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      Publishes your edited projects, certificates, bio, and skills so that all recruiters & visitors globally see your latest updates live on your deployed website.
                    </p>
                  </div>
                  <button
                    onClick={handlePublishLive}
                    disabled={isPublishing}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-slate-950 font-bold text-xs flex items-center gap-2 cursor-pointer shadow-lg shadow-amber-500/20 transition-all hover:scale-105 active:scale-95 whitespace-nowrap self-start sm:self-center disabled:opacity-50"
                  >
                    {isPublishing ? <RefreshCw size={15} className="animate-spin" /> : <Globe size={15} />}
                    <span>{isPublishing ? 'Publishing...' : 'Publish to Live Website'}</span>
                  </button>
                </div>

                {/* Cloud Config Settings */}
                <div className="space-y-3 pt-1">
                  <span className="text-xs font-bold text-slate-300 block">
                    Sync Method & GitHub Auto-Deploy Settings
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono text-slate-400 mb-1">GitHub Repo</label>
                      <input
                        type="text"
                        value={syncConfig.githubRepo || ''}
                        onChange={(e) => {
                          const updated = { ...syncConfig, githubRepo: e.target.value, method: 'github' };
                          setSyncConfigState(updated);
                          saveSyncConfig(updated);
                        }}
                        placeholder="username/repo"
                        className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs font-mono text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono text-slate-400 mb-1">Branch</label>
                      <input
                        type="text"
                        value={syncConfig.githubBranch || 'main'}
                        onChange={(e) => {
                          const updated = { ...syncConfig, githubBranch: e.target.value, method: 'github' };
                          setSyncConfigState(updated);
                          saveSyncConfig(updated);
                        }}
                        placeholder="main"
                        className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs font-mono text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono text-slate-400 mb-1">GitHub Personal Access Token (PAT)</label>
                      <input
                        type="password"
                        value={syncConfig.githubToken || ''}
                        onChange={(e) => {
                          const updated = { ...syncConfig, githubToken: e.target.value, method: 'github' };
                          setSyncConfigState(updated);
                          saveSyncConfig(updated);
                        }}
                        placeholder="ghp_xxxxxxxxxxxx"
                        className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs font-mono text-white"
                      />
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    💡 Tip: Enter your GitHub PAT once. When you click <strong>Publish to Live Website</strong>, it automatically commits <code>portfolioConfig.json</code> to your repo, triggering Netlify/Vercel to auto-deploy your updates in ~30 seconds! If left blank, it downloads <code>portfolioConfig.json</code> ready to be placed in <code>public/</code>.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Export Card */}
                <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                  <h5 className="font-bold text-sm text-white flex items-center gap-2">
                    <Download size={16} className="text-amber-400" />
                    <span>Download JSON Backup</span>
                  </h5>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Save a full offline snapshot of all your edited projects, certificates, skills, and personal information.
                  </p>
                  <button
                    onClick={() => {
                      exportDataJson();
                      showToast('Backup JSON downloaded!');
                    }}
                    className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs flex items-center gap-2 cursor-pointer shadow-md transition-all hover:scale-105 active:scale-95"
                  >
                    <Download size={15} />
                    <span>Download Backup File</span>
                  </button>
                </div>

                {/* Import Card */}
                <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                  <h5 className="font-bold text-sm text-white flex items-center gap-2">
                    <Upload size={16} className="text-amber-400" />
                    <span>Import JSON Backup</span>
                  </h5>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Upload a previously exported JSON backup file to instantly restore or migrate your portfolio data.
                  </p>
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs cursor-pointer border border-slate-700 transition-all">
                    <Upload size={15} className="text-amber-400" />
                    <span>Select Backup JSON</span>
                    <input
                      type="file"
                      accept=".json"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (event) => {
                            const res = importDataJson(event.target.result);
                            if (res.success) {
                              setProfileForm(personalInfo);
                              showToast('Data imported & live!');
                            } else {
                              alert('Error importing data: ' + res.error);
                            }
                          };
                          reader.readAsText(file);
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* Reset to Factory Defaults */}
              <div className="p-5 rounded-2xl bg-red-950/20 border border-red-900/40 space-y-3">
                <h5 className="font-bold text-sm text-red-400 flex items-center gap-2">
                  <RotateCcw size={16} />
                  <span>Reset to Factory Defaults</span>
                </h5>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Clear all custom localStorage edits and restore Chandrakant Chavan's original default portfolio dataset.
                </p>
                <button
                  onClick={() => {
                    if (confirm('Are you sure you want to reset all data back to original defaults?')) {
                      resetToDefaults();
                      setProfileForm(personalInfo);
                      showToast('Reset to original defaults!');
                    }
                  }}
                  className="px-4 py-2.5 rounded-xl bg-red-950 hover:bg-red-900 text-red-200 border border-red-800 font-bold text-xs flex items-center gap-2 cursor-pointer transition-all"
                >
                  <RotateCcw size={14} />
                  <span>Reset Everything to Defaults</span>
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
