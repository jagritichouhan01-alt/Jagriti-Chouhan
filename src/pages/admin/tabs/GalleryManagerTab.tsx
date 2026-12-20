import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { CMS_GALLERY_CATEGORIES } from '../../../data/cmsDefaults';
import type { GalleryCategory, GalleryMediaItem } from '../../../types/cms';
import { cmsApi, fileToDataUrl } from '../../../services/cmsApi';
import { FoodImage } from '../../../components/FoodImage';

interface GalleryManagerTabProps {
  gallery: GalleryMediaItem[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export const GalleryManagerTab: React.FC<GalleryManagerTabProps> = ({
  gallery,
  onRefresh,
  onNotify,
}) => {
  const [title, setTitle] = useState('');
  const [hindiTitle, setHindiTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState<GalleryCategory>('Steamed Momos');
  const [uploading, setUploading] = useState(false);

  const handleMultiUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const isVideo = file.type.startsWith('video/');
        const dataUrl = await fileToDataUrl(file);
        const { item: media } = await cmsApi.uploadMedia({
          dataUrl,
          originalName: file.name,
          folder: 'gallery',
        });
        await cmsApi.createGalleryItem({
          title: title.trim() || file.name.replace(/\.[^.]+$/, ''),
          hindiTitle: hindiTitle.trim(),
          caption: caption.trim(),
          category,
          mediaType: isVideo ? 'video' : 'image',
          url: media.url,
          visible: true,
          displayOrder: gallery.length + i + 1,
        });
      }
      setTitle('');
      setHindiTitle('');
      setCaption('');
      await onRefresh();
      onNotify(`Uploaded ${files.length} gallery item(s).`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const moveItem = async (index: number, delta: -1 | 1) => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= gallery.length) return;
    const a = gallery[index];
    const b = gallery[targetIdx];
    try {
      await cmsApi.updateGalleryItem(a.id, { displayOrder: b.displayOrder });
      await cmsApi.updateGalleryItem(b.id, { displayOrder: a.displayOrder });
      await onRefresh();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Could not reorder items.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload Card */}
      <div className="bg-white rounded-2xl border border-[#171313]/10 p-6 space-y-4">
        <div>
          <h3 className="text-base font-extrabold text-[#171313]">Upload Food Photos or Videos</h3>
          <p className="text-xs text-[#554D4D]">
            Select multiple JPG, PNG, WebP, GIF images or MP4/WebM videos (max 4 MB each). Changes appear live on `/gallery`.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title (optional)"
            className="px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-xs"
          />
          <input
            type="text"
            value={hindiTitle}
            onChange={(e) => setHindiTitle(e.target.value)}
            placeholder="Hindi Title (optional)"
            className="px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-xs"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as GalleryCategory)}
            aria-label="Gallery category"
            className="px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-xs bg-white"
          >
            {CMS_GALLERY_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#B50912] hover:bg-[#8B060D] text-white text-xs font-bold cursor-pointer">
            <Upload className="w-4 h-4 text-[#F7C928]" />
            <span>{uploading ? 'Uploading...' : 'Select Files'}</span>
            <input
              type="file"
              multiple
              disabled={uploading}
              accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
              className="hidden"
              onChange={(e) => handleMultiUpload(e.target.files)}
            />
          </label>
        </div>

        <input
          type="text"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Short description / caption for uploaded items (optional)"
          className="w-full px-3.5 py-2 rounded-xl border border-[#171313]/15 text-xs"
        />
      </div>

      {/* Gallery Items Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {gallery.map((item, idx) => (
          <div
            key={item.id}
            className={`bg-white rounded-2xl overflow-hidden border shadow-sm flex flex-col ${
              item.visible ? 'border-[#171313]/10' : 'border-dashed border-[#171313]/30 opacity-70'
            }`}
          >
            <div className="aspect-[4/3] bg-[#171313] relative">
              {item.mediaType === 'video' ? (
                <video src={item.url} controls className="w-full h-full object-cover" />
              ) : (
                <FoodImage src={item.url} alt={item.title} fallbackTitle={item.title} />
              )}
            </div>

            <div className="p-4 space-y-2 flex-1 flex flex-col">
              <div className="text-[11px] font-bold text-[#B50912]">
                {item.category} · {item.mediaType === 'video' ? 'Video' : 'Photo'}
                {item.isFeatured ? ' · Featured' : ''}
              </div>
              <h4 className="text-sm font-bold text-[#171313]">{item.title}</h4>
              <p className="text-xs text-[#554D4D] flex-1">{item.caption}</p>

              <div className="pt-3 border-t border-[#171313]/8 flex items-center justify-between gap-1">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    aria-label="Move up"
                    className="p-1.5 rounded-lg border border-[#171313]/12 disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === gallery.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    aria-label="Move down"
                    className="p-1.5 rounded-lg border border-[#171313]/12 disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={async () => {
                      await cmsApi.updateGalleryItem(item.id, { isFeatured: !item.isFeatured });
                      await onRefresh();
                    }}
                    title="Toggle Featured"
                    className={`p-1.5 rounded-lg border cursor-pointer ${
                      item.isFeatured
                        ? 'bg-[#F7C928] border-[#D4A106] text-[#171313]'
                        : 'border-[#171313]/12 text-[#554D4D]'
                    }`}
                  >
                    <Star className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await cmsApi.updateGalleryItem(item.id, { visible: !item.visible });
                      await onRefresh();
                    }}
                    title="Toggle Visibility"
                    className="p-1.5 rounded-lg border border-[#171313]/12 text-[#171313] cursor-pointer"
                  >
                    {item.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await cmsApi.deleteGalleryItem(item.id);
                      await onRefresh();
                      onNotify(`Removed ${item.title}.`);
                    }}
                    title="Delete item"
                    className="p-1.5 rounded-lg border border-[#171313]/12 text-[#B50912] hover:bg-[#B50912] hover:text-white cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
