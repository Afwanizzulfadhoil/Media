'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Image as ImageIcon, Video, Trash2, Loader2, Play, Plus, X, LogOut, LayoutDashboard, CheckSquare, Square, Check } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface MediaItem {
  _id: string;
  filename: string;
  contentType: string;
  size: number;
  uploadDate: string;
  gridFsId: string;
  type: 'image' | 'video';
}

export default function AdminPage() {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const router = useRouter();

  const fetchMedia = useCallback(async () => {
    try {
      const res = await fetch('/api/media');
      const data = await res.json();
      if (Array.isArray(data)) {
        setMedia(data);
      }
    } catch (error) {
      console.error('Failed to fetch media:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMedia();
  }, [fetchMedia]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    setUploading(true);
    for (const file of acceptedFiles) {
      const formData = new FormData();
      formData.append('file', file);

      try {
        const res = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        if (res.ok) {
          await fetchMedia();
        }
      } catch (error) {
        console.error('Upload failed:', error);
      }
    }
    setUploading(false);
  }, [fetchMedia]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': [],
      'video/*': [],
    },
  });

  const toggleSelect = (gridFsId: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(gridFsId)) {
      newSelected.delete(gridFsId);
    } else {
      newSelected.add(gridFsId);
    }
    setSelectedIds(newSelected);
    if (newSelected.size === 0) setIsSelectionMode(false);
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    if (!confirm(`Are you sure you want to delete ${selectedIds.size} items?`)) return;

    setLoading(true);
    try {
      const res = await fetch('/api/media/bulk-delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: Array.from(selectedIds) }),
      });

      if (res.ok) {
        await fetchMedia();
        setSelectedIds(new Set());
        setIsSelectionMode(false);
      } else {
        const data = await res.json();
        alert(data.message || 'Bulk delete failed');
      }
    } catch (error) {
      console.error('Bulk delete error:', error);
      alert('An error occurred during bulk delete');
    } finally {
      setLoading(false);
    }
  };

  const deleteMedia = async (e: React.MouseEvent, gridFsId: string) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this item?')) return;

    try {
      const res = await fetch(`/api/media/${gridFsId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        await fetchMedia();
        if (selectedMedia?.gridFsId === gridFsId) {
          setSelectedMedia(null);
        }
      }
    } catch (error) {
      console.error('Delete failed:', error);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white font-sans selection:bg-emerald-500/30">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-white/5 bg-[#0a0a0a]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
              <LayoutDashboard className="text-black w-5 h-5" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight">Admin Dashboard</h1>
          </div>
          <div className="flex items-center gap-6">
            {selectedIds.size > 0 && (
              <button
                onClick={handleBulkDelete}
                className="flex items-center gap-2 text-sm text-red-400 hover:text-red-300 transition-colors bg-red-500/10 px-4 py-2 rounded-full border border-red-500/20"
              >
                <Trash2 className="w-4 h-4" />
                Delete {selectedIds.size}
              </button>
            )}
            <span className="text-xs text-zinc-500 font-mono uppercase tracking-widest hidden sm:inline">
              {media.length} Items stored
            </span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Upload Section */}
        <section className="mb-16">
          <div
            {...getRootProps()}
            className={cn(
              "relative group cursor-pointer overflow-hidden rounded-3xl border-2 border-dashed transition-all duration-500",
              isDragActive 
                ? "border-emerald-500 bg-emerald-500/5" 
                : "border-white/10 hover:border-white/20 hover:bg-white/[0.02]"
            )}
          >
            <input {...getInputProps()} />
            <div className="py-20 flex flex-col items-center justify-center text-center px-6">
              <div className={cn(
                "w-16 h-16 rounded-2xl flex items-center justify-center mb-6 transition-all duration-500",
                isDragActive ? "bg-emerald-500 text-black scale-110" : "bg-zinc-900 text-zinc-400 group-hover:scale-105"
              )}>
                {uploading ? (
                  <Loader2 className="w-8 h-8 animate-spin" />
                ) : (
                  <Upload className="w-8 h-8" />
                )}
              </div>
              <h2 className="text-2xl font-medium mb-2">
                {isDragActive ? "Drop to upload" : "Upload new media"}
              </h2>
              <p className="text-zinc-500 max-w-sm mx-auto">
                Drag and drop your files here, or click to select from your device.
              </p>
            </div>
          </div>
        </section>

        {/* Media Grid */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-medium text-zinc-400 italic font-serif">Manage Collection</h3>
            <div className="flex items-center gap-4">
              {media.length > 0 && (
                <button
                  onClick={() => {
                    if (isSelectionMode) {
                      setSelectedIds(new Set());
                    }
                    setIsSelectionMode(!isSelectionMode);
                  }}
                  className={cn(
                    "flex items-center gap-2 text-sm px-4 py-2 rounded-full border transition-all",
                    isSelectionMode 
                      ? "bg-emerald-500 text-black border-emerald-500" 
                      : "bg-white/5 text-zinc-400 border-white/10 hover:border-white/20"
                  )}
                >
                  {isSelectionMode ? <Check className="w-4 h-4" /> : <CheckSquare className="w-4 h-4" />}
                  {isSelectionMode ? "Done Selecting" : "Select Multiple"}
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="aspect-square rounded-2xl bg-zinc-900 animate-pulse" />
              ))}
            </div>
          ) : media.length === 0 ? (
            <div className="text-center py-20 border border-white/5 rounded-3xl bg-zinc-900/30">
              <p className="text-zinc-500">No media found. Start by uploading something.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              <AnimatePresence mode="popLayout">
                {media.map((item) => (
                  <motion.div
                    key={item._id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    whileHover={{ y: -4 }}
                    className={cn(
                      "group relative aspect-square rounded-2xl overflow-hidden bg-zinc-900 border transition-all duration-300 cursor-pointer",
                      selectedIds.has(item.gridFsId) ? "border-emerald-500 ring-2 ring-emerald-500/50" : "border-white/5"
                    )}
                    onClick={() => {
                      if (isSelectionMode) {
                        toggleSelect(item.gridFsId);
                      } else {
                        setSelectedMedia(item);
                      }
                    }}
                  >
                    {/* Selection Indicator */}
                    {isSelectionMode && (
                      <div className="absolute top-3 left-3 z-10">
                        <div className={cn(
                          "w-6 h-6 rounded-lg border flex items-center justify-center transition-all",
                          selectedIds.has(item.gridFsId) 
                            ? "bg-emerald-500 border-emerald-500 text-black" 
                            : "bg-black/40 border-white/20 text-transparent"
                        )}>
                          <Check className="w-4 h-4" />
                        </div>
                      </div>
                    )}
                    {item.type === 'image' ? (
                      <img
                        src={`/api/media/${item.gridFsId}`}
                        alt={item.filename}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full relative bg-zinc-800">
                        <video
                          src={`/api/media/${item.gridFsId}#t=0.1`}
                          className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity duration-500"
                          muted
                          playsInline
                          preload="metadata"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-transparent transition-colors">
                          <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 group-hover:scale-110 transition-transform">
                            <Play className="w-6 h-6 text-white fill-white" />
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {/* Overlay Info */}
                    <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <p className="text-xs font-medium truncate">{item.filename}</p>
                      <p className="text-[10px] text-zinc-400 uppercase tracking-wider mt-1">
                        {formatSize(item.size)} • {item.type}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="absolute top-3 right-3 flex gap-2">
                      <button
                        onClick={(e) => deleteMedia(e, item.gridFsId)}
                        className="p-1.5 rounded-lg bg-black/40 backdrop-blur-md border border-white/10 text-zinc-400 hover:text-red-400 hover:bg-red-500/20 transition-all opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <div className="p-1.5 rounded-lg bg-black/40 backdrop-blur-md border border-white/10">
                        {item.type === 'image' ? (
                          <ImageIcon className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Video className="w-3.5 h-3.5 text-blue-400" />
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </section>
      </div>

      {/* Media Modal */}
      <AnimatePresence>
        {selectedMedia && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/95 backdrop-blur-xl"
            onClick={() => setSelectedMedia(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative max-w-5xl w-full max-h-[85vh] flex flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedMedia(null)}
                className="absolute -top-12 right-0 p-2 text-zinc-400 hover:text-white transition-colors"
              >
                <X className="w-8 h-8" />
              </button>

              <div className="w-full h-full rounded-3xl overflow-hidden bg-black border border-white/10 shadow-2xl flex items-center justify-center">
                {selectedMedia.type === 'image' ? (
                  <img
                    src={`/api/media/${selectedMedia.gridFsId}`}
                    alt={selectedMedia.filename}
                    className="max-w-full max-h-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <video
                    src={`/api/media/${selectedMedia.gridFsId}`}
                    controls
                    autoPlay
                    className="max-w-full max-h-full aspect-video"
                  />
                )}
              </div>

              <div className="mt-6 text-center">
                <h4 className="text-xl font-medium mb-1">{selectedMedia.filename}</h4>
                <p className="text-zinc-500 text-sm">
                  Uploaded on {new Date(selectedMedia.uploadDate).toLocaleDateString()} • {formatSize(selectedMedia.size)}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
