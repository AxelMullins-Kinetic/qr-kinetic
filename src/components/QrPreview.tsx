import { type RefObject } from 'react';

interface Props {
  containerRef: RefObject<HTMLDivElement>;
  onDownload: () => void;
  visible: boolean;
}

export default function QrPreview({ containerRef, onDownload, visible }: Props) {
  return (
    <div className={`mt-7 text-center${visible ? '' : ' hidden'}`}>
      <h2 className="text-[1rem] text-white/60 mb-4">Tu código QR</h2>
      <div className="inline-block bg-white rounded-2xl p-4 shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
        <div ref={containerRef} />
      </div>
      <br />
      <button
        type="button"
        onClick={onDownload}
        className="inline-flex items-center gap-2 mt-[18px] px-7 py-[11px] bg-white/[0.08] border border-white/[0.15] rounded-[10px] text-white text-[0.92rem] cursor-pointer transition-colors duration-200 hover:bg-white/[0.15]"
      >
        ⬇️ Descargar PNG
      </button>
    </div>
  );
}
