"use client";
import React, { useState } from "react";
import { Upload, Image as ImageIcon, Loader2, X } from "lucide-react";
import { adminApi, type MediaItem } from "@/lib/api";
import toast from "react-hot-toast";

interface ImagePickerProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
}

export default function ImagePicker({
  label,
  value,
  onChange,
  folder = "general",
}: ImagePickerProps) {
  const [uploading, setUploading] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [library, setLibrary] = useState<MediaItem[]>([]);
  const [loadingLib, setLoadingLib] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await adminApi.media.uploadFile(file, folder);
      onChange(uploaded.url);
      toast.success("Photo uploaded!");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const openLibrary = async () => {
    setPickerOpen(true);
    setLoadingLib(true);
    try {
      const items = await adminApi.media.list();
      setLibrary(items);
    } catch {
      toast.error("Could not load media library");
    } finally {
      setLoadingLib(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-cream/80">{label}</label>
      {value && (
        <div className="relative h-36 rounded-xl overflow-hidden border border-white/10 bg-charcoal">
          <img src={value} alt={label} className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center"
            aria-label="Remove image"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      <input
        type="url"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste image URL or upload from phone..."
        className="input-field text-sm"
      />
      <div className="flex flex-wrap gap-2">
        <label className="btn-secondary text-xs cursor-pointer">
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          {uploading ? "Uploading..." : "Upload Photo"}
          <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
        </label>
        <button type="button" onClick={openLibrary} className="btn-secondary text-xs">
          <ImageIcon className="w-4 h-4" /> Pick from Gallery
        </button>
      </div>

      {pickerOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-end md:items-center justify-center p-3">
          <div className="bg-charcoal-800 border border-white/10 rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-white/10">
              <h3 className="font-bold text-cream">Choose from Gallery</h3>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="p-2 text-cream/60 hover:text-cream"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-3">
              {loadingLib ? (
                <div className="col-span-full py-10 flex justify-center">
                  <Loader2 className="w-6 h-6 text-sun-yellow animate-spin" />
                </div>
              ) : library.length === 0 ? (
                <p className="col-span-full text-center text-cream/40 py-8 text-sm">
                  No images in library yet. Upload one or paste a URL.
                </p>
              ) : (
                library.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onChange(item.url);
                      setPickerOpen(false);
                    }}
                    className="aspect-square rounded-xl overflow-hidden border border-white/10 hover:border-sun-yellow transition-colors"
                  >
                    <img src={item.url} alt={item.alt} className="w-full h-full object-cover" />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
