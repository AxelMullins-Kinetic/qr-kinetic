import { useState } from 'react';
import { svgStringToPng, type Logo } from '../lib/logos';
import { isValidUrl } from '../lib/validateUrl';
import { useQrCode } from '../hooks/useQrCode';
import LogoSelector from './LogoSelector';
import ImageUpload from './ImageUpload';
import QrPreview from './QrPreview';

type CustomImage = { dataUrl: string; name: string };

export default function QrGenerator() {
  const [url, setUrl] = useState('');
  const [urlError, setUrlError] = useState<string | null>(null);
  const [selectedLogo, setSelectedLogo] = useState<Logo | null>(null);
  const [customImage, setCustomImage] = useState<CustomImage | null>(null);
  const [isGenerated, setIsGenerated] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const { containerRef, generate, download } = useQrCode();

  function handleLogoSelect(logo: Logo | null) {
    setSelectedLogo(logo);
    setCustomImage(null);
  }

  function handleImageUpload(dataUrl: string, name: string) {
    setCustomImage({ dataUrl, name });
    setSelectedLogo(null);
  }

  function handleImageRemove() {
    setCustomImage(null);
  }

  async function handleGenerate() {
    const trimmed = url.trim();
    if (!trimmed || !isValidUrl(trimmed)) {
      setUrlError('Ingresá una URL válida.');
      return;
    }
    setUrlError(null);
    setIsGenerating(true);

    let logoDataUrl: string | null = null;
    if (selectedLogo) {
      logoDataUrl = await svgStringToPng(selectedLogo.svgString, 256);
    } else if (customImage) {
      logoDataUrl = customImage.dataUrl;
    }

    generate({ url: trimmed, logoDataUrl });
    setIsGenerated(true);
    setIsGenerating(false);
  }

  return (
    <div className="bg-[rgba(10,4,0,0.85)] backdrop-blur-[20px] border border-[rgba(241,90,36,0.2)] rounded-[20px] p-9 w-full max-w-[480px] text-white">
      <h1 className="text-[1.6rem] font-bold mb-1.5">Generador QR - Kinetic Corp</h1>
      <p className="text-white/50 text-[0.88rem] mb-7">Códigos QR permanentes, sin vencimiento</p>

      <div className="mb-5">
        <label className="block text-[0.82rem] text-white/70 mb-2 font-medium tracking-wide">
          URL o enlace *
        </label>
        <input
          type="url"
          value={url}
          onChange={(e) => { setUrl(e.target.value); setUrlError(null); }}
          onKeyDown={(e) => { if (e.key === 'Enter') handleGenerate(); }}
          placeholder="https://ejemplo.com"
          className="w-full px-3.5 py-3 bg-white/[0.07] border border-white/[0.12] rounded-[10px] text-white text-[0.95rem] outline-none transition-colors duration-200 focus:border-[#F15A24] placeholder:text-white/30"
        />
        {urlError && (
          <p className="text-red-400 text-[0.82rem] mt-1.5">{urlError}</p>
        )}
      </div>

      <div className="mb-5">
        <label className="block text-[0.82rem] text-white/70 mb-2 font-medium tracking-wide">
          Imagen central (opcional)
        </label>
        <LogoSelector selected={selectedLogo} onSelect={handleLogoSelect} />
        {selectedLogo ? (
          <div className="flex items-center gap-2.5 bg-white/[0.06] rounded-lg p-2 px-3">
            <div className="w-9 h-9 flex items-center justify-center bg-black rounded flex-shrink-0">
              <selectedLogo.Component width={28} height={28} />
            </div>
            <span className="text-[0.82rem] text-white/70 flex-1">{selectedLogo.name}</span>
            <button
              type="button"
              onClick={() => setSelectedLogo(null)}
              className="text-red-400 bg-transparent border-0 cursor-pointer text-base px-1 leading-none"
            >
              ✕
            </button>
          </div>
        ) : (
          <ImageUpload
            preview={customImage}
            onUpload={handleImageUpload}
            onRemove={handleImageRemove}
          />
        )}
      </div>

      <button
        type="button"
        disabled={isGenerating}
        onClick={handleGenerate}
        className="w-full py-[13px] bg-gradient-to-br from-[#c94010] to-[#F15A24] border-0 rounded-xl text-white text-[1rem] font-semibold cursor-pointer transition-all duration-200 mt-1 hover:opacity-90 hover:-translate-y-px active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed disabled:translate-y-0"
      >
        {isGenerating ? 'Generando…' : 'Generar QR'}
      </button>

      <QrPreview
        containerRef={containerRef}
        onDownload={download}
        visible={isGenerated}
      />
    </div>
  );
}
