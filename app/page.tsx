'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Image as ImageIcon, Video, Play, X, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

interface MediaItem {
  _id: string;
  filename: string;
  contentType: string;
  size: number;
  uploadDate: string;
  gridFsId: string;
  type: 'image' | 'video';
}

export default function Home() {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);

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
              <ImageIcon className="text-black w-5 h-5" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight">MediaVault</h1>
          </div>
          <Link 
            href="/admin" 
            className="flex items-center gap-2 text-sm text-zinc-400 hover:text-emerald-400 transition-colors bg-white/5 px-4 py-2 rounded-full border border-white/10"
          >
            <ShieldCheck className="w-4 h-4" />
            Admin Portal
          </Link>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Hero */}
        <section className="mb-20 text-center">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-7xl font-bold tracking-tight mb-6 bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-transparent"
          >
            Curated Visuals.
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-zinc-500 text-lg max-w-2xl mx-auto"
          >
            Explore our collection of high-quality images and cinematic videos stored securely in our private vault.
          </motion.p>
        </section>

        {/* Media Grid */}
        <section>
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="aspect-square rounded-2xl bg-zinc-900 animate-pulse" />
              ))}
            </div>
          ) : media.length === 0 ? (
            <div className="text-center py-20 border border-white/5 rounded-3xl bg-zinc-900/30">
              <p className="text-zinc-500">The vault is currently empty.</p>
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
                    className="group relative aspect-square rounded-2xl overflow-hidden bg-zinc-900 border border-white/5 cursor-pointer"
                    onClick={() => setSelectedMedia(item)}
                  >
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
                        {item.type}
                      </p>
                    </div>

                    {/* Type Badge */}
                    <div className="absolute top-3 right-3 p-1.5 rounded-lg bg-black/40 backdrop-blur-md border border-white/10">
                      {item.type === 'image' ? (
                        <ImageIcon className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Video className="w-3.5 h-3.5 text-blue-400" />
                      )}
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
                  {formatSize(selectedMedia.size)}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="mt-20 border-t border-white/5 py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <p className="text-zinc-500 text-sm font-mono">
            &copy; 2026 MediaVault • Public Gallery
          </p>
          <div className="flex items-center gap-8">
            <Link href="/login" className="text-xs text-zinc-500 hover:text-white transition-colors uppercase tracking-widest">Admin Login</Link>
            <a href="#" className="text-xs text-zinc-500 hover:text-white transition-colors uppercase tracking-widest">API</a>
          </div>
        </div>
      </footer>
    </main>
  );
}
