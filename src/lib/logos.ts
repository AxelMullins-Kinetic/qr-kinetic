import type { FC, SVGProps } from 'react';
import NaranjaComponent from '../assets/logos/naranja.svg?react';
import NaranjaSvg from '../assets/logos/naranja.svg?raw';
import AmarilloComponent from '../assets/logos/amarillo.svg?react';
import AmarilloSvg from '../assets/logos/amarillo.svg?raw';
import VioletaComponent from '../assets/logos/violeta.svg?react';
import VioletaSvg from '../assets/logos/violeta.svg?raw';
import VerdeComponent from '../assets/logos/verde.svg?react';
import VerdeSvg from '../assets/logos/verde.svg?raw';
import AzulComponent from '../assets/logos/azul.svg?react';
import AzulSvg from '../assets/logos/azul.svg?raw';
import RosaComponent from '../assets/logos/rosa.svg?react';
import RosaSvg from '../assets/logos/rosa.svg?raw';

export type Logo = {
  id: string;
  name: string;
  Component: FC<SVGProps<SVGSVGElement>>;
  svgString: string;
  color: string;
};

export const LOGOS: Logo[] = [
  { id: 'naranja',  name: 'Corp',  Component: NaranjaComponent,  svgString: NaranjaSvg,  color: '#F15A24' },
  { id: 'amarillo', name: 'Consulting', Component: AmarilloComponent, svgString: AmarilloSvg, color: '#F7E000' },
  { id: 'violeta',  name: 'Software',  Component: VioletaComponent,  svgString: VioletaSvg,  color: '#740EC4' },
  { id: 'verde',    name: 'Talent',    Component: VerdeComponent,    svgString: VerdeSvg,    color: '#6FCE25' },
  { id: 'azul',     name: 'Technology',     Component: AzulComponent,     svgString: AzulSvg,     color: '#0072BB' },
  { id: 'rosa',     name: 'Training',     Component: RosaComponent,     svgString: RosaSvg,     color: '#FF005A' },
];

export function svgStringToPng(svgString: string, size = 256): Promise<string> {
  const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`;
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      canvas.getContext('2d')!.drawImage(img, 0, 0, size, size);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}
