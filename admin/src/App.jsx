import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Palette,
  User,
  FolderGit2,
  Award,
  Zap,
  Bot,
  Cloud,
  Shield,
  Save,
  Plus,
  Trash2,
  Edit3,
  Download,
  Upload,
  CheckCircle,
  ExternalLink,
  Sliders,
  Images,
  Briefcase,
  Layers,
  Copy,
  Globe,
  LogOut,
  Sparkles,
  Eye,
  Check,
  Code,
  ArrowLeft,
  X,
  RotateCcw,
  RefreshCw,
  Filter,
  Monitor,
  Smartphone,
  Tablet,
  ArrowUp,
  ArrowDown,
  GripVertical,
  ArrowUpDown
} from 'lucide-react';
import BiometricAuthModal from './components/BiometricAuthModal';
import { initialDefaultState } from './data/defaultState';
import { getSyncConfig, saveSyncConfig, publishToCloud, downloadLocalJson } from './utils/cloudSync';
import { saveMasterPassword } from './utils/security';

const STORAGE_KEY = 'chandrakant_admin_studio_v2';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem('chandrakant_studio_auth') === 'true';
  });

  const [activeTab, setActiveTab] = useState('theme');
  const [toastMessage, setToastMessage] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);
  const [previewMediaModal, setPreviewMediaModal] = useState(null);
  const [assetPickerTarget, setAssetPickerTarget] = useState(null); // callback when picking asset
  const [galleryFilter, setGalleryFilter] = useState('All');
  const [editingAsset, setEditingAsset] = useState(null);

  // Live Portfolio In-App Preview Modal State
  const [showLivePortfolioModal, setShowLivePortfolioModal] = useState(false);
  const [previewDevice, setPreviewDevice] = useState('desktop'); // 'desktop' | 'tablet' | 'mobile'
  const [iframeKey, setIframeKey] = useState(0);
  const [portfolioUrl, setPortfolioUrl] = useState(() => {
    return localStorage.getItem('chandrakant_portfolio_live_url') || 'http://localhost:5173';
  });

  // Main Studio State with safe deep-merge
  const [studioState, setStudioState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const cleanedPersonalInfo = { ...initialDefaultState.personalInfo, ...(parsed.personalInfo || {}) };
        if (cleanedPersonalInfo.profileImage && (cleanedPersonalInfo.profileImage.includes('chatbot') || cleanedPersonalInfo.profileImage === '/chatbot-160.webp')) {
          cleanedPersonalInfo.profileImage = '/profile.webp';
        }

        return {
          ...initialDefaultState,
          ...parsed,
          theme: { ...initialDefaultState.theme, ...(parsed.theme || {}) },
          personalInfo: cleanedPersonalInfo,
          projects: (() => {
            if (Array.isArray(parsed.projects) && parsed.projects.length > 0) {
              const hasInteractive = parsed.projects.some(p =>
                p.title?.toLowerCase().includes('interactive portfolio') ||
                p.id === 'portfolio-interactive' ||
                p.title === 'Interactive Portfolio Website'
              );
              if (!hasInteractive) {
                const portfolioProj = initialDefaultState.projects.find(p => p.title.includes('Interactive Portfolio'));
                if (portfolioProj) {
                  parsed.projects.splice(1, 0, portfolioProj);
                }
              }
              return parsed.projects;
            }
            return initialDefaultState.projects;
          })(),
          certifications: (Array.isArray(parsed.certifications) && parsed.certifications.length > 0) ? parsed.certifications : initialDefaultState.certifications,
          skills: (Array.isArray(parsed.skills) && parsed.skills.length > 0) ? parsed.skills : initialDefaultState.skills,
          services: (Array.isArray(parsed.services) && parsed.services.length > 0) ? parsed.services : initialDefaultState.services,
          chatbot: { ...initialDefaultState.chatbot, ...(parsed.chatbot || {}) },
          mediaAssets: (Array.isArray(parsed.mediaAssets) && parsed.mediaAssets.length > 0) ? parsed.mediaAssets : initialDefaultState.mediaAssets
        };
      }
      return initialDefaultState;
    } catch {
      return initialDefaultState;
    }
  });

  // Cloud Sync Config State
  const [syncConfig, setSyncConfigState] = useState(getSyncConfig);

  // Forms for editing items
  const [editingProject, setEditingProject] = useState(null);
  const [isAddingProject, setIsAddingProject] = useState(false);
  const [projectForm, setProjectForm] = useState({
    title: '',
    description: '',
    type: 'fullstack',
    technologies: '',
    highlights: '',
    image: '/casesight-new.webp',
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
    image: '/cirtificats/PG-DCA Diploma in Computer Application — IACT.webp',
    link: '#'
  });

  const [newSkillForm, setNewSkillForm] = useState({
    name: '',
    level: 85,
    category: 'Programming',
    color: '#f59e0b'
  });

  const [draggedStudioProjectIdx, setDraggedStudioProjectIdx] = useState(null);

  const moveStudioProject = (index, direction) => {
    setStudioState((prev) => {
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= prev.projects.length) return prev;
      const result = [...prev.projects];
      const temp = result[index];
      result[index] = result[targetIndex];
      result[targetIndex] = temp;
      return { ...prev, projects: result };
    });
  };

  const reorderStudioProjectToPosition = (fromIndex, toIndex) => {
    setStudioState((prev) => {
      if (toIndex < 0 || toIndex >= prev.projects.length || fromIndex === toIndex) return prev;
      const result = [...prev.projects];
      const [movedItem] = result.splice(fromIndex, 1);
      result.splice(toIndex, 0, movedItem);
      return { ...prev, projects: result };
    });
  };

  // Services form state
  const [isAddingService, setIsAddingService] = useState(false);
  const [serviceForm, setServiceForm] = useState({
    title: '',
    description: '',
    features: '',
    color: '#f59e0b'
  });

  // Keyboard shortcut: Escape to close modals
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (previewMediaModal) setPreviewMediaModal(null);
        if (editingAsset) setEditingAsset(null);
        if (isAddingService) setIsAddingService(false);
        if (assetPickerTarget) setAssetPickerTarget(null);
        if (showLivePortfolioModal) setShowLivePortfolioModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [previewMediaModal, editingAsset, isAddingService, assetPickerTarget, showLivePortfolioModal]);

  // Auto-save studio state locally on every change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(studioState));
      localStorage.setItem('chandrakant_portfolio_data_v2_profile', JSON.stringify(studioState.personalInfo));
      localStorage.setItem('chandrakant_portfolio_data_v2_projects', JSON.stringify(studioState.projects));
      localStorage.setItem('chandrakant_portfolio_data_v2_certifications', JSON.stringify(studioState.certifications));
      localStorage.setItem('chandrakant_portfolio_data_v2_skills', JSON.stringify(studioState.skills));
      localStorage.setItem('chandrakant_portfolio_data_v2_services', JSON.stringify(studioState.services));
      localStorage.setItem('chandrakant_portfolio_theme', JSON.stringify(studioState.theme));
    } catch (e) {
      console.error(e);
    }
  }, [studioState]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  const handleAuthenticated = () => {
    setIsAuthenticated(true);
    sessionStorage.setItem('chandrakant_studio_auth', 'true');
    showToast('Authenticated! Welcome Chandrakant.');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('chandrakant_studio_auth');
  };

  // Helper for image file uploads (Auto-compression to WebP/JPEG)
  const handleFileUpload = (e, callback) => {
    const file = e.target.files?.[0];
    if (file) {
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
    }
  };

  // 1. Replace an existing media asset file
  const handleReplaceAsset = (assetId, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const newPath = e.target.result;
      setStudioState((prev) => {
        const oldAsset = (prev.mediaAssets || []).find((a) => a.id === assetId);
        const oldPath = oldAsset?.path;

        // Update media list
        const updatedMedia = (prev.mediaAssets || []).map((asset) => {
          if (asset.id === assetId) {
            return { ...asset, path: newPath };
          }
          return asset;
        });

        // Automatically sync across portfolio where old image was used
        let updatedProfile = { ...prev.personalInfo };
        let updatedTheme = { ...prev.theme };
        if (oldPath && (prev.personalInfo.profileImage === oldPath || oldAsset?.category === 'Profile')) {
          updatedProfile.profileImage = newPath;
        }
        if (oldPath && (prev.personalInfo.logoImage === oldPath || oldAsset?.category === 'Logo')) {
          updatedProfile.logoImage = newPath;
        }

        const updatedProjects = (prev.projects || []).map((proj) => {
          if (oldPath && proj.image === oldPath) {
            return { ...proj, image: newPath };
          }
          return proj;
        });

        const updatedCerts = (prev.certifications || []).map((cert) => {
          if (oldPath && cert.image === oldPath) {
            return { ...cert, image: newPath };
          }
          return cert;
        });

        return {
          ...prev,
          mediaAssets: updatedMedia,
          personalInfo: updatedProfile,
          theme: updatedTheme,
          projects: updatedProjects,
          certifications: updatedCerts
        };
      });

      if (previewMediaModal && previewMediaModal.id === assetId) {
        setPreviewMediaModal((prev) => ({ ...prev, path: newPath }));
      }
      showToast('Image replaced across portfolio successfully!');
    };
    reader.readAsDataURL(file);
  };

  // 2. Save edited asset metadata
  const handleSaveAssetEdit = (assetId, newName, newCategory, customUrl) => {
    setStudioState((prev) => {
      const updatedMedia = (prev.mediaAssets || []).map((asset) => {
        if (asset.id === assetId) {
          return {
            ...asset,
            name: newName || asset.name,
            category: newCategory || asset.category,
            path: customUrl || asset.path
          };
        }
        return asset;
      });
      return { ...prev, mediaAssets: updatedMedia };
    });
    setEditingAsset(null);
    showToast('Asset details updated!');
  };

  // 3. Add brand new media file
  const handleAddNewMediaFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const newAsset = {
        id: `asset-${Date.now()}`,
        name: file.name.replace(/\.[^/.]+$/, ""),
        path: ev.target.result,
        category: 'Uploads'
      };
      setStudioState((prev) => ({
        ...prev,
        mediaAssets: [newAsset, ...(prev.mediaAssets || [])]
      }));
      showToast(`Added new media: ${file.name}`);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // 4. Delete media asset
  const handleDeleteAsset = (assetId) => {
    setStudioState((prev) => ({
      ...prev,
      mediaAssets: (prev.mediaAssets || []).filter((a) => a.id !== assetId)
    }));
    if (previewMediaModal?.id === assetId) {
      setPreviewMediaModal(null);
    }
    showToast('Asset removed from gallery');
  };

  // Services handlers
  const handleAddService = (e) => {
    e?.preventDefault();
    if (!serviceForm.title.trim()) {
      showToast('Please enter a service title');
      return;
    }
    const newService = {
      id: `svc-${Date.now()}`,
      title: serviceForm.title,
      description: serviceForm.description,
      features: serviceForm.features,
      color: serviceForm.color || '#f59e0b'
    };
    setStudioState((prev) => ({
      ...prev,
      services: [...(prev.services || []), newService]
    }));
    setServiceForm({ title: '', description: '', features: '', color: '#f59e0b' });
    setIsAddingService(false);
    showToast(`Added service: ${newService.title}`);
  };

  const handleDeleteService = (idx) => {
    setStudioState((prev) => {
      const updated = (prev.services || []).filter((_, i) => i !== idx);
      return { ...prev, services: updated };
    });
    showToast('Service deleted');
  };

  const handleResetServices = () => {
    setStudioState((prev) => ({
      ...prev,
      services: initialDefaultState.services
    }));
    showToast('Restored 6 default services!');
  };

  // Publish to Cloud handler
  const handlePublishLive = async () => {
    setIsPublishing(true);
    try {
      const result = await publishToCloud(studioState, syncConfig);
      saveSyncConfig({ ...syncConfig, lastSyncedAt: result.timestamp });
      setSyncConfigState((prev) => ({ ...prev, lastSyncedAt: result.timestamp }));
      showToast(result.message || 'Successfully Published to Live Portfolio!');
    } catch (err) {
      alert('Live Publish Error: ' + err.message);
    } finally {
      setIsPublishing(false);
    }
  };

  // IF NOT AUTHENTICATED -> SHOW MASTER PASSWORD LOCK
  if (!isAuthenticated) {
    return <BiometricAuthModal onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 flex flex-col font-sans selection:bg-amber-500/30 selection:text-amber-300">
      {/* Toast Alert */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 bg-emerald-950 text-emerald-200 border border-emerald-500/40 rounded-2xl shadow-2xl shadow-emerald-950/80 font-medium text-xs sm:text-sm backdrop-blur-xl"
          >
            <CheckCircle size={18} className="text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Asset Picker Modal */}
      {assetPickerTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-4xl bg-slate-900 border border-amber-500/30 rounded-3xl p-6 shadow-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
              <div>
                <h3 className="text-lg font-bold text-white font-display">Select from Existing Portfolio Images</h3>
                <p className="text-xs text-slate-400">Click any image to select it instantly.</p>
              </div>
              <button
                onClick={() => setAssetPickerTarget(null)}
                className="p-2 hover:bg-slate-800 rounded-xl text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 overflow-y-auto p-1">
              {(studioState.mediaAssets || initialDefaultState.mediaAssets).map((asset) => (
                <button
                  key={asset.id || asset.path}
                  onClick={() => {
                    assetPickerTarget(asset.path);
                    setAssetPickerTarget(null);
                    showToast(`Selected ${asset.name}`);
                  }}
                  className="group p-2 rounded-2xl bg-slate-950 border border-slate-800 hover:border-amber-400 text-left transition-all hover:scale-[1.02] cursor-pointer"
                >
                  <div className="w-full h-24 rounded-xl overflow-hidden bg-slate-900 border border-slate-800 mb-2">
                    <img src={asset.path} alt={asset.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  </div>
                  <span className="text-[11px] font-bold text-white block truncate">{asset.name}</span>
                  <span className="text-[10px] text-amber-400 font-mono">{asset.category}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Full Preview Media Modal with prominent Back & Action buttons */}
      {previewMediaModal && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewMediaModal(null);
          }}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-2xl flex flex-col items-center justify-center p-3 sm:p-6"
        >
          {/* Modal Card */}
          <div className="relative w-full max-w-4xl bg-slate-950 border border-amber-500/40 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
            {/* Top Bar with Prominent Back Button */}
            <div className="flex items-center justify-between px-5 py-3.5 bg-slate-900/90 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setPreviewMediaModal(null)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 hover:text-amber-200 border border-amber-500/30 text-xs sm:text-sm font-bold transition-all cursor-pointer shadow-sm"
                  title="Back to Gallery"
                >
                  <ArrowLeft size={16} />
                  <span>← Back to Gallery</span>
                </button>
                <div className="h-4 w-px bg-slate-700 hidden sm:block" />
                <span className="text-xs sm:text-sm font-bold text-white truncate max-w-[200px] sm:max-w-md">
                  {previewMediaModal.name}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                  {previewMediaModal.category}
                </span>
              </div>

              {/* Close X Button */}
              <button
                onClick={() => setPreviewMediaModal(null)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-red-500/20 hover:text-red-400 text-slate-400 flex items-center justify-center transition-all cursor-pointer"
                title="Close (Esc)"
              >
                <X size={16} />
              </button>
            </div>

            {/* Image Display Area */}
            <div className="flex-1 overflow-auto p-4 sm:p-6 flex items-center justify-center bg-slate-950/80 min-h-[300px]">
              <img
                src={previewMediaModal.path}
                alt={previewMediaModal.name}
                className="max-h-[60vh] max-w-full object-contain rounded-2xl shadow-xl border border-slate-800/80"
              />
            </div>

            {/* Bottom Actions Bar */}
            <div className="px-5 py-3.5 bg-slate-900/90 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-mono text-slate-400 truncate max-w-sm">
                {previewMediaModal.path}
              </span>

              <div className="flex items-center gap-2">
                {/* Replace Image Button inside Preview */}
                <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold transition-all cursor-pointer shadow-sm">
                  <Upload size={13} />
                  <span>Replace This Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleReplaceAsset(previewMediaModal.id, file);
                    }}
                  />
                </label>

                {/* Copy Path */}
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(previewMediaModal.path);
                    showToast(`Copied path: ${previewMediaModal.path}`);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy size={13} />
                  <span>Copy Path</span>
                </button>

                {/* Set as profile */}
                <button
                  onClick={() => {
                    setStudioState((prev) => ({
                      ...prev,
                      personalInfo: { ...prev.personalInfo, profileImage: previewMediaModal.path }
                    }));
                    showToast('Set as Profile Picture!');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold transition-all cursor-pointer"
                >
                  Set Profile
                </button>

                {/* Back / Close button */}
                <button
                  onClick={() => setPreviewMediaModal(null)}
                  className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all cursor-pointer"
                >
                  ← Back
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Asset Details Modal */}
      {editingAsset && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative w-full max-w-md bg-slate-950 border border-amber-500/40 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h4 className="text-base font-bold text-white flex items-center gap-2">
                <Edit3 size={16} className="text-amber-400" />
                <span>Edit Image Asset</span>
              </h4>
              <button
                onClick={() => setEditingAsset(null)}
                className="w-7 h-7 rounded-full bg-slate-900 hover:bg-slate-800 text-slate-400 flex items-center justify-center cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>

            <div className="flex items-center gap-3 p-3 bg-slate-900 rounded-xl border border-slate-800">
              <img src={editingAsset.path} alt={editingAsset.name} className="w-14 h-14 object-cover rounded-lg" />
              <div className="flex-1 min-w-0">
                <label className="text-[10px] font-bold text-amber-400 uppercase font-mono block">Replace Image File</label>
                <label className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold rounded-lg cursor-pointer transition-all mt-1 shadow-sm">
                  <Upload size={12} />
                  <span>Choose New File</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                          setEditingAsset((prev) => ({ ...prev, path: ev.target.result }));
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Asset Display Name</label>
                <input
                  type="text"
                  value={editingAsset.name}
                  onChange={(e) => setEditingAsset((prev) => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white font-semibold focus:border-amber-400 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Category</label>
                <select
                  value={editingAsset.category}
                  onChange={(e) => setEditingAsset((prev) => ({ ...prev, category: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white font-semibold focus:border-amber-400 outline-none cursor-pointer"
                >
                  <option value="Profile">Profile</option>
                  <option value="Projects">Projects</option>
                  <option value="Certificates">Certificates</option>
                  <option value="Logo">Logo</option>
                  <option value="Chatbot">Chatbot</option>
                  <option value="Uploads">Uploads</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Image Path / URL / Base64</label>
                <input
                  type="text"
                  value={editingAsset.path}
                  onChange={(e) => setEditingAsset((prev) => ({ ...prev, path: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-300 font-mono focus:border-amber-400 outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setEditingAsset(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  handleSaveAssetEdit(editingAsset.id, editingAsset.name, editingAsset.category, editingAsset.path);
                }}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold cursor-pointer transition-all shadow-md"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* In-App Live Portfolio Preview Modal */}
      {showLivePortfolioModal && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowLivePortfolioModal(false);
          }}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-2xl flex flex-col p-2 sm:p-4"
        >
          <div className="flex-1 w-full max-w-7xl mx-auto bg-slate-950 border border-amber-500/40 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
            {/* Top Controls Bar */}
            <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs sm:text-sm font-bold font-display text-white">Live Portfolio Preview</span>
                </div>

                <div className="h-4 w-px bg-slate-700 hidden sm:block" />

                {/* URL Input */}
                <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-950 border border-slate-700 rounded-xl text-xs font-mono text-slate-300">
                  <Globe size={13} className="text-amber-400 shrink-0" />
                  <input
                    type="text"
                    value={portfolioUrl}
                    onChange={(e) => {
                      setPortfolioUrl(e.target.value);
                      localStorage.setItem('chandrakant_portfolio_live_url', e.target.value);
                    }}
                    className="bg-transparent outline-none w-44 sm:w-64 text-amber-300 font-mono text-xs"
                    placeholder="http://localhost:5173"
                  />
                </div>
              </div>

              {/* Device Viewport Switcher & Action Buttons */}
              <div className="flex items-center gap-2">
                {/* Responsive View Switcher */}
                <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 gap-1">
                  <button
                    onClick={() => setPreviewDevice('desktop')}
                    className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                      previewDevice === 'desktop' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                    }`}
                    title="Desktop View (Full Width)"
                  >
                    <Monitor size={15} />
                  </button>
                  <button
                    onClick={() => setPreviewDevice('tablet')}
                    className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                      previewDevice === 'tablet' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                    }`}
                    title="Tablet View (768px)"
                  >
                    <Tablet size={15} />
                  </button>
                  <button
                    onClick={() => setPreviewDevice('mobile')}
                    className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                      previewDevice === 'mobile' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                    }`}
                    title="Mobile View (390px)"
                  >
                    <Smartphone size={15} />
                  </button>
                </div>

                {/* Reload Iframe */}
                <button
                  onClick={() => setIframeKey((prev) => prev + 1)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-amber-400 border border-slate-700 transition-all cursor-pointer"
                  title="Reload Live Portfolio"
                >
                  <RefreshCw size={15} />
                </button>

                {/* Open in New Window */}
                <a
                  href={portfolioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 hover:text-amber-200 border border-amber-500/30 text-xs font-bold transition-all cursor-pointer"
                >
                  <ExternalLink size={14} />
                  <span>Open in Tab</span>
                </a>

                {/* Close Modal */}
                <button
                  onClick={() => setShowLivePortfolioModal(false)}
                  className="w-8 h-8 rounded-full bg-slate-800 hover:bg-red-500/20 hover:text-red-400 text-slate-400 flex items-center justify-center transition-all cursor-pointer ml-1"
                  title="Close Preview (Esc)"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Iframe Viewport Container */}
            <div className="flex-1 bg-slate-950/80 overflow-auto flex items-center justify-center p-2 sm:p-4">
              <div
                className={`h-full bg-white rounded-2xl overflow-hidden shadow-2xl transition-all duration-300 border border-slate-800 ${
                  previewDevice === 'mobile'
                    ? 'w-[390px] max-w-full'
                    : previewDevice === 'tablet'
                    ? 'w-[768px] max-w-full'
                    : 'w-full'
                }`}
              >
                <iframe
                  key={iframeKey}
                  src={portfolioUrl}
                  title="Portfolio Live Preview"
                  className="w-full h-full border-0"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-2xl border-b border-slate-800/80 px-4 sm:px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-yellow-500 flex items-center justify-center text-slate-950 font-black shadow-md shadow-amber-500/20">
            <Sliders size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display font-extrabold text-base sm:text-lg text-white tracking-tight">
                Portfolio Control Studio
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                UNLOCKED
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono hidden sm:block">
              Dedicated Executive Studio • Chandrakant Chavan
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Quick View Portfolio Live In-App */}
          <button
            onClick={() => setShowLivePortfolioModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-amber-300 hover:text-white border border-amber-500/40 rounded-xl text-xs sm:text-sm font-bold transition-all shadow-md cursor-pointer hover:border-amber-400"
            title="Open Live Portfolio Preview inside Admin Studio"
          >
            <Eye size={15} className="text-amber-400" />
            <span className="hidden sm:inline">Preview Portfolio</span>
          </button>

          {/* Open in Separate Tab */}
          <a
            href={portfolioUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-amber-400 border border-slate-700 hover:border-amber-500/40 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer"
            title="Open Portfolio in New Tab (http://localhost:5173)"
          >
            <ExternalLink size={15} />
            <span className="hidden md:inline">Open Website</span>
          </a>

          <button
            onClick={handlePublishLive}
            disabled={isPublishing}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-slate-950 font-bold font-display rounded-xl shadow-lg shadow-amber-500/25 transition-all hover:scale-105 active:scale-95 text-xs sm:text-sm cursor-pointer disabled:opacity-50"
          >
            <Globe size={15} className={isPublishing ? 'animate-spin' : ''} />
            <span>{isPublishing ? 'Publishing...' : 'Publish Live'}</span>
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-950/30 hover:bg-red-950/60 text-red-300 border border-red-800/40 text-xs font-semibold transition-all cursor-pointer"
            title="Lock Studio"
          >
            <LogOut size={14} />
            <span className="hidden sm:inline">Lock</span>
          </button>
        </div>
      </header>

      {/* Main Grid: Navigation + Workspaces */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
        {/* Navigation Sidebar */}
        <aside className="lg:col-span-3 space-y-2">
          <div className="bg-slate-900/80 border border-slate-800/80 rounded-3xl p-2 sm:p-3 shadow-xl flex lg:flex-col gap-1.5 overflow-x-auto scrollbar-none">
            {[
              { id: 'theme', label: 'Design & Visual Theme', icon: Palette, count: null },
              { id: 'gallery', label: 'Media & Asset Gallery', icon: Images, count: (studioState.mediaAssets || []).length },
              { id: 'profile', label: 'Profile & Bio Info', icon: User, count: null },
              { id: 'projects', label: 'Deployed Projects', icon: FolderGit2, count: studioState.projects.length },
              { id: 'certifications', label: 'Certifications (12)', icon: Award, count: studioState.certifications.length },
              { id: 'skills', label: 'Skills & Tech Stack', icon: Zap, count: studioState.skills.length },
              { id: 'services', label: 'Services & Offerings', icon: Briefcase, count: (studioState.services || []).length },
              { id: 'chatbot', label: 'AI Chatbot Assistant', icon: Bot, count: null },
              { id: 'cloud', label: 'Cloud Live Sync', icon: Cloud, count: null },
              { id: 'security', label: 'Master Password', icon: Shield, count: null }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-2xl font-display text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer text-left ${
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
        </aside>

        {/* Content Area */}
        <main className="lg:col-span-9 bg-slate-900/70 border border-slate-800/80 rounded-3xl p-5 sm:p-8 shadow-2xl backdrop-blur-md min-h-[650px]">
          {/* TAB 1: DESIGN & VISUAL THEME */}
          {activeTab === 'theme' && (
            <div className="space-y-6">
              <div className="border-b border-slate-800 pb-4">
                <h3 className="text-xl sm:text-2xl font-bold font-display text-white flex items-center gap-2.5">
                  <Palette className="text-amber-400" />
                  <span>Visual Theme, Sizing & Aspect Ratios</span>
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  Adjust color accents, profile photo size, aspect ratios, typography scales, and border radiuses.
                </p>
              </div>

              {/* Color Swatches */}
              <div className="space-y-4 p-5 rounded-2xl bg-slate-950/70 border border-slate-800">
                <label className="block text-xs font-bold uppercase tracking-wider text-amber-400 font-mono">
                  Primary Theme Accent Color
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  {[
                    { name: 'Warm Amber (Default)', hex: '#f59e0b' },
                    { name: 'Pure Gold', hex: '#eab308' },
                    { name: 'Emerald Cyber', hex: '#10b981' },
                    { name: 'Electric Violet', hex: '#8b5cf6' },
                    { name: 'Cyan Neon', hex: '#06b6d4' },
                    { name: 'Rose Red', hex: '#f43f5e' }
                  ].map((color) => (
                    <button
                      key={color.hex}
                      onClick={() =>
                        setStudioState((prev) => ({
                          ...prev,
                          theme: { ...prev.theme, primaryColor: color.hex }
                        }))
                      }
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        studioState.theme.primaryColor === color.hex
                          ? 'border-white bg-slate-800 text-white shadow-md'
                          : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <span className="w-3.5 h-3.5 rounded-full shadow-sm" style={{ backgroundColor: color.hex }} />
                      <span>{color.name}</span>
                    </button>
                  ))}

                  <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-xl">
                    <span className="text-xs text-slate-400 font-mono">Custom:</span>
                    <input
                      type="color"
                      value={studioState.theme.primaryColor}
                      onChange={(e) =>
                        setStudioState((prev) => ({
                          ...prev,
                          theme: { ...prev.theme, primaryColor: e.target.value }
                        }))
                      }
                      className="w-7 h-7 rounded border-none bg-transparent cursor-pointer"
                    />
                    <span className="text-xs font-mono text-amber-400">{studioState.theme.primaryColor}</span>
                  </div>
                </div>
              </div>

              {/* Profile Image Dimensions & Live Preview Rendering */}
              <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-5">
                <label className="block text-xs font-bold uppercase tracking-wider text-amber-400 font-mono">
                  Hero Profile Image Dimensions & Styling
                </label>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  <div className="space-y-4">
                    {/* Size Slider */}
                    <div>
                      <div className="flex justify-between text-xs font-bold text-slate-300 mb-1.5">
                        <span>Max Width / Size</span>
                        <span className="text-amber-400 font-mono">{studioState.theme.heroProfileSize}px</span>
                      </div>
                      <input
                        type="range"
                        min="220"
                        max="520"
                        step="10"
                        value={studioState.theme.heroProfileSize}
                        onChange={(e) =>
                          setStudioState((prev) => ({
                            ...prev,
                            theme: { ...prev.theme, heroProfileSize: parseInt(e.target.value) }
                          }))
                        }
                        className="w-full accent-amber-500 cursor-pointer"
                      />
                    </div>

                    {/* Aspect Ratio Selector */}
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">Aspect Ratio</label>
                      <select
                        value={studioState.theme.heroProfileRatio}
                        onChange={(e) =>
                          setStudioState((prev) => ({
                            ...prev,
                            theme: { ...prev.theme, heroProfileRatio: e.target.value }
                          }))
                        }
                        className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white outline-none focus:border-amber-500"
                      >
                        <option value="720/1127">Original Portrait (720 : 1127)</option>
                        <option value="1/1">Square 1 : 1</option>
                        <option value="4/5">Modern Portrait (4 : 5)</option>
                        <option value="3/4">Classic (3 : 4)</option>
                      </select>
                    </div>

                    {/* Corner Radius */}
                    <div>
                      <div className="flex justify-between text-xs font-bold text-slate-300 mb-1.5">
                        <span>Corner Border Radius</span>
                        <span className="text-amber-400 font-mono">{studioState.theme.heroProfileRadius}px</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="60"
                        value={studioState.theme.heroProfileRadius}
                        onChange={(e) =>
                          setStudioState((prev) => ({
                            ...prev,
                            theme: { ...prev.theme, heroProfileRadius: parseInt(e.target.value) }
                          }))
                        }
                        className="w-full accent-amber-500 cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Visual Preview Box (Now with real image loading & photo controls!) */}
                  <div className="flex flex-col items-center justify-center p-5 bg-slate-900/90 rounded-2xl border border-slate-800 text-center">
                    <div className="flex items-center justify-between w-full mb-3 px-1">
                      <span className="text-xs text-amber-400 font-mono font-semibold">Live Preview Rendering</span>
                      <span className="text-[10px] font-mono text-slate-400 truncate max-w-[150px]">
                        {studioState.personalInfo.profileImage || '/profile.webp'}
                      </span>
                    </div>

                    <div
                      className="overflow-hidden transition-all duration-300 shadow-2xl border-2 border-amber-500/40 bg-slate-950 mb-3"
                      style={{
                        width: `${Math.min(220, studioState.theme.heroProfileSize / 1.7)}px`,
                        aspectRatio: studioState.theme.heroProfileRatio.replace('/', ' / '),
                        borderRadius: `${studioState.theme.heroProfileRadius / 1.8}px`
                      }}
                    >
                      <img
                        src={studioState.personalInfo.profileImage || '/profile.webp'}
                        alt="Profile Preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = '/profile.webp';
                        }}
                      />
                    </div>

                    {/* Quick Profile Image Switcher */}
                    <div className="w-full space-y-2 pt-2 border-t border-slate-800/80">
                      <div className="flex items-center justify-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={() => {
                            setStudioState((prev) => ({
                              ...prev,
                              personalInfo: { ...prev.personalInfo, profileImage: '/profile.webp' }
                            }));
                            showToast('Selected: Portrait Photo (/profile.webp)');
                          }}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            (studioState.personalInfo.profileImage === '/profile.webp' || !studioState.personalInfo.profileImage)
                              ? 'bg-amber-500 text-slate-950 shadow-sm'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                          }`}
                        >
                          Portrait Photo
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setStudioState((prev) => ({
                              ...prev,
                              personalInfo: { ...prev.personalInfo, profileImage: '/profile.png' }
                            }));
                            showToast('Selected: High-Res Photo (/profile.png)');
                          }}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            studioState.personalInfo.profileImage === '/profile.png'
                              ? 'bg-amber-500 text-slate-950 shadow-sm'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                          }`}
                        >
                          High-Res PNG
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setAssetPickerTarget(() => (selectedPath) => {
                              setStudioState((prev) => ({
                                ...prev,
                                personalInfo: { ...prev.personalInfo, profileImage: selectedPath }
                              }));
                            })
                          }
                          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold transition-all cursor-pointer"
                        >
                          Gallery
                        </button>

                        <label className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all cursor-pointer flex items-center gap-1">
                          <Upload size={12} />
                          <span>Upload</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleFileUpload(e, (dataUrl) => {
                                setStudioState((prev) => ({
                                  ...prev,
                                  personalInfo: { ...prev.personalInfo, profileImage: dataUrl }
                                }));
                              })
                            }
                          />
                        </label>
                      </div>

                      {studioState.personalInfo.profileImage !== '/profile.webp' && (
                        <button
                          type="button"
                          onClick={() => {
                            setStudioState((prev) => ({
                              ...prev,
                              personalInfo: { ...prev.personalInfo, profileImage: '/profile.webp' }
                            }));
                            showToast('Restored Chandrakant profile photo!');
                          }}
                          className="text-[11px] text-amber-400 hover:text-amber-300 font-mono underline cursor-pointer block text-center"
                        >
                          ← Restore Chandrakant's Real Photo
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Typography Scaling */}
              <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-4">
                <label className="block text-xs font-bold uppercase tracking-wider text-amber-400 font-mono">
                  Typography & Font Sizing
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Primary Font Family</label>
                    <select
                      value={studioState.theme.fontFamily}
                      onChange={(e) =>
                        setStudioState((prev) => ({
                          ...prev,
                          theme: { ...prev.theme, fontFamily: e.target.value }
                        }))
                      }
                      className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white"
                    >
                      <option value="Inter">Inter (Clean Modern Tech)</option>
                      <option value="Plus Jakarta Sans">Plus Jakarta Sans (Executive High-End)</option>
                      <option value="Outfit">Outfit (Crisp Geometric)</option>
                      <option value="JetBrains Mono">JetBrains Mono (Developer Focused)</option>
                    </select>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-300 mb-1.5">
                      <span>Heading Scale Factor</span>
                      <span className="text-amber-400 font-mono">{studioState.theme.headingScale}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.8"
                      max="1.3"
                      step="0.05"
                      value={studioState.theme.headingScale}
                      onChange={(e) =>
                        setStudioState((prev) => ({
                          ...prev,
                          theme: { ...prev.theme, headingScale: parseFloat(e.target.value) }
                        }))
                      }
                      className="w-full accent-amber-500 cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MEDIA & ASSET GALLERY */}
          {activeTab === 'gallery' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold font-display text-white flex items-center gap-2.5">
                    <Images className="text-amber-400" />
                    <span>Portfolio Media & Asset Gallery</span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 font-mono font-bold border border-amber-500/30">
                      {(studioState.mediaAssets || initialDefaultState.mediaAssets).length} Files
                    </span>
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Manage, preview, replace, or edit any image, project screenshot, or certificate in your portfolio.
                  </p>
                </div>

                {/* Upload New Image to Device */}
                <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-slate-950 rounded-xl text-xs sm:text-sm font-bold cursor-pointer transition-all shadow-md shadow-amber-500/20 shrink-0">
                  <Upload size={16} />
                  <span>Upload New Media File</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAddNewMediaFile}
                  />
                </label>
              </div>

              {/* Category Filter Pills */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                <span className="text-xs font-mono text-slate-400 flex items-center gap-1 shrink-0 mr-1">
                  <Filter size={12} className="text-amber-400" /> Filter:
                </span>
                {['All', 'Profile', 'Projects', 'Certificates', 'Logo', 'Chatbot', 'Uploads'].map((cat) => {
                  const isSelected = galleryFilter === cat;
                  const catCount = cat === 'All'
                    ? (studioState.mediaAssets || initialDefaultState.mediaAssets).length
                    : (studioState.mediaAssets || initialDefaultState.mediaAssets).filter((a) => a.category?.toLowerCase() === cat.toLowerCase()).length;
                  return (
                    <button
                      key={cat}
                      onClick={() => setGalleryFilter(cat)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-amber-500 text-slate-950 shadow-sm'
                          : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
                      }`}
                    >
                      <span>{cat}</span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                        isSelected ? 'bg-slate-950/20 text-slate-950' : 'bg-slate-800 text-slate-400'
                      }`}>
                        {catCount}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Media Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {(studioState.mediaAssets || initialDefaultState.mediaAssets)
                  .filter((a) => galleryFilter === 'All' || a.category?.toLowerCase() === galleryFilter.toLowerCase())
                  .map((asset) => (
                    <div
                      key={asset.id || asset.path}
                      className="group p-3 rounded-2xl bg-slate-950 border border-slate-800 hover:border-amber-500/40 flex flex-col justify-between transition-all hover:shadow-lg hover:shadow-amber-500/5"
                    >
                      {/* Image Thumbnail with Click to Preview */}
                      <div
                        onClick={() => setPreviewMediaModal(asset)}
                        className="relative w-full h-36 rounded-xl overflow-hidden bg-slate-900 border border-slate-800/80 mb-2.5 cursor-pointer group/img"
                        title="Click to view full preview"
                      >
                        <img
                          src={asset.path}
                          alt={asset.name}
                          className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            e.target.src = '/casesight-new.webp';
                          }}
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/img:opacity-100 flex flex-col items-center justify-center gap-1 transition-opacity text-white">
                          <Eye size={22} className="text-amber-400" />
                          <span className="text-[11px] font-bold">View Full Image</span>
                        </div>
                      </div>

                      <div>
                        <div className="flex items-start justify-between gap-1 mb-2">
                          <span className="text-xs font-bold text-white block truncate" title={asset.name}>
                            {asset.name}
                          </span>
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-amber-500/10 text-amber-400 shrink-0 border border-amber-500/20">
                            {asset.category}
                          </span>
                        </div>

                        {/* Primary Action Buttons: Replace & Edit */}
                        <div className="grid grid-cols-2 gap-1.5 mb-2">
                          {/* Replace Image Button */}
                          <label className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-[11px] font-bold transition-all cursor-pointer shadow-sm">
                            <Upload size={12} />
                            <span>Replace</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleReplaceAsset(asset.id, file);
                              }}
                            />
                          </label>

                          {/* Edit Details Button */}
                          <button
                            onClick={() => setEditingAsset(asset)}
                            className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 hover:border-amber-400 text-[11px] font-semibold transition-all cursor-pointer"
                          >
                            <Edit3 size={12} className="text-amber-400" />
                            <span>Edit</span>
                          </button>
                        </div>

                        {/* Secondary Action Buttons: Copy Path, Use, Delete */}
                        <div className="flex items-center gap-1 pt-1.5 border-t border-slate-900">
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(asset.path);
                              showToast(`Copied path: ${asset.path}`);
                            }}
                            className="flex-1 py-1 rounded-md bg-slate-900 hover:bg-slate-800 text-[10px] text-slate-300 font-mono flex items-center justify-center gap-1 cursor-pointer"
                            title="Copy path to clipboard"
                          >
                            <Copy size={10} /> Path
                          </button>

                          <button
                            onClick={() => {
                              setStudioState((prev) => ({
                                ...prev,
                                personalInfo: { ...prev.personalInfo, profileImage: asset.path }
                              }));
                              showToast(`Set as Profile Photo!`);
                            }}
                            className="px-2 py-1 rounded-md bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 text-[10px] font-bold cursor-pointer"
                            title="Set as Hero Profile Picture"
                          >
                            Profile
                          </button>

                          <button
                            onClick={() => handleDeleteAsset(asset.id)}
                            className="p-1 rounded-md hover:bg-red-950/50 text-slate-500 hover:text-red-400 transition-colors cursor-pointer"
                            title="Delete asset from gallery"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* TAB 3: PROFILE & BIO */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div className="border-b border-slate-800 pb-4">
                <h3 className="text-xl sm:text-2xl font-bold font-display text-white flex items-center gap-2.5">
                  <User className="text-amber-400" />
                  <span>Profile, Personal Bio & Images</span>
                </h3>
              </div>

              {/* Profile & Logo Image Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-5 rounded-2xl bg-slate-950/70 border border-slate-800">
                {/* Profile Picture */}
                <div className="space-y-3">
                  <label className="block text-xs font-bold uppercase tracking-wider text-amber-400 font-mono">
                    Profile Picture
                  </label>
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 rounded-2xl bg-slate-800 border-2 border-amber-500/40 overflow-hidden shrink-0 shadow-md">
                      <img
                        src={studioState.personalInfo.profileImage || '/profile.webp'}
                        alt="Profile Preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = '/profile.webp';
                        }}
                      />
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="flex gap-2">
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold cursor-pointer transition-all">
                          <Upload size={14} />
                          <span>Upload File</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleFileUpload(e, (dataUrl) =>
                                setStudioState((prev) => ({
                                  ...prev,
                                  personalInfo: { ...prev.personalInfo, profileImage: dataUrl }
                                }))
                              )
                            }
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setAssetPickerTarget(() => (selectedPath) =>
                              setStudioState((prev) => ({
                                ...prev,
                                personalInfo: { ...prev.personalInfo, profileImage: selectedPath }
                              }))
                            )
                          }
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold"
                        >
                          Pick from Gallery
                        </button>
                      </div>
                      <input
                        type="text"
                        value={studioState.personalInfo.profileImage}
                        onChange={(e) =>
                          setStudioState((prev) => ({
                            ...prev,
                            personalInfo: { ...prev.personalInfo, profileImage: e.target.value }
                          }))
                        }
                        className="w-full text-xs px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-slate-300 font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* Navbar Logo */}
                <div className="space-y-3">
                  <label className="block text-xs font-bold uppercase tracking-wider text-amber-400 font-mono">
                    Brand Logo
                  </label>
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 rounded-2xl bg-slate-800 border-2 border-amber-500/40 p-2 flex items-center justify-center overflow-hidden shrink-0 shadow-md">
                      <img
                        src={studioState.personalInfo.logoImage || '/clogo.webp'}
                        alt="Logo"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex-1 space-y-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold cursor-pointer transition-all">
                        <Upload size={14} />
                        <span>Upload Logo</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(e, (dataUrl) =>
                              setStudioState((prev) => ({
                                ...prev,
                                personalInfo: { ...prev.personalInfo, logoImage: dataUrl }
                              }))
                            )
                          }
                        />
                      </label>
                      <input
                        type="text"
                        value={studioState.personalInfo.logoImage}
                        onChange={(e) =>
                          setStudioState((prev) => ({
                            ...prev,
                            personalInfo: { ...prev.personalInfo, logoImage: e.target.value }
                          }))
                        }
                        className="w-full text-xs px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-slate-300 font-mono"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Names */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">First Name</label>
                  <input
                    type="text"
                    value={studioState.personalInfo.name}
                    onChange={(e) =>
                      setStudioState((prev) => ({
                        ...prev,
                        personalInfo: { ...prev.personalInfo, name: e.target.value }
                      }))
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">Last Name</label>
                  <input
                    type="text"
                    value={studioState.personalInfo.lastName}
                    onChange={(e) =>
                      setStudioState((prev) => ({
                        ...prev,
                        personalInfo: { ...prev.personalInfo, lastName: e.target.value }
                      }))
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">Brand Logo Name</label>
                  <input
                    type="text"
                    value={studioState.personalInfo.brandName}
                    onChange={(e) =>
                      setStudioState((prev) => ({
                        ...prev,
                        personalInfo: { ...prev.personalInfo, brandName: e.target.value }
                      }))
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white"
                  />
                </div>
              </div>

              {/* Bio */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Bio Text</label>
                <textarea
                  rows={4}
                  value={studioState.personalInfo.bio}
                  onChange={(e) =>
                    setStudioState((prev) => ({
                      ...prev,
                      personalInfo: { ...prev.personalInfo, bio: e.target.value }
                    }))
                  }
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white resize-none"
                />
              </div>

              {/* 4 Stats Cards */}
              <div className="space-y-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-amber-400 font-mono">
                  Hero 4 Metric Cards (9+, 3, BCA, 12)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {studioState.personalInfo.stats.map((stat, idx) => (
                    <div key={idx} className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                      <span className="text-[10px] text-slate-500 font-mono">Card {idx + 1}</span>
                      <input
                        type="text"
                        value={stat.number}
                        onChange={(e) => {
                          const newStats = [...studioState.personalInfo.stats];
                          newStats[idx].number = e.target.value;
                          setStudioState((prev) => ({
                            ...prev,
                            personalInfo: { ...prev.personalInfo, stats: newStats }
                          }));
                        }}
                        className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-amber-400 font-black text-lg font-display"
                      />
                      <input
                        type="text"
                        value={stat.label}
                        onChange={(e) => {
                          const newStats = [...studioState.personalInfo.stats];
                          newStats[idx].label = e.target.value;
                          setStudioState((prev) => ({
                            ...prev,
                            personalInfo: { ...prev.personalInfo, stats: newStats }
                          }));
                        }}
                        className="w-full px-2 py-1 bg-slate-900 border border-slate-700 rounded-lg text-slate-300 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Languages Known Manager */}
              <div className="space-y-3 pt-3 border-t border-slate-800/80">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-amber-400 font-mono">
                      Languages Known & Fluency Levels
                    </label>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Display multilingual badges with proficiency tags on the About Me section.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const current = studioState.personalInfo.languages || [
                        { name: "English", level: "Professional" },
                        { name: "Hindi", level: "Fluent" },
                        { name: "Kannada", level: "Basic / Working" }
                      ];
                      setStudioState((prev) => ({
                        ...prev,
                        personalInfo: {
                          ...prev.personalInfo,
                          languages: [...current, { name: "New Language", level: "Conversational" }]
                        }
                      }));
                    }}
                    className="px-3 py-1.5 text-xs bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-xl transition-colors font-semibold"
                  >
                    + Add Language
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(studioState.personalInfo.languages || [
                    { name: "English", level: "Professional" },
                    { name: "Hindi", level: "Fluent" },
                    { name: "Kannada", level: "Basic / Working" }
                  ]).map((lang, lIdx) => (
                    <div key={lIdx} className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2 relative group">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-slate-500 font-mono">Language #{lIdx + 1}</span>
                        <button
                          type="button"
                          onClick={() => {
                            const langs = (studioState.personalInfo.languages || [
                              { name: "English", level: "Professional" },
                              { name: "Hindi", level: "Fluent" },
                              { name: "Kannada", level: "Basic / Working" }
                            ]).filter((_, i) => i !== lIdx);
                            setStudioState((prev) => ({
                              ...prev,
                              personalInfo: { ...prev.personalInfo, languages: langs }
                            }));
                          }}
                          className="text-[10px] text-red-400 hover:text-red-300 transition-colors"
                        >
                          Remove
                        </button>
                      </div>
                      <input
                        type="text"
                        value={lang.name}
                        placeholder="Language Name"
                        onChange={(e) => {
                          const langs = [...(studioState.personalInfo.languages || [
                            { name: "English", level: "Professional" },
                            { name: "Hindi", level: "Fluent" },
                            { name: "Kannada", level: "Basic / Working" }
                          ])];
                          langs[lIdx].name = e.target.value;
                          setStudioState((prev) => ({
                            ...prev,
                            personalInfo: { ...prev.personalInfo, languages: langs }
                          }));
                        }}
                        className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white font-semibold text-sm"
                      />
                      <input
                        type="text"
                        value={lang.level}
                        placeholder="Level (e.g. Fluent, Native)"
                        onChange={(e) => {
                          const langs = [...(studioState.personalInfo.languages || [
                            { name: "English", level: "Professional" },
                            { name: "Hindi", level: "Fluent" },
                            { name: "Kannada", level: "Basic / Working" }
                          ])];
                          langs[lIdx].level = e.target.value;
                          setStudioState((prev) => ({
                            ...prev,
                            personalInfo: { ...prev.personalInfo, languages: langs }
                          }));
                        }}
                        className="w-full px-2 py-1 bg-slate-900 border border-slate-700 rounded-lg text-amber-300 text-xs font-mono"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: DEPLOYED PROJECTS */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold font-display text-white flex items-center gap-2.5">
                    <FolderGit2 className="text-amber-400" />
                    <span>Projects & Deployed Works</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Upload screenshots or choose from existing project images, add tech tags, and live URLs.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditingProject(null);
                    setProjectForm({
                      title: '',
                      description: '',
                      type: 'fullstack',
                      technologies: 'Java, Spring Boot, React.js, MongoDB',
                      highlights: 'Scalable REST API\nRole-Based Access Control\nInteractive Dashboard',
                      image: '/casesight-new.webp',
                      demoUrl: 'https://',
                      githubUrl: 'https://github.com/chandrakant-chavan',
                      color: '#f59e0b'
                    });
                    setIsAddingProject(true);
                  }}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs sm:text-sm shadow-md shadow-amber-500/20"
                >
                  <Plus size={16} />
                  <span>Add New Project</span>
                </button>
              </div>

              {/* Add / Edit Project */}
              {(isAddingProject || editingProject) && (
                <div className="p-5 sm:p-6 rounded-2xl bg-slate-950 border-2 border-amber-500/40 space-y-5 shadow-2xl">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                    <h4 className="font-bold font-display text-white text-base sm:text-lg flex items-center gap-2">
                      <FolderGit2 className="text-amber-400" size={18} />
                      <span>{editingProject ? `Edit Project: "${editingProject.title}"` : 'Create New Project'}</span>
                    </h4>
                    <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      Live Portfolio Sync
                    </span>
                  </div>

                  {/* Title & Category */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-slate-300 mb-1">Project Title</label>
                      <input
                        type="text"
                        value={projectForm.title}
                        placeholder="e.g. MedVeda — Secure Medical Product Transport (Blockchain)"
                        onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">Category / Type</label>
                      <select
                        value={projectForm.type}
                        onChange={(e) => setProjectForm({ ...projectForm, type: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white focus:border-amber-400 focus:outline-none"
                      >
                        <option value="fullstack">Full Stack (Java/Spring/MERN/PHP)</option>
                        <option value="web">Web Application</option>
                        <option value="mobile">Mobile / PWA</option>
                      </select>
                    </div>
                  </div>

                  {/* Description Paragraph */}
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Project Description (Detailed Overview)
                    </label>
                    <textarea
                      rows={3}
                      value={projectForm.description || ''}
                      placeholder="Explain what the project does, problem solved, architecture used, or business value..."
                      onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white focus:border-amber-400 focus:outline-none leading-relaxed"
                    />
                  </div>

                  {/* Technologies Tags */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold text-slate-300">
                        Tech Stack & Skills (Comma-separated)
                      </label>
                      <span className="text-[11px] text-slate-500 font-mono">
                        Shown as rounded skill badges
                      </span>
                    </div>
                    <input
                      type="text"
                      value={projectForm.technologies || ''}
                      placeholder="PHP, Node.js, Laravel, Blockchain, REST APIs, MySQL"
                      onChange={(e) => setProjectForm({ ...projectForm, technologies: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white font-mono focus:border-amber-400 focus:outline-none"
                    />
                    {/* Quick Chip Inserter */}
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      <span className="text-[11px] text-slate-500 self-center mr-1">Quick Add:</span>
                      {['Java', 'Spring Boot', 'React.js', 'MongoDB', 'PHP', 'MySQL', 'Laravel', 'REST APIs', 'Blockchain', 'JavaScript', 'HTML5/CSS3'].map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => {
                            const current = (projectForm.technologies || '').split(',').map((t) => t.trim()).filter(Boolean);
                            if (!current.includes(chip)) {
                              setProjectForm({
                                ...projectForm,
                                technologies: [...current, chip].join(', ')
                              });
                            }
                          }}
                          className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-amber-500/20 text-slate-300 hover:text-amber-400 border border-slate-700 text-[10px] font-mono transition-colors"
                        >
                          +{chip}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Key Highlights Bullet Points */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold text-slate-300">
                        Key Highlights (One bullet point per line)
                      </label>
                      <span className="text-[11px] text-amber-400/80 font-mono">
                        Rendered with colored bullet dots on card
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      value={projectForm.highlights || ''}
                      placeholder={"Blockchain Supply Chain\nAnti-Counterfeit Protection\nReal-Time Tracking Logs\nTamper-Proof Verification"}
                      onChange={(e) => setProjectForm({ ...projectForm, highlights: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white focus:border-amber-400 focus:outline-none font-sans leading-relaxed"
                    />
                    <span className="text-[11px] text-slate-500 mt-1 block">
                      Tip: Enter each milestone or standout feature on a new line (e.g. "Spring Boot Architecture", "Role-Based Access Control").
                    </span>
                  </div>

                  {/* Screenshot Upload or Gallery Pick */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center p-3.5 bg-slate-900/60 rounded-xl border border-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="w-20 h-14 rounded-lg bg-slate-800 overflow-hidden shrink-0 border border-slate-700">
                        <img src={projectForm.image} alt="Screenshot" className="w-full h-full object-cover" />
                      </div>
                      <div className="space-y-1">
                        <span className="text-xs font-bold text-slate-300 block">Project Screenshot</span>
                        <div className="flex gap-2">
                          <label className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-lg text-xs font-bold cursor-pointer">
                            <Upload size={12} />
                            <span>Upload File</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) =>
                                handleFileUpload(e, (dataUrl) =>
                                  setProjectForm((prev) => ({ ...prev, image: dataUrl }))
                                )
                              }
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              setAssetPickerTarget(() => (selectedPath) =>
                                setProjectForm((prev) => ({ ...prev, image: selectedPath }))
                              )
                            }
                            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium"
                          >
                            Gallery
                          </button>
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Image Path / URL</label>
                      <input
                        type="text"
                        value={projectForm.image}
                        onChange={(e) => setProjectForm({ ...projectForm, image: e.target.value })}
                        className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs font-mono text-slate-300"
                      />
                    </div>
                  </div>

                  {/* URLs & Accent Color */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">Live Demo URL</label>
                      <input
                        type="text"
                        value={projectForm.demoUrl}
                        placeholder="https://example.com or #"
                        onChange={(e) => setProjectForm({ ...projectForm, demoUrl: e.target.value })}
                        className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">GitHub Repo URL</label>
                      <input
                        type="text"
                        value={projectForm.githubUrl}
                        placeholder="https://github.com/..."
                        onChange={(e) => setProjectForm({ ...projectForm, githubUrl: e.target.value })}
                        className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">Highlight Bullet Color</label>
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="color"
                          value={projectForm.color || '#f59e0b'}
                          onChange={(e) => setProjectForm({ ...projectForm, color: e.target.value })}
                          className="w-8 h-8 rounded-lg cursor-pointer bg-slate-900 border border-slate-700 p-0.5"
                        />
                        <div className="flex gap-1.5">
                          {['#dc2626', '#f59e0b', '#059669', '#8b5cf6', '#2563eb'].map((c) => (
                            <button
                              key={c}
                              type="button"
                              onClick={() => setProjectForm({ ...projectForm, color: c })}
                              className={`w-6 h-6 rounded-full border transition-transform hover:scale-110 ${
                                projectForm.color === c ? 'ring-2 ring-amber-400 scale-105' : 'border-white/20'
                              }`}
                              style={{ backgroundColor: c }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingProject(false);
                        setEditingProject(null);
                      }}
                      className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold hover:bg-slate-700 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!projectForm.title.trim()) {
                          showToast('Please enter a project title');
                          return;
                        }
                        const techArr = typeof projectForm.technologies === 'string'
                          ? projectForm.technologies.split(',').map((t) => t.trim()).filter(Boolean)
                          : (projectForm.technologies || []);

                        const highlightsArr = typeof projectForm.highlights === 'string'
                          ? projectForm.highlights.split('\n').map((h) => h.trim()).filter(Boolean)
                          : (projectForm.highlights || []);

                        const item = {
                          ...projectForm,
                          id: editingProject ? editingProject.id : 'proj-' + Date.now(),
                          technologies: techArr,
                          highlights: highlightsArr,
                          color: projectForm.color || '#f59e0b'
                        };

                        if (editingProject) {
                          setStudioState((prev) => ({
                            ...prev,
                            projects: prev.projects.map((p) => (p.id === editingProject.id ? item : p))
                          }));
                        } else {
                          setStudioState((prev) => ({
                            ...prev,
                            projects: [item, ...prev.projects]
                          }));
                        }
                        setIsAddingProject(false);
                        setEditingProject(null);
                        showToast('Project saved successfully!');
                      }}
                      className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-bold text-xs sm:text-sm hover:from-amber-600 hover:to-yellow-600 transition-all shadow-md shadow-amber-500/20"
                    >
                      Save Project
                    </button>
                  </div>
                </div>
              )}

              {/* Projects List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {studioState.projects.map((proj, idx) => (
                  <div
                    key={proj.id}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', String(idx));
                      setDraggedStudioProjectIdx(idx);
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      const fromIdx = draggedStudioProjectIdx !== null ? draggedStudioProjectIdx : parseInt(e.dataTransfer.getData('text/plain'), 10);
                      if (!isNaN(fromIdx) && fromIdx !== idx) {
                        reorderStudioProjectToPosition(fromIdx, idx);
                        showToast(`Moved "${studioState.projects[fromIdx]?.title || 'Project'}" to position #${idx + 1}`);
                      }
                      setDraggedStudioProjectIdx(null);
                    }}
                    className={`p-4 sm:p-5 rounded-2xl bg-slate-950 border flex flex-col justify-between space-y-4 transition-all ${
                      draggedStudioProjectIdx === idx
                        ? 'border-amber-500 opacity-60 scale-[0.99] shadow-lg shadow-amber-500/10'
                        : 'border-slate-800/90 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      {/* Rearrange Bar */}
                      <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-slate-800/80">
                        <div className="flex items-center gap-2">
                          <div
                            className="cursor-grab active:cursor-grabbing p-1 rounded-md text-slate-500 hover:text-amber-400 hover:bg-slate-900 transition-colors"
                            title="Drag to rearrange position"
                          >
                            <GripVertical size={16} />
                          </div>
                          <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                            #{idx + 1}
                          </span>
                          <span className="text-[11px] text-slate-400 font-mono hidden sm:inline">Position</span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] text-slate-500 font-mono hidden sm:inline">Order:</span>
                          <button
                            type="button"
                            onClick={() => {
                              moveStudioProject(idx, -1);
                              showToast(`Moved "${proj.title}" up to #${idx}`);
                            }}
                            disabled={idx === 0}
                            className={`p-1.5 rounded-lg border transition-all ${
                              idx === 0
                                ? 'opacity-30 border-slate-800 text-slate-600 cursor-not-allowed'
                                : 'border-slate-700 bg-slate-900 hover:bg-amber-500/20 hover:border-amber-500/40 text-amber-400 cursor-pointer active:scale-95'
                            }`}
                            title="Move Up / Earlier"
                          >
                            <ArrowUp size={13} />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              moveStudioProject(idx, 1);
                              showToast(`Moved "${proj.title}" down to #${idx + 2}`);
                            }}
                            disabled={idx === studioState.projects.length - 1}
                            className={`p-1.5 rounded-lg border transition-all ${
                              idx === studioState.projects.length - 1
                                ? 'opacity-30 border-slate-800 text-slate-600 cursor-not-allowed'
                                : 'border-slate-700 bg-slate-900 hover:bg-amber-500/20 hover:border-amber-500/40 text-amber-400 cursor-pointer active:scale-95'
                            }`}
                            title="Move Down / Later"
                          >
                            <ArrowDown size={13} />
                          </button>

                          <select
                            value={idx + 1}
                            onChange={(e) => {
                              const targetPos = parseInt(e.target.value, 10) - 1;
                              reorderStudioProjectToPosition(idx, targetPos);
                              showToast(`Moved "${proj.title}" to position #${targetPos + 1}`);
                            }}
                            className="px-2 py-1 text-xs bg-slate-900 border border-slate-700 rounded-lg text-white font-mono outline-none hover:border-amber-500 cursor-pointer"
                            title="Select exact position"
                          >
                            {studioState.projects.map((_, pIdx) => (
                              <option key={pIdx} value={pIdx + 1}>
                                Pos #{pIdx + 1}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Top Header: Image + Title + Category */}
                      <div className="flex items-start gap-3">
                        <div className="w-20 h-14 rounded-xl bg-slate-800 overflow-hidden shrink-0 border border-slate-700">
                          <img src={proj.image} alt={proj.title} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-400 font-bold border border-amber-500/30 uppercase">
                              {proj.type}
                            </span>
                          </div>
                          <h4 className="font-bold text-white text-sm sm:text-base font-display line-clamp-1">{proj.title}</h4>
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-xs text-slate-400 line-clamp-2 mt-2 leading-relaxed">
                        {proj.description}
                      </p>

                      {/* Tech Stack Chips */}
                      {Array.isArray(proj.technologies) && proj.technologies.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {proj.technologies.map((t) => (
                            <span key={t} className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-slate-300 font-mono text-[10px]">
                              {t}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Key Highlights */}
                      {Array.isArray(proj.highlights) && proj.highlights.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-slate-900 space-y-1">
                          <span className="text-[10px] uppercase tracking-wider font-mono text-slate-500 block font-bold">
                            Key Highlights:
                          </span>
                          {proj.highlights.slice(0, 3).map((hl, hIdx) => (
                            <div key={hIdx} className="flex items-center gap-2 text-[11px] text-slate-300">
                              <span
                                className="w-1.5 h-1.5 rounded-full shrink-0"
                                style={{ backgroundColor: proj.color || '#f59e0b' }}
                              />
                              <span className="truncate">{hl}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Bottom Action Footer */}
                    <div className="flex justify-between items-center pt-3 border-t border-slate-800/80">
                      <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
                        {proj.demoUrl && proj.demoUrl !== '#' && (
                          <span className="text-emerald-400 flex items-center gap-1">● Live Demo</span>
                        )}
                        {proj.githubUrl && proj.githubUrl !== '#' && (
                          <span className="text-slate-400 flex items-center gap-1">● GitHub</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setEditingProject(proj);
                            setProjectForm({
                              ...proj,
                              description: proj.description || '',
                              technologies: Array.isArray(proj.technologies) ? proj.technologies.join(', ') : (proj.technologies || ''),
                              highlights: Array.isArray(proj.highlights) ? proj.highlights.join('\n') : (proj.highlights || ''),
                              color: proj.color || '#f59e0b',
                              demoUrl: proj.demoUrl || '',
                              githubUrl: proj.githubUrl || ''
                            });
                          }}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-amber-500/20 text-amber-400 border border-slate-700 hover:border-amber-500/40 text-xs font-bold transition-colors"
                        >
                          <Edit3 size={13} />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Delete "${proj.title}"?`)) {
                              setStudioState((prev) => ({
                                ...prev,
                                projects: prev.projects.filter((p) => p.id !== proj.id)
                              }));
                              showToast('Project removed');
                            }
                          }}
                          className="p-1.5 rounded-lg bg-red-950/40 hover:bg-red-950/70 text-red-400 border border-red-900/40 transition-colors"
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

          {/* TAB 5: CERTIFICATIONS (ALL 12 REAL CERTIFICATES) */}
          {activeTab === 'certifications' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold font-display text-white flex items-center gap-2.5">
                    <Award className="text-amber-400" />
                    <span>Official Verified Certifications</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Upload official certificates or select from the 12 verified portfolio credentials.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditingCert(null);
                    setCertForm({
                      title: '',
                      issuer: 'Oracle / Google',
                      year: '2026',
                      badge: '📜',
                      image: '/cirtificats/Oracle Certified Foundations Associate Agentic AI Certified Foundations Associate.webp',
                      link: '#'
                    });
                    setIsAddingCert(true);
                  }}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs sm:text-sm"
                >
                  <Plus size={16} />
                  <span>Upload Certificate</span>
                </button>
              </div>

              {/* Add / Edit Cert */}
              {(isAddingCert || editingCert) && (
                <div className="p-5 rounded-2xl bg-slate-950 border-2 border-amber-500/40 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">Title</label>
                      <input
                        type="text"
                        value={certForm.title}
                        onChange={(e) => setCertForm({ ...certForm, title: e.target.value })}
                        className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">Issuer</label>
                      <input
                        type="text"
                        value={certForm.issuer}
                        onChange={(e) => setCertForm({ ...certForm, issuer: e.target.value })}
                        className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-4 p-3.5 bg-slate-900/60 rounded-xl border border-slate-800">
                    <div className="w-16 h-12 rounded-lg bg-slate-800 overflow-hidden shrink-0">
                      <img src={certForm.image} alt="Cert" className="w-full h-full object-cover" />
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs font-bold text-slate-300 block">Certificate Image</span>
                      <div className="flex gap-2">
                        <label className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-lg text-xs font-bold cursor-pointer">
                          <Upload size={12} />
                          <span>Upload File</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleFileUpload(e, (dataUrl) =>
                                setCertForm((prev) => ({ ...prev, image: dataUrl }))
                              )
                            }
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setAssetPickerTarget(() => (selectedPath) =>
                              setCertForm((prev) => ({ ...prev, image: selectedPath }))
                            )
                          }
                          className="px-2.5 py-1 bg-slate-800 text-slate-300 rounded-lg text-xs"
                        >
                          Choose from 12 Certs
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingCert(false);
                        setEditingCert(null);
                      }}
                      className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!certForm.title.trim()) return;
                        const item = {
                          ...certForm,
                          id: editingCert ? editingCert.id : 'cert-' + Date.now()
                        };
                        if (editingCert) {
                          setStudioState((prev) => ({
                            ...prev,
                            certifications: prev.certifications.map((c) => (c.id === editingCert.id ? item : c))
                          }));
                        } else {
                          setStudioState((prev) => ({
                            ...prev,
                            certifications: [item, ...prev.certifications]
                          }));
                        }
                        setIsAddingCert(false);
                        setEditingCert(null);
                        showToast('Certificate saved!');
                      }}
                      className="px-5 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs"
                    >
                      Save Certificate
                    </button>
                  </div>
                </div>
              )}

              {/* Certs List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {studioState.certifications.map((cert) => (
                  <div key={cert.id} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-16 h-12 rounded-xl bg-slate-800 overflow-hidden shrink-0 border border-slate-700">
                        <img src={cert.image} alt={cert.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-white text-sm truncate font-display">{cert.title}</h4>
                        <p className="text-xs text-amber-400 font-mono">{cert.issuer} • {cert.year}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setEditingCert(cert);
                          setCertForm(cert);
                        }}
                        className="p-1.5 rounded-lg bg-slate-800 text-amber-400"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Delete "${cert.title}"?`)) {
                            setStudioState((prev) => ({
                              ...prev,
                              certifications: prev.certifications.filter((c) => c.id !== cert.id)
                            }));
                            showToast('Certificate deleted');
                          }
                        }}
                        className="p-1.5 rounded-lg bg-red-950/40 text-red-400"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: SKILLS */}
          {activeTab === 'skills' && (
            <div className="space-y-6">
              <div className="border-b border-slate-800 pb-4">
                <h3 className="text-xl sm:text-2xl font-bold font-display text-white flex items-center gap-2.5">
                  <Zap className="text-amber-400" />
                  <span>Technical Skills Stack</span>
                </h3>
              </div>

              {/* Add Skill Form */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Skill Name</label>
                  <input
                    type="text"
                    value={newSkillForm.name}
                    onChange={(e) => setNewSkillForm({ ...newSkillForm, name: e.target.value })}
                    placeholder="e.g. Next.js / AWS"
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Category</label>
                  <select
                    value={newSkillForm.category}
                    onChange={(e) => setNewSkillForm({ ...newSkillForm, category: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white"
                  >
                    <option value="Programming">Programming</option>
                    <option value="Backend">Backend</option>
                    <option value="Frontend">Frontend</option>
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
                    setStudioState((prev) => ({
                      ...prev,
                      skills: [...prev.skills, newSkillForm]
                    }));
                    setNewSkillForm({ ...newSkillForm, name: '', level: 85 });
                    showToast('Skill added!');
                  }}
                  className="py-2.5 px-4 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs"
                >
                  Add Skill
                </button>
              </div>

              {/* Skills Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {studioState.skills.map((s) => (
                  <div key={s.name} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                    <span className="font-bold text-white">{s.name}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-amber-400">{s.level}%</span>
                      <button
                        onClick={() => {
                          setStudioState((prev) => ({
                            ...prev,
                            skills: prev.skills.filter((sk) => sk.name !== s.name)
                          }));
                          showToast('Skill removed');
                        }}
                        className="text-slate-500 hover:text-red-400"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 7: SERVICES */}
          {activeTab === 'services' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold font-display text-white flex items-center gap-2.5">
                    <Briefcase className="text-amber-400" />
                    <span>Services & Core Offerings</span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 font-mono font-bold border border-amber-500/30">
                      {(studioState.services || []).length} Services
                    </span>
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Manage service offerings, descriptions, deliverables, and consultation categories shown on your portfolio.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleResetServices}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-xs font-bold transition-all cursor-pointer"
                    title="Restore default 6 services"
                  >
                    <RotateCcw size={14} className="text-amber-400" />
                    <span>Restore 6 Defaults</span>
                  </button>

                  <button
                    onClick={() => setIsAddingService(true)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-slate-950 text-xs sm:text-sm font-bold transition-all shadow-md shadow-amber-500/20 cursor-pointer"
                  >
                    <Plus size={16} />
                    <span>Add New Service</span>
                  </button>
                </div>
              </div>

              {/* Add New Service Form / Modal */}
              {isAddingService && (
                <div className="p-5 rounded-3xl bg-slate-900 border border-amber-500/40 space-y-4 shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <Plus size={16} className="text-amber-400" />
                      <span>Create New Service Offering</span>
                    </h4>
                    <button
                      onClick={() => setIsAddingService(false)}
                      className="w-7 h-7 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
                    >
                      <X size={14} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono text-slate-400 mb-1">Service Title</label>
                      <input
                        type="text"
                        value={serviceForm.title}
                        onChange={(e) => setServiceForm((prev) => ({ ...prev, title: e.target.value }))}
                        placeholder="e.g. AI Workflow Automation"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white font-bold focus:border-amber-400 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-slate-400 mb-1">Accent Color</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={serviceForm.color}
                          onChange={(e) => setServiceForm((prev) => ({ ...prev, color: e.target.value }))}
                          className="w-9 h-9 rounded-lg bg-transparent cursor-pointer border border-slate-700"
                        />
                        <input
                          type="text"
                          value={serviceForm.color}
                          onChange={(e) => setServiceForm((prev) => ({ ...prev, color: e.target.value }))}
                          className="flex-1 px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs font-mono text-slate-300"
                        />
                      </div>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-mono text-slate-400 mb-1">Service Description</label>
                      <textarea
                        rows={2}
                        value={serviceForm.description}
                        onChange={(e) => setServiceForm((prev) => ({ ...prev, description: e.target.value }))}
                        placeholder="Brief summary of what you build or deliver..."
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-300 resize-none focus:border-amber-400 outline-none"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-mono text-slate-400 mb-1">Key Features / Deliverables (Comma-separated)</label>
                      <input
                        type="text"
                        value={serviceForm.features}
                        onChange={(e) => setServiceForm((prev) => ({ ...prev, features: e.target.value }))}
                        placeholder="e.g. React.js Frontend, Spring Boot API, MongoDB, Role-Based Access"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-300 font-mono focus:border-amber-400 outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                    <button
                      onClick={() => setIsAddingService(false)}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleAddService}
                      className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold transition-all shadow-md cursor-pointer"
                    >
                      Save Service
                    </button>
                  </div>
                </div>
              )}

              {/* Empty state fallback */}
              {(!studioState.services || studioState.services.length === 0) && (
                <div className="p-8 rounded-3xl bg-slate-950 border border-dashed border-amber-500/40 text-center space-y-4">
                  <Briefcase size={36} className="text-amber-400 mx-auto" />
                  <div>
                    <h4 className="text-base font-bold text-white">No Services Currently Loaded</h4>
                    <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                      Click below to restore the 6 authentic default services (Full-Stack, Spring Boot, MERN, PHP/Laravel, AI Tools, Database Design).
                    </p>
                  </div>
                  <button
                    onClick={handleResetServices}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-bold text-xs sm:text-sm cursor-pointer shadow-md"
                  >
                    <RotateCcw size={16} />
                    <span>Restore 6 Default Services</span>
                  </button>
                </div>
              )}

              {/* Services Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(studioState.services || []).map((srv, idx) => (
                  <div
                    key={srv.id || idx}
                    className="p-4 sm:p-5 rounded-2xl bg-slate-950 border border-slate-800 hover:border-amber-500/30 space-y-3 transition-all"
                  >
                    <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3.5 h-3.5 rounded-full shrink-0"
                          style={{ backgroundColor: srv.color || '#f59e0b' }}
                        />
                        <span className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                          Service #{idx + 1}
                        </span>
                      </div>

                      <button
                        onClick={() => handleDeleteService(idx)}
                        className="p-1.5 rounded-lg hover:bg-red-950/40 text-slate-500 hover:text-red-400 transition-colors cursor-pointer"
                        title="Delete service"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Service Title</label>
                      <input
                        type="text"
                        value={srv.title}
                        onChange={(e) => {
                          const updated = [...studioState.services];
                          updated[idx].title = e.target.value;
                          setStudioState((prev) => ({ ...prev, services: updated }));
                        }}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm font-bold text-amber-400 focus:border-amber-400 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Description</label>
                      <textarea
                        rows={3}
                        value={srv.description}
                        onChange={(e) => {
                          const updated = [...studioState.services];
                          updated[idx].description = e.target.value;
                          setStudioState((prev) => ({ ...prev, services: updated }));
                        }}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-300 resize-none focus:border-amber-400 outline-none leading-relaxed"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Key Deliverables (Comma-separated)</label>
                      <input
                        type="text"
                        value={Array.isArray(srv.features) ? srv.features.join(', ') : srv.features}
                        onChange={(e) => {
                          const updated = [...studioState.services];
                          updated[idx].features = e.target.value;
                          setStudioState((prev) => ({ ...prev, services: updated }));
                        }}
                        placeholder="Features comma separated"
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-400 font-mono focus:border-amber-400 outline-none"
                      />
                    </div>

                    <div className="flex items-center justify-between pt-1 text-xs">
                      <span className="text-[10px] font-mono text-slate-500">Accent: {srv.color || '#f59e0b'}</span>
                      <input
                        type="color"
                        value={srv.color || '#f59e0b'}
                        onChange={(e) => {
                          const updated = [...studioState.services];
                          updated[idx].color = e.target.value;
                          setStudioState((prev) => ({ ...prev, services: updated }));
                        }}
                        className="w-6 h-6 rounded bg-transparent cursor-pointer border border-slate-700"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 8: AI CHATBOT ASSISTANT */}
          {activeTab === 'chatbot' && (
            <div className="space-y-6">
              <div className="border-b border-slate-800 pb-4">
                <h3 className="text-xl sm:text-2xl font-bold font-display text-white flex items-center gap-2.5">
                  <Bot className="text-amber-400" />
                  <span>AI Resume Chatbot Assistant Settings</span>
                </h3>
              </div>

              <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Bot Name</label>
                    <input
                      type="text"
                      value={studioState.chatbot?.botName || 'Chandrakant AI'}
                      onChange={(e) =>
                        setStudioState((prev) => ({
                          ...prev,
                          chatbot: { ...prev.chatbot, botName: e.target.value }
                        }))
                      }
                      className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Status Subtitle</label>
                    <input
                      type="text"
                      value={studioState.chatbot?.statusText || 'Instant AI Assistant'}
                      onChange={(e) =>
                        setStudioState((prev) => ({
                          ...prev,
                          chatbot: { ...prev.chatbot, statusText: e.target.value }
                        }))
                      }
                      className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Welcome Message</label>
                  <textarea
                    rows={3}
                    value={studioState.chatbot?.welcomeMessage || ''}
                    onChange={(e) =>
                      setStudioState((prev) => ({
                        ...prev,
                        chatbot: { ...prev.chatbot, welcomeMessage: e.target.value }
                      }))
                    }
                    className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white resize-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 9: CLOUD LIVE SYNC */}
          {activeTab === 'cloud' && (
            <div className="space-y-6">
              <div className="border-b border-slate-800 pb-4">
                <h3 className="text-xl sm:text-2xl font-bold font-display text-white flex items-center gap-2.5">
                  <Cloud className="text-amber-400" />
                  <span>Cloud Live Sync & Remote Deployment Bridge</span>
                </h3>
              </div>

              <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                <h4 className="font-bold text-white text-sm">🐙 GitHub Direct Auto-Deploy</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">GitHub Repo</label>
                    <input
                      type="text"
                      value={syncConfig.githubRepo}
                      onChange={(e) => {
                        const updated = { ...syncConfig, githubRepo: e.target.value, method: 'github' };
                        setSyncConfigState(updated);
                        saveSyncConfig(updated);
                      }}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-mono text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">GitHub Token (PAT)</label>
                    <input
                      type="password"
                      value={syncConfig.githubToken}
                      onChange={(e) => {
                        const updated = { ...syncConfig, githubToken: e.target.value, method: 'github' };
                        setSyncConfigState(updated);
                        saveSyncConfig(updated);
                      }}
                      placeholder="ghp_xxxxxxxxxxxx"
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-mono text-white"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => {
                      downloadLocalJson(studioState);
                      showToast('Downloaded portfolioConfig.json!');
                    }}
                    className="px-4 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs flex items-center gap-2 cursor-pointer"
                  >
                    <Download size={14} />
                    <span>Download portfolioConfig.json</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 10: MASTER PASSWORD */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              <div className="border-b border-slate-800 pb-4">
                <h3 className="text-xl sm:text-2xl font-bold font-display text-white flex items-center gap-2.5">
                  <Shield className="text-amber-400" />
                  <span>Security & Master Password</span>
                </h3>
              </div>

              <div className="max-w-xl p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                <h4 className="font-bold text-white text-sm">Change Confidential Master Password</h4>
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <input
                    type="password"
                    placeholder="Enter new master password"
                    id="new_master_pwd"
                    className="flex-1 px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs sm:text-sm text-white font-mono"
                  />
                  <button
                    onClick={async () => {
                      const input = document.getElementById('new_master_pwd').value;
                      if (!input || input.trim().length < 4) {
                        alert('Password must be at least 4 characters long.');
                        return;
                      }
                      await saveMasterPassword(input.trim());
                      showToast('New Master Password Encrypted & Saved!');
                      document.getElementById('new_master_pwd').value = '';
                    }}
                    className="px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 text-xs sm:text-sm font-bold cursor-pointer"
                  >
                    Update Password
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Floating Live Portfolio Quick Button */}
      <div className="fixed bottom-5 right-5 z-40 flex items-center gap-2">
        <button
          onClick={() => setShowLivePortfolioModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-500 text-slate-950 font-display font-extrabold text-xs sm:text-sm shadow-xl shadow-amber-500/30 hover:scale-105 active:scale-95 transition-all cursor-pointer border border-amber-300/40"
          title="Open In-App Portfolio Preview"
        >
          <Eye size={16} />
          <span>Live Portfolio</span>
        </button>

        <a
          href={portfolioUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-10 h-10 rounded-full bg-slate-900/90 hover:bg-slate-800 text-amber-400 border border-slate-700 flex items-center justify-center transition-all shadow-xl hover:scale-105 cursor-pointer"
          title="Open Portfolio in New Tab"
        >
          <ExternalLink size={16} />
        </a>
      </div>
    </div>
  );
}
