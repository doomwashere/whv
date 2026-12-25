import React, { useState } from 'react';
import {
  X,
  Lock,
  Save,
  Download,
  RotateCcw,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Database,
  Building,
  Phone,
  Sparkles,
  Upload,
  Image as ImageIcon,
} from 'lucide-react';
import { useSiteContent } from '../context/ContentContext';
import { ProjectItem, SiteContent } from '../types/content';
import { verifyAdminPin } from '../utils/security';
import { isSupabaseConfigured, exportContentAsJson } from '../services/contentService';

/**
 * Converts a user-selected image file into a crisp HD Data URL (max 1400px wide, 0.88 JPEG)
 * so admins can upload photos directly from their laptop or phone on the live website.
 */
function processUploadedImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const maxWidth = 1400;
        const maxHeight = 1050;
        let { width, height } = img;
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.88));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export const AdminModal: React.FC = () => {
  const {
    content,
    updateContent,
    resetToDefaults,
    isAdminOpen,
    setIsAdminOpen,
    isAdminAuthenticated,
    setIsAdminAuthenticated,
    contentSource,
  } = useSiteContent();

  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'projects' | 'contact' | 'hero' | 'sync'>('projects');
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Editable draft state
  const [draft, setDraft] = useState<SiteContent>(content);
  const [projectFilter, setProjectFilter] = useState<'all' | 'Ongoing' | 'Completed'>('all');
  const [showNewProjectForm, setShowNewProjectForm] = useState(false);
  const [newProject, setNewProject] = useState<Omit<ProjectItem, 'id'>>({
    name: '',
    status: 'Ongoing',
    category: 'Luxury Residential',
    corridor: 'North Bengaluru',
    tag: 'Active Mandate',
    metrics: '2 & 3 BHK Smart Residences',
    description: '',
    image: '',
  });

  // When modal opens, sync draft with current content
  React.useEffect(() => {
    if (isAdminOpen) {
      setDraft(content);
      setStatusMessage(null);
      setPinError(null);
    }
  }, [isAdminOpen, content]);

  if (!isAdminOpen) return null;

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPinError(null);
    const result = verifyAdminPin(pinInput);
    if (result.success) {
      setIsAdminAuthenticated(true);
      setPinInput('');
      setDraft(content);
    } else {
      setPinError(result.error || 'Incorrect PIN.');
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setStatusMessage(null);
    try {
      const res = await updateContent(draft);
      setStatusMessage({
        type: res.success ? 'success' : 'error',
        text: res.message,
      });
    } catch (err: unknown) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Save failed',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportJson = () => {
    exportContentAsJson(draft);
    setStatusMessage({
      type: 'success',
      text: 'Exported site-content.json! Upload this to your hosting/public folder.',
    });
  };

  const handleToggleProjectStatus = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === id ? { ...p, status: p.status === 'Ongoing' ? 'Completed' : 'Ongoing' } : p
      ),
    }));
  };

  const handleUpdateProjectField = (id: string, field: keyof ProjectItem, value: string) => {
    setDraft((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, [field]: value } : p)),
    }));
  };

  const handleDeleteProject = async (id: string) => {
    if (confirm('Are you sure you want to delete this project?')) {
      const updatedDraft: SiteContent = {
        ...draft,
        projects: draft.projects.filter((p) => p.id !== id),
      };
      setDraft(updatedDraft);
      await updateContent(updatedDraft);
      setStatusMessage({
        type: 'success',
        text: 'Project removed and live website updated.',
      });
    }
  };

  const handleExistingProjectPhotoUpload = async (projectId: string, file?: File) => {
    if (!file) return;
    try {
      const dataUrl = await processUploadedImageFile(file);
      const updatedDraft: SiteContent = {
        ...draft,
        projects: draft.projects.map((p) => (p.id === projectId ? { ...p, image: dataUrl } : p)),
      };
      setDraft(updatedDraft);
      await updateContent(updatedDraft);
      setStatusMessage({
        type: 'success',
        text: 'Project photo updated in HD and published live!',
      });
    } catch (err: unknown) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to process photo',
      });
    }
  };

  const handleNewProjectPhotoUpload = async (file?: File) => {
    if (!file) return;
    try {
      const dataUrl = await processUploadedImageFile(file);
      setNewProject((prev) => ({ ...prev, image: dataUrl }));
      setStatusMessage({
        type: 'success',
        text: 'New project photo loaded in HD clarity! Fill in details and click "Create & Publish Project".',
      });
    } catch (err: unknown) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to process photo',
      });
    }
  };

  const handleCreateNewProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProject.name.trim()) {
      setStatusMessage({ type: 'error', text: 'Please enter a Project Name.' });
      return;
    }

    const slugId =
      newProject.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') +
      '-' +
      Date.now().toString().slice(-4);

    const createdItem: ProjectItem = {
      id: slugId,
      name: newProject.name.trim(),
      status: newProject.status,
      category: newProject.category.trim() || 'Luxury Residential',
      corridor: newProject.corridor.trim() || 'Bengaluru',
      tag: newProject.tag.trim() || (newProject.status === 'Ongoing' ? 'Active Mandate' : 'Delivered'),
      metrics: newProject.metrics.trim() || 'Premium Residences',
      description:
        newProject.description.trim() ||
        'Curated real estate development marketed by White Horse Ventures.',
      image:
        newProject.image.trim() ||
        'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=85',
    };

    const updatedDraft: SiteContent = {
      ...draft,
      projects: [createdItem, ...draft.projects],
    };

    setDraft(updatedDraft);
    setProjectFilter(createdItem.status);
    setShowNewProjectForm(false);
    setNewProject({
      name: '',
      status: 'Ongoing',
      category: 'Luxury Residential',
      corridor: 'North Bengaluru',
      tag: 'Active Mandate',
      metrics: '2 & 3 BHK Smart Residences',
      description: '',
      image: '',
    });

    const res = await updateContent(updatedDraft);
    setStatusMessage({
      type: res.success ? 'success' : 'error',
      text: `Added "${createdItem.name}" (${createdItem.status}) and published live!`,
    });
  };

  const filteredProjects = draft.projects.filter((p) =>
    projectFilter === 'all' ? true : p.status === projectFilter
  );

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl bg-white shadow-2xl border border-[#d4af37]/40 overflow-hidden text-[#231f18]">
        {/* Header */}
        <div className="px-5 sm:px-7 py-4 border-b border-[#d4af37]/20 flex items-center justify-between bg-gradient-to-r from-[#fbf8f1] to-white">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#d4af37] to-[#b8860b] flex items-center justify-center text-white shadow-sm">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-heading font-bold text-[18px] sm:text-[20px] text-[#231f18] leading-tight">
                White Horse Ventures — Live Content Manager
              </h2>
              <span className="text-[11.5px] font-mono-label text-[#9a7211]">
                Active Source: <strong className="uppercase">{contentSource}</strong>
                {isSupabaseConfigured() && ' • Supabase Cloud Connected'}
              </span>
            </div>
          </div>
          <button
            onClick={() => setIsAdminOpen(false)}
            aria-label="Close"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#6e6452] hover:text-[#231f18] hover:bg-black/5 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Auth Gate */}
        {!isAdminAuthenticated ? (
          <div className="p-6 sm:p-12 flex flex-col items-center justify-center text-center max-w-md mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-[#fbf6e8] border border-[#d4af37]/40 flex items-center justify-center text-[#9a7211] mb-4">
              <Lock className="w-7 h-7" />
            </div>
            <h3 className="font-heading font-bold text-[22px] text-[#231f18] mb-1">
              Admin Access Required
            </h3>
            <p className="text-[13.5px] text-[#6e6452] mb-6">
              Enter your secure management PIN to update projects, contact details, and site content while the website is live.
            </p>

            <form onSubmit={handlePinSubmit} className="w-full space-y-3">
              <input
                type="password"
                autoFocus
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Enter Admin PIN"
                className="w-full px-4 py-3 rounded-2xl border border-[#d4af37]/40 text-center font-mono text-[18px] tracking-widest focus:outline-none focus:border-[#c59b27] bg-[#fbf8f1]"
              />

              {pinError && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[12px] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{pinError}</span>
                </div>
              )}

              <button
                type="submit"
                className="ink-pill-btn w-full py-3 text-[14px] font-semibold cursor-pointer"
              >
                Unlock Dashboard
              </button>
            </form>
          </div>
        ) : (
          /* Authenticated Dashboard */
          <>
            {/* Navigation Tabs */}
            <div className="px-5 sm:px-7 pt-3 border-b border-[#d4af37]/20 flex items-center gap-2 overflow-x-auto no-scrollbar bg-[#fcfbfa]">
              {[
                { id: 'projects', label: `Projects (${draft.projects.length})`, icon: Building },
                { id: 'contact', label: 'Contact & HQ', icon: Phone },
                { id: 'hero', label: 'Hero & Taglines', icon: Sparkles },
                { id: 'sync', label: 'Cloud Database & Deployment', icon: Database },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as typeof activeTab)}
                    className={`px-3.5 py-2.5 rounded-t-xl font-heading font-semibold text-[13px] flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap border-b-2 ${
                      active
                        ? 'border-[#c59b27] text-[#9a7211] bg-white'
                        : 'border-transparent text-[#6e6452] hover:text-[#231f18]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Notification Bar */}
            {statusMessage && (
              <div
                className={`px-6 py-2.5 text-[12.5px] font-medium flex items-center gap-2 ${
                  statusMessage.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border-b border-emerald-200'
                    : 'bg-red-50 text-red-800 border-b border-red-200'
                }`}
              >
                {statusMessage.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                )}
                <span>{statusMessage.text}</span>
              </div>
            )}

            {/* Tab Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6">
              {/* TAB 1: PROJECTS */}
              {activeTab === 'projects' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      {(['all', 'Ongoing', 'Completed'] as const).map((filter) => (
                        <button
                          key={filter}
                          onClick={() => setProjectFilter(filter)}
                          className={`px-3 py-1.5 rounded-full text-[12px] font-semibold transition-all cursor-pointer ${
                            projectFilter === filter
                              ? 'bg-gradient-to-r from-[#d4af37] to-[#b8860b] text-white'
                              : 'bg-gray-100 text-[#6e6452] hover:bg-gray-200'
                          }`}
                        >
                          {filter === 'all'
                            ? `All (${draft.projects.length})`
                            : `${filter} (${draft.projects.filter((p) => p.status === filter).length})`}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowNewProjectForm((prev) => !prev)}
                      className="px-4 py-2 rounded-full bg-[#231f18] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5 hover:bg-[#3d362a] transition-colors cursor-pointer shadow-xs"
                    >
                      <Plus className="w-4 h-4 text-[#d4af37]" />
                      <span>{showNewProjectForm ? 'Close New Project Form' : 'Add Complete New Project'}</span>
                    </button>
                  </div>

                  {/* COMPLETE NEW PROJECT CREATOR FORM */}
                  {showNewProjectForm && (
                    <form
                      onSubmit={handleCreateNewProjectSubmit}
                      className="p-5 rounded-2xl bg-gradient-to-br from-[#fbf8f1] to-white border-2 border-[#d4af37]/60 shadow-md space-y-4"
                    >
                      <div className="flex items-center justify-between border-b border-[#d4af37]/25 pb-3">
                        <div>
                          <h4 className="font-heading font-bold text-[16px] text-[#231f18]">
                            Create Complete New Project
                          </h4>
                          <p className="text-[12px] text-[#6e6452]">
                            Upload a project photo from your device or paste an image URL, fill in the details, and publish live.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowNewProjectForm(false)}
                          className="text-[12px] text-[#6e6452] hover:text-[#231f18] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[11.5px] font-semibold text-[#231f18] mb-1">
                            Project Name *
                          </label>
                          <input
                            type="text"
                            required
                            value={newProject.name}
                            onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                            placeholder="e.g. White Horse Serenity"
                            className="w-full px-3 py-2 rounded-xl bg-white border border-gray-300 text-[13px] focus:outline-none focus:border-[#c59b27]"
                          />
                        </div>

                        <div>
                          <label className="block text-[11.5px] font-semibold text-[#231f18] mb-1">
                            Project Status *
                          </label>
                          <select
                            value={newProject.status}
                            onChange={(e) =>
                              setNewProject({
                                ...newProject,
                                status: e.target.value as 'Ongoing' | 'Completed',
                                tag: e.target.value === 'Ongoing' ? 'Active Mandate' : 'Delivered',
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl bg-white border border-gray-300 text-[13px] focus:outline-none focus:border-[#c59b27]"
                          >
                            <option value="Ongoing">Ongoing Project</option>
                            <option value="Completed">Completed / Delivered Project</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11.5px] font-semibold text-[#231f18] mb-1">
                            Location / Corridor *
                          </label>
                          <input
                            type="text"
                            value={newProject.corridor}
                            onChange={(e) => setNewProject({ ...newProject, corridor: e.target.value })}
                            placeholder="e.g. North Bengaluru / Whitefield"
                            className="w-full px-3 py-2 rounded-xl bg-white border border-gray-300 text-[13px] focus:outline-none focus:border-[#c59b27]"
                          />
                        </div>

                        <div>
                          <label className="block text-[11.5px] font-semibold text-[#231f18] mb-1">
                            Category
                          </label>
                          <input
                            type="text"
                            value={newProject.category}
                            onChange={(e) => setNewProject({ ...newProject, category: e.target.value })}
                            placeholder="e.g. Luxury High-Rise / Signature Villas"
                            className="w-full px-3 py-2 rounded-xl bg-white border border-gray-300 text-[13px] focus:outline-none focus:border-[#c59b27]"
                          />
                        </div>

                        <div>
                          <label className="block text-[11.5px] font-semibold text-[#231f18] mb-1">
                            Configuration / Metrics
                          </label>
                          <input
                            type="text"
                            value={newProject.metrics}
                            onChange={(e) => setNewProject({ ...newProject, metrics: e.target.value })}
                            placeholder="e.g. 2 & 3 BHK Smart Residences"
                            className="w-full px-3 py-2 rounded-xl bg-white border border-gray-300 text-[13px] focus:outline-none focus:border-[#c59b27]"
                          />
                        </div>

                        <div>
                          <label className="block text-[11.5px] font-semibold text-[#231f18] mb-1">
                            Badge / Tag
                          </label>
                          <input
                            type="text"
                            value={newProject.tag}
                            onChange={(e) => setNewProject({ ...newProject, tag: e.target.value })}
                            placeholder="e.g. Active Mandate / 100% Sold Out"
                            className="w-full px-3 py-2 rounded-xl bg-white border border-gray-300 text-[13px] focus:outline-none focus:border-[#c59b27]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11.5px] font-semibold text-[#231f18] mb-1">
                          Project Description
                        </label>
                        <textarea
                          rows={2}
                          value={newProject.description}
                          onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                          placeholder="Describe key highlights, architecture, connectivity, and lifestyle amenities..."
                          className="w-full px-3 py-2 rounded-xl bg-white border border-gray-300 text-[13px] focus:outline-none focus:border-[#c59b27]"
                        />
                      </div>

                      {/* Photo Upload + URL Input */}
                      <div className="p-3.5 rounded-xl bg-white border border-[#d4af37]/35 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        {newProject.image ? (
                          <img
                            src={newProject.image}
                            alt="New Project Preview"
                            className="w-24 h-20 rounded-xl object-cover border border-[#d4af37]/50 shrink-0"
                          />
                        ) : (
                          <div className="w-24 h-20 rounded-xl bg-[#fbf6e8] border border-dashed border-[#d4af37]/60 flex flex-col items-center justify-center text-[#9a7211] shrink-0">
                            <ImageIcon className="w-5 h-5 mb-0.5" />
                            <span className="text-[9.5px] font-semibold">No Photo</span>
                          </div>
                        )}

                        <div className="flex-1 w-full space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <label className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b8860b] text-white text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-xs hover:opacity-95">
                              <Upload className="w-3.5 h-3.5" />
                              <span>Upload Photo from Device / Phone</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleNewProjectPhotoUpload(e.target.files?.[0])}
                                className="hidden"
                              />
                            </label>
                            <span className="text-[11px] text-[#6e6452]">
                              or paste an image URL below:
                            </span>
                          </div>
                          <input
                            type="text"
                            value={newProject.image}
                            onChange={(e) => setNewProject({ ...newProject, image: e.target.value })}
                            placeholder="https://... or /projects/your-photo.jpg"
                            className="w-full px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-200 text-[11.5px] font-mono text-[#5c5240] focus:outline-none focus:border-[#c59b27]"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 pt-1">
                        <button
                          type="submit"
                          className="ink-pill-btn px-5 py-2.5 text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Create &amp; Publish Project Live</span>
                        </button>
                      </div>
                    </form>
                  )}

                  {/* EXISTING PROJECTS LIST WITH PHOTO UPLOADER & FULL EDITOR */}
                  <div className="space-y-3">
                    {filteredProjects.map((p) => (
                      <div
                        key={p.id}
                        className="p-4 rounded-2xl border border-[#d4af37]/30 bg-[#fdfcfa] hover:border-[#d4af37]/60 transition-colors space-y-3"
                      >
                        <div className="flex flex-col md:flex-row gap-4 items-start justify-between">
                          {/* Thumbnail with Direct "Change Photo" Upload Button */}
                          <div className="flex items-start gap-3.5 flex-1 min-w-0 w-full">
                            <div className="flex flex-col items-center gap-1.5 shrink-0">
                              <img
                                src={p.image}
                                alt={p.name}
                                className="w-24 h-20 rounded-xl object-cover border border-[#d4af37]/40 shadow-2xs"
                              />
                              <label className="px-2.5 py-1 rounded-lg bg-[#fbf6e8] hover:bg-[#f3e7c6] border border-[#d4af37]/45 text-[10.5px] font-semibold text-[#9a7211] inline-flex items-center gap-1 cursor-pointer transition-colors">
                                <Upload className="w-3 h-3" />
                                <span>Change Pic</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) =>
                                    handleExistingProjectPhotoUpload(p.id, e.target.files?.[0])
                                  }
                                  className="hidden"
                                />
                              </label>
                            </div>

                            <div className="flex-1 min-w-0 space-y-2 w-full">
                              <div className="flex items-center justify-between gap-2 flex-wrap">
                                <div className="flex items-center gap-2 flex-wrap flex-1">
                                  <input
                                    type="text"
                                    value={p.name}
                                    onChange={(e) =>
                                      handleUpdateProjectField(p.id, 'name', e.target.value)
                                    }
                                    placeholder="Project Name"
                                    className="font-heading font-bold text-[15.5px] text-[#231f18] border-b border-gray-200 hover:border-gray-400 focus:border-[#c59b27] focus:outline-none bg-transparent px-1 py-0.5"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleToggleProjectStatus(p.id)}
                                    title="Click to switch between Ongoing and Completed"
                                    className={`px-2.5 py-0.5 rounded-full font-mono-label text-[10px] font-semibold cursor-pointer ${
                                      p.status === 'Ongoing'
                                        ? 'bg-amber-100 text-amber-800 border border-amber-300'
                                        : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                    }`}
                                  >
                                    {p.status} ⇄
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleDeleteProject(p.id)}
                                  aria-label="Delete project"
                                  title="Delete project"
                                  className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>

                              {/* Editable Fields Grid: Corridor, Category, Metrics, Tag */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-[12px]">
                                <input
                                  type="text"
                                  value={p.corridor}
                                  onChange={(e) =>
                                    handleUpdateProjectField(p.id, 'corridor', e.target.value)
                                  }
                                  placeholder="Location / Corridor"
                                  className="px-2.5 py-1.5 rounded-lg bg-white border border-gray-200 text-[#231f18] focus:outline-none focus:border-[#c59b27]"
                                />
                                <input
                                  type="text"
                                  value={p.category}
                                  onChange={(e) =>
                                    handleUpdateProjectField(p.id, 'category', e.target.value)
                                  }
                                  placeholder="Category (e.g. Luxury High-Rise)"
                                  className="px-2.5 py-1.5 rounded-lg bg-white border border-gray-200 text-[#231f18] focus:outline-none focus:border-[#c59b27]"
                                />
                                <input
                                  type="text"
                                  value={p.metrics}
                                  onChange={(e) =>
                                    handleUpdateProjectField(p.id, 'metrics', e.target.value)
                                  }
                                  placeholder="Metrics (e.g. 2 & 3 BHK)"
                                  className="px-2.5 py-1.5 rounded-lg bg-white border border-gray-200 text-[#231f18] focus:outline-none focus:border-[#c59b27]"
                                />
                                <input
                                  type="text"
                                  value={p.tag}
                                  onChange={(e) =>
                                    handleUpdateProjectField(p.id, 'tag', e.target.value)
                                  }
                                  placeholder="Badge (e.g. Active Mandate)"
                                  className="px-2.5 py-1.5 rounded-lg bg-white border border-gray-200 text-[#231f18] focus:outline-none focus:border-[#c59b27]"
                                />
                              </div>

                              {/* Editable Description & Image URL */}
                              <div className="grid grid-cols-1 lg:grid-cols-12 gap-2 text-[12px]">
                                <input
                                  type="text"
                                  value={p.description}
                                  onChange={(e) =>
                                    handleUpdateProjectField(p.id, 'description', e.target.value)
                                  }
                                  placeholder="Project description..."
                                  className="lg:col-span-7 px-2.5 py-1.5 rounded-lg bg-white border border-gray-200 text-[#5c5240] focus:outline-none focus:border-[#c59b27]"
                                />
                                <input
                                  type="text"
                                  value={p.image}
                                  onChange={(e) =>
                                    handleUpdateProjectField(p.id, 'image', e.target.value)
                                  }
                                  placeholder="Image URL or uploaded Data URL"
                                  className="lg:col-span-5 px-2.5 py-1.5 rounded-lg bg-white border border-gray-200 text-[11px] font-mono text-[#5c5240] focus:outline-none focus:border-[#c59b27]"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 2: CONTACT & HQ */}
              {activeTab === 'contact' && (
                <div className="space-y-4">
                  <h3 className="font-heading font-semibold text-[16px] text-[#231f18]">
                    Official Contact &amp; HQ Information
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12px] font-medium text-[#6e6452] mb-1">
                        Advisory Phone (Displays in Header &amp; Concierge)
                      </label>
                      <input
                        type="text"
                        value={draft.contact.advisoryPhone}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            contact: {
                              ...draft.contact,
                              advisoryPhone: e.target.value,
                              advisoryPhoneRaw: e.target.value.replace(/\D/g, ''),
                            },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-gray-300 text-[13.5px] focus:outline-none focus:border-[#c59b27]"
                      />
                    </div>

                    <div>
                      <label className="block text-[12px] font-medium text-[#6e6452] mb-1">
                        Direct Phone (Deepak)
                      </label>
                      <input
                        type="text"
                        value={draft.contact.directPhone}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            contact: {
                              ...draft.contact,
                              directPhone: e.target.value,
                              directPhoneRaw: e.target.value.replace(/\D/g, ''),
                            },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-gray-300 text-[13.5px] focus:outline-none focus:border-[#c59b27]"
                      />
                    </div>

                    <div>
                      <label className="block text-[12px] font-medium text-[#6e6452] mb-1">
                        Primary Email
                      </label>
                      <input
                        type="email"
                        value={draft.contact.email}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            contact: { ...draft.contact, email: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-gray-300 text-[13.5px] focus:outline-none focus:border-[#c59b27]"
                      />
                    </div>

                    <div>
                      <label className="block text-[12px] font-medium text-[#6e6452] mb-1">
                        CC Email
                      </label>
                      <input
                        type="email"
                        value={draft.contact.ccEmail}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            contact: { ...draft.contact, ccEmail: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-gray-300 text-[13.5px] focus:outline-none focus:border-[#c59b27]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[12px] font-medium text-[#6e6452] mb-1">
                        HQ Office Address
                      </label>
                      <input
                        type="text"
                        value={draft.contact.addressFull}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            contact: { ...draft.contact, addressFull: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-gray-300 text-[13.5px] focus:outline-none focus:border-[#c59b27]"
                      />
                    </div>

                    <div>
                      <label className="block text-[12px] font-medium text-[#6e6452] mb-1">
                        Instagram Profile URL
                      </label>
                      <input
                        type="text"
                        value={draft.contact.instagramUrl}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            contact: { ...draft.contact, instagramUrl: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-gray-300 text-[13.5px] focus:outline-none focus:border-[#c59b27]"
                      />
                    </div>

                    <div>
                      <label className="block text-[12px] font-medium text-[#6e6452] mb-1">
                        Facebook Page URL
                      </label>
                      <input
                        type="text"
                        value={draft.contact.facebookUrl}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            contact: { ...draft.contact, facebookUrl: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-gray-300 text-[13.5px] focus:outline-none focus:border-[#c59b27]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: HERO & TAGLINES */}
              {activeTab === 'hero' && (
                <div className="space-y-4">
                  <h3 className="font-heading font-semibold text-[16px] text-[#231f18]">
                    Homepage Hero &amp; Stat Metrics
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[12px] font-medium text-[#6e6452] mb-1">
                        Eyebrow Badge
                      </label>
                      <input
                        type="text"
                        value={draft.hero.badge}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            hero: { ...draft.hero, badge: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-gray-300 text-[13.5px] focus:outline-none focus:border-[#c59b27]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[12px] font-medium text-[#6e6452] mb-1">
                          Headline Main
                        </label>
                        <input
                          type="text"
                          value={draft.hero.headlineMain}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              hero: { ...draft.hero, headlineMain: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-gray-300 text-[13.5px] focus:outline-none focus:border-[#c59b27]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] font-medium text-[#6e6452] mb-1">
                          Headline Accent (Gold Italic)
                        </label>
                        <input
                          type="text"
                          value={draft.hero.headlineAccent}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              hero: { ...draft.hero, headlineAccent: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-gray-300 text-[13.5px] focus:outline-none focus:border-[#c59b27]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] font-medium text-[#6e6452] mb-1">
                          Headline End
                        </label>
                        <input
                          type="text"
                          value={draft.hero.headlineEnd}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              hero: { ...draft.hero, headlineEnd: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-gray-300 text-[13.5px] focus:outline-none focus:border-[#c59b27]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[12px] font-medium text-[#6e6452] mb-1">
                        Subtitle Description
                      </label>
                      <textarea
                        rows={2}
                        value={draft.hero.subtitle}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            hero: { ...draft.hero, subtitle: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-gray-300 text-[13.5px] focus:outline-none focus:border-[#c59b27]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                      <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                        <label className="block text-[11px] font-mono text-[#9a7211] mb-1">Stat 1</label>
                        <input
                          type="text"
                          value={draft.hero.stat1Value}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              hero: { ...draft.hero, stat1Value: e.target.value },
                            })
                          }
                          placeholder="Value (e.g. 15+ Yrs)"
                          className="w-full px-2 py-1 mb-1 rounded border border-gray-300 text-[13px] font-bold"
                        />
                        <input
                          type="text"
                          value={draft.hero.stat1Label}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              hero: { ...draft.hero, stat1Label: e.target.value },
                            })
                          }
                          placeholder="Label (e.g. Industry Pedigree)"
                          className="w-full px-2 py-1 rounded border border-gray-300 text-[11.5px]"
                        />
                      </div>

                      <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                        <label className="block text-[11px] font-mono text-[#9a7211] mb-1">Stat 2</label>
                        <input
                          type="text"
                          value={draft.hero.stat2Value}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              hero: { ...draft.hero, stat2Value: e.target.value },
                            })
                          }
                          placeholder="Value (e.g. 18 Mandates)"
                          className="w-full px-2 py-1 mb-1 rounded border border-gray-300 text-[13px] font-bold"
                        />
                        <input
                          type="text"
                          value={draft.hero.stat2Label}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              hero: { ...draft.hero, stat2Label: e.target.value },
                            })
                          }
                          placeholder="Label (e.g. 9 Ongoing • 9 Past)"
                          className="w-full px-2 py-1 rounded border border-gray-300 text-[11.5px]"
                        />
                      </div>

                      <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                        <label className="block text-[11px] font-mono text-[#9a7211] mb-1">Stat 3</label>
                        <input
                          type="text"
                          value={draft.hero.stat3Value}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              hero: { ...draft.hero, stat3Value: e.target.value },
                            })
                          }
                          placeholder="Value (e.g. 100% Clear)"
                          className="w-full px-2 py-1 mb-1 rounded border border-gray-300 text-[13px] font-bold"
                        />
                        <input
                          type="text"
                          value={draft.hero.stat3Label}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              hero: { ...draft.hero, stat3Label: e.target.value },
                            })
                          }
                          placeholder="Label (e.g. RERA Verified)"
                          className="w-full px-2 py-1 rounded border border-gray-300 text-[11.5px]"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: SYNC & DEPLOYMENT */}
              {activeTab === 'sync' && (
                <div className="space-y-5">
                  <div className="p-4 rounded-2xl bg-[#fbf6e8] border border-[#d4af37]/40">
                    <h4 className="font-heading font-semibold text-[15px] text-[#231f18] mb-1 flex items-center gap-2">
                      <Database className="w-4 h-4 text-[#9a7211]" />
                      <span>Live Cloud Database (Supabase)</span>
                    </h4>
                    <p className="text-[12.5px] text-[#6e6452] mb-3">
                      Connecting Supabase (100% free) lets you edit projects, prices, and status from any phone or laptop worldwide, updating your live website immediately with zero downtime.
                    </p>

                    <div className="flex items-center gap-2 text-[12px]">
                      <span className="font-medium text-[#231f18]">Status:</span>
                      {isSupabaseConfigured() ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold inline-flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          Connected &amp; Live
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold inline-flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                          Not Configured (Running in Server-JSON &amp; Local Mode)
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-3">
                    <h4 className="font-heading font-semibold text-[14px] text-[#231f18]">
                      Export &amp; Reset Tools
                    </h4>
                    <p className="text-[12px] text-[#6e6452]">
                      If you deploy to Vercel, Netlify, or a static server without a database, you can export the updated JSON file and drop it into <code className="font-mono">public/data/site-content.json</code> to update the live site.
                    </p>

                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <button
                        onClick={handleExportJson}
                        className="px-4 py-2 rounded-xl bg-white border border-gray-300 text-[12.5px] font-semibold text-[#231f18] inline-flex items-center gap-1.5 hover:bg-gray-100 cursor-pointer shadow-xs"
                      >
                        <Download className="w-4 h-4 text-[#c59b27]" />
                        <span>Export site-content.json</span>
                      </button>

                      <button
                        onClick={() => {
                          if (confirm('Reset all content back to original factory defaults?')) {
                            resetToDefaults();
                            setDraft(content);
                            setStatusMessage({ type: 'success', text: 'Reset to original defaults.' });
                          }
                        }}
                        className="px-4 py-2 rounded-xl bg-white border border-red-200 text-[12.5px] font-semibold text-red-600 inline-flex items-center gap-1.5 hover:bg-red-50 cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Reset to Defaults</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-5 sm:px-7 py-3.5 border-t border-[#d4af37]/20 flex items-center justify-between bg-[#fbf8f1]">
              <button
                onClick={() => {
                  setIsAdminAuthenticated(false);
                  sessionStorage.removeItem('whv_admin_auth');
                }}
                className="text-[12px] font-medium text-[#8a7d65] hover:text-red-600 cursor-pointer"
              >
                Lock / Sign Out
              </button>

              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => setIsAdminOpen(false)}
                  className="px-4 py-2 rounded-full border border-gray-300 text-[13px] font-medium text-[#5c5240] hover:bg-white cursor-pointer"
                >
                  Close
                </button>
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="ink-pill-btn px-5 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? 'Saving...' : 'Save & Publish Live'}</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
