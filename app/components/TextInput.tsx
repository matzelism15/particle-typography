'use client';

import { useState, useCallback, useRef } from 'react';
import type { SourceMode } from '../lib/types';

interface Props {
  initialText: string;
  sourceMode: SourceMode;
  onTextChange: (text: string) => void;
  onImageUpload: (dataUrl: string) => void;
  onClearImage: () => void;
}

export default function TextInput({
  initialText,
  sourceMode,
  onTextChange,
  onImageUpload,
  onClearImage,
}: Props) {
  const [value, setValue] = useState(initialText);
  const [imageName, setImageName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = useCallback(() => {
    if (value.trim()) {
      onTextChange(value.trim());
    }
  }, [value, onTextChange]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) return;

    setImageName(file.name);

    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      if (dataUrl) {
        onImageUpload(dataUrl);
      }
    };
    reader.readAsDataURL(file);

    // Reset input so same file can be re-uploaded
    e.target.value = '';
  };

  const handleClearImage = () => {
    setImageName(null);
    onClearImage();
  };

  return (
    <div className="absolute top-0 left-0 right-0 z-10 flex justify-center p-4">
      <div className="flex items-center gap-3">
        {/* Text input */}
        <input
          type="text"
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleSubmit}
          placeholder="Type text here..."
          className="bg-transparent border-b border-white/30 text-white text-2xl font-bold
            outline-none px-2 py-1 text-center min-w-[200px] max-w-[600px]
            placeholder:text-white/20 focus:border-white/60 transition-colors"
        />
        <button
          onClick={handleSubmit}
          className={`text-sm border px-3 py-1 transition-colors ${
            sourceMode === 'text'
              ? 'text-white border-white/60 bg-white/10'
              : 'text-white/50 border-white/30 hover:text-white hover:border-white/60'
          }`}
        >
          Apply
        </button>

        {/* Divider */}
        <div className="w-px h-6 bg-white/20" />

        {/* Image upload */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        {sourceMode === 'image' && imageName ? (
          <div className="flex items-center gap-2">
            <span className="text-white/60 text-xs truncate max-w-[120px]">{imageName}</span>
            <button
              onClick={handleClearImage}
              className="text-white/40 hover:text-white text-xs transition-colors"
              title="Remove image"
            >
              ✕
            </button>
          </div>
        ) : (
          <button
            onClick={() => fileInputRef.current?.click()}
            className={`text-sm border px-3 py-1 transition-colors ${
              sourceMode === 'image'
                ? 'text-white border-white/60 bg-white/10'
                : 'text-white/50 border-white/30 hover:text-white hover:border-white/60'
            }`}
          >
            Upload Image
          </button>
        )}
      </div>
    </div>
  );
}
