import React, { useState } from 'react';
import { Crown, Plus, Star, Trash2, Upload } from 'lucide-react';
import { adminService } from '@/services/adminService';
import { ApiError } from '@/types/auth';

interface ProductGalleryFieldProps {
  urls: string[];
  onChange: (nextUrls: string[]) => void;
  onStatusMessage?: (msg: string, isError?: boolean) => void;
}

/**
 * Multi-image gallery editor for Add/Edit couture forms:
 * supports pasting URLs, uploading image files, promoting primary image, and removing frames.
 */
export const ProductGalleryField: React.FC<ProductGalleryFieldProps> = ({
  urls,
  onChange,
  onStatusMessage,
}) => {
  const [draftUrl, setDraftUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  const addUrlToGallery = (rawUrl: string) => {
    const trimmed = rawUrl.trim();
    if (!trimmed) return;
    if (urls.includes(trimmed)) {
      onStatusMessage?.('Image URL is already in the gallery.', true);
      return;
    }
    onChange([...urls, trimmed]);
    setDraftUrl('');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploadedUrl = await adminService.uploadProductImage(file);
      onChange([...urls, uploadedUrl]);
      onStatusMessage?.(`Uploaded frame (${uploadedUrl}). Save changes to apply.`, false);
    } catch (err) {
      const apiErr = err as ApiError;
      onStatusMessage?.(apiErr.message || 'Image upload failed.', true);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const setAsPrimary = (idx: number) => {
    if (idx <= 0 || idx >= urls.length) return;
    const chosen = urls[idx];
    const remaining = urls.filter((_, i) => i !== idx);
    onChange([chosen, ...remaining]);
  };

  const removeAt = (idx: number) => {
    onChange(urls.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold text-slate-700">
          Product Gallery ({urls.length} {urls.length === 1 ? 'image' : 'images'}) *
        </label>
        <span className="text-[10px] text-slate-400">
          First photo serves as primary storefront thumbnail
        </span>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={draftUrl}
          onChange={(e) => setDraftUrl(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addUrlToGallery(draftUrl);
            }
          }}
          placeholder="Paste https:// or /images/... URL"
          aria-label="Add product image URL"
          className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337]"
        />
        <button
          type="button"
          disabled={!draftUrl.trim()}
          onClick={() => addUrlToGallery(draftUrl)}
          className="inline-flex items-center justify-center gap-1 px-3.5 py-2.5 rounded-xl border border-rose-200 bg-white text-xs font-bold text-[#881337] hover:bg-rose-50 disabled:opacity-50 cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add URL</span>
        </button>
        <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-rose-200 bg-rose-50 text-xs font-bold text-[#881337] hover:bg-rose-100 cursor-pointer whitespace-nowrap">
          <Upload className="w-3.5 h-3.5" />
          <span>{uploading ? 'Uploading...' : 'Upload File'}</span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            disabled={uploading}
            onChange={handleFileUpload}
          />
        </label>
      </div>

      {urls.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
          {urls.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className={`group relative rounded-2xl border overflow-hidden bg-slate-50 ${
                idx === 0 ? 'border-[#881337] ring-1 ring-[#881337]/30' : 'border-rose-100'
              }`}
            >
              <img src={url} alt={`Frame ${idx + 1}`} className="w-full h-24 object-cover" />
              {idx === 0 && (
                <span className="absolute top-1.5 left-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#881337] text-amber-200 text-[9px] font-bold shadow-sm">
                  <Crown className="w-2.5 h-2.5" />
                  Primary
                </span>
              )}
              <div className="p-1.5 bg-white/95 border-t border-rose-100 flex items-center justify-between gap-1">
                {idx === 0 ? (
                  <span className="text-[10px] font-semibold text-slate-400">Cover</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAsPrimary(idx)}
                    className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#881337] hover:underline cursor-pointer"
                  >
                    <Star className="w-2.5 h-2.5" />
                    Make Main
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removeAt(idx)}
                  aria-label={`Remove image ${idx + 1}`}
                  className="p-1 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
