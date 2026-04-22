import { useRef } from 'react';

interface Preview {
  dataUrl: string;
  name: string;
}

interface Props {
  preview: Preview | null;
  onUpload: (dataUrl: string, name: string) => void;
  onRemove: () => void;
}

function handleFile(file: File, onUpload: Props['onUpload']) {
  const isSvg = file.type === 'image/svg+xml' || file.name.endsWith('.svg');
  const reader = new FileReader();
  reader.onload = (e) => {
    const dataUrl = e.target!.result as string;
    if (isSvg) {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 256;
        canvas.getContext('2d')!.drawImage(img, 0, 0, 256, 256);
        onUpload(canvas.toDataURL('image/png'), file.name);
      };
      img.onerror = () => onUpload(dataUrl, file.name);
      img.src = dataUrl;
    } else {
      onUpload(dataUrl, file.name);
    }
  };
  reader.readAsDataURL(file);
}

export default function ImageUpload({ preview, onUpload, onRemove }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  if (preview) {
    return (
      <div className="flex items-center gap-2.5 bg-white/[0.06] rounded-lg p-2 px-3">
        <img
          src={preview.dataUrl}
          alt="preview"
          className="w-9 h-9 object-contain rounded bg-black flex-shrink-0"
        />
        <span className="text-[0.82rem] text-white/70 flex-1 truncate">{preview.name}</span>
        <button
          type="button"
          onClick={onRemove}
          className="text-red-400 bg-transparent border-0 cursor-pointer text-base px-1 leading-none"
        >
          ✕
        </button>
      </div>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      className="border-2 border-dashed border-white/[0.18] rounded-xl p-4 px-5 text-center cursor-pointer relative transition-all duration-200 hover:border-[#F15A24] hover:bg-[rgba(241,90,36,0.05)]"
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click(); }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const file = e.dataTransfer.files[0];
        if (file) handleFile(file, onUpload);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".png,.jpg,.jpeg,.svg"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file, onUpload);
          e.target.value = '';
        }}
      />
      <div className="text-2xl mb-1">🖼️</div>
      <div className="text-[0.85rem] text-white/50">
        Arrastrá o <span className="text-[#f8957a]">elegí un archivo</span>
      </div>
      <div className="text-[0.75rem] text-white/30 mt-1">
        Recomendado: imagen cuadrada · PNG, JPG o SVG
      </div>
    </div>
  );
}
