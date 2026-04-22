import { useRef, useCallback } from 'react';
import QRCodeStyling from 'qr-code-styling';

export interface GenerateOptions {
  url: string;
  logoDataUrl?: string | null;
}

export function useQrCode() {
  const containerRef = useRef<HTMLDivElement>(null);
  const qrRef = useRef<QRCodeStyling | null>(null);

  const generate = useCallback(({ url, logoDataUrl }: GenerateOptions) => {
    const qr = new QRCodeStyling({
      width: 280,
      height: 280,
      type: 'canvas',
      data: url,
      qrOptions: { errorCorrectionLevel: 'H' },
      image: logoDataUrl ?? undefined,
      imageOptions: { crossOrigin: 'anonymous', margin: 6, imageSize: 0.22 },
      dotsOptions: { color: '#000000' },
      backgroundOptions: { color: '#ffffff' },
    });

    if (containerRef.current) {
      containerRef.current.innerHTML = '';
      qr.append(containerRef.current);
    }
    qrRef.current = qr;
  }, []);

  const download = useCallback(() => {
    qrRef.current?.download({ name: 'codigo-qr', extension: 'png' });
  }, []);

  return { containerRef, generate, download };
}
