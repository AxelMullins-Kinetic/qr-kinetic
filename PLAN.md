# Migración del Generador QR a React + Vercel

## Contexto

Hoy el generador es un único archivo `index.html` (artefacto de Claude Code) que usa la librería `qrcodejs@1.0.0` cargada por CDN. Funciona en local pero arrastra dos bugs y no está listo para deploy serio:

1. **URLs con caracteres especiales fallan.** El código hace `encodeURI(decodeURI(url))` (línea 307 del `index.html`) y la librería `qrcodejs@1.0.0` tiene un bug histórico con UTF-8. URLs como la de WhatsApp con `%20`, `%C2%BF`, `%C3%ADas` se corrompen al ser decodificadas y reencodificadas, y al escanear el QR la URL queda rota.

2. **Los logos del selector se ven todos iguales.** Cada SVG embebido define `<style>.cls-1{fill:#color}.cls-2{...}</style>` dentro de `<defs>`. Cuando se inyectan los 6 SVGs al DOM con `innerHTML`, las clases `cls-1/cls-2` colisionan globalmente (los selectores CSS dentro de un `<svg>` inline NO están scoped) y todas terminan tomando el color de la última (o primera) definición que el navegador resuelve.

El objetivo es portar el proyecto a un stack React moderno, arreglar los dos bugs, y dejarlo deployado en Vercel. Los QR seguirán siendo permanentes (son imágenes estáticas que contienen la URL — no hay redirector intermedio que pueda expirar).

## Stack acordado

- **Vite + React 18 + TypeScript** — SPA estática, build rápido, deploy sin config en Vercel.
- **Tailwind CSS** — replicando el diseño actual (gradiente naranja oscuro `#1a0a00 → #3d1500 → #2a0f00`, card con `backdrop-blur`, acento `#F15A24`).
- **`qr-code-styling`** — librería moderna que maneja UTF-8 correctamente, soporta logo central nativo (sin parchear el canvas a mano) y devuelve PNG/SVG directos.
- **`vite-plugin-svgr`** — para importar los `.svg` como componentes React con scope propio.

## Estructura del proyecto

El proyecto se inicializa **en la carpeta actual** `qr-geneartor/`. El `index.html` actual se conserva un par de commits como referencia y luego se elimina (Vite genera su propio `index.html`).

```
qr-geneartor/
├── public/
├── src/
│   ├── assets/
│   │   └── logos/                  ← SVGs que vas a pasar (6 archivos)
│   │       ├── naranja.svg
│   │       ├── amarillo.svg
│   │       ├── violeta.svg
│   │       ├── verde.svg
│   │       ├── azul.svg
│   │       └── rosa.svg
│   ├── components/
│   │   ├── QrGenerator.tsx         ← orquesta todo (estado URL + logo + render)
│   │   ├── LogoSelector.tsx        ← grilla de 6 swatches con SVG component
│   │   ├── ImageUpload.tsx         ← drop area + input file + preview
│   │   └── QrPreview.tsx           ← canvas resultado + botón descarga
│   ├── hooks/
│   │   └── useQrCode.ts            ← genera el QR con qr-code-styling
│   ├── lib/
│   │   ├── logos.ts                ← imports de SVGs y metadata
│   │   └── validateUrl.ts          ← isValidUrl helper
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css                   ← @tailwind directives
├── index.html                      ← entry de Vite (no es el actual)
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

## Cómo se arreglan los dos bugs

### Bug 1 — URLs con caracteres especiales

**Causa.** `encodeURI(decodeURI(url))` + bug UTF-8 en `qrcodejs@1.0.0`.

**Fix.** Usar `qr-code-styling` y pasar la URL **tal cual** (sin encode/decode). La validación se hace con `new URL(value)` — si parsea, es válida; el contenido del QR es el string original que tipeó el usuario.

```ts
// src/hooks/useQrCode.ts (esquema)
const qrCode = new QRCodeStyling({
  width: 280,
  height: 280,
  type: 'canvas',
  data: url,                                 // ← URL cruda, sin tocar
  qrOptions: { errorCorrectionLevel: 'H' },  // H deja meter logo sin romper
  image: logoDataUrl ?? undefined,
  imageOptions: { crossOrigin: 'anonymous', margin: 6, imageSize: 0.22 },
  dotsOptions: { color: '#000' },
  backgroundOptions: { color: '#fff' },
});
```

### Bug 2 — Logos iguales en el selector

**Causa.** Clases `.cls-1/.cls-2` definidas dentro de cada `<svg>` colisionan al inyectarse múltiples al DOM.

**Fix.** Importar cada `.svg` como componente React con `vite-plugin-svgr`. Cada componente vive en su propio árbol y SVGO (que corre dentro del plugin) elimina los `<style>` block automáticamente y mueve el `fill` a los paths. Si algún SVG resiste, lo limpiamos a mano: borrar `<defs><style>` y agregar `fill="#color"` a cada `<path>`.

```ts
// src/lib/logos.ts
import NaranjaLogo from '../assets/logos/naranja.svg?react';
import AmarilloLogo from '../assets/logos/amarillo.svg?react';
// ... etc

export const LOGOS = [
  { id: 'naranja',  name: 'Naranja',  Component: NaranjaLogo,  color: '#F15A24' },
  { id: 'amarillo', name: 'Amarillo', Component: AmarilloLogo, color: '#F7E000' },
  // ...
] as const;
```

En el selector, cada swatch renderiza `<logo.Component />` — sin colisión de clases posible porque cada componente es su propio árbol SVG aislado.

Para pasarle el logo a `qr-code-styling`, lo rasterizamos a PNG en un canvas oculto al momento de seleccionarlo (igual que hace hoy `svgToPng`, pero usando el SVG fuente importado con `?url`).

## Pasos de implementación

1. **Bootstrap del proyecto**
   - Renombrar `index.html` actual a `index.html.legacy.bak` (no perder la referencia).
   - `npm create vite@latest . -- --template react-ts` en `qr-geneartor/`.
   - Instalar deps: `npm i qr-code-styling`, `npm i -D tailwindcss postcss autoprefixer vite-plugin-svgr @types/node`.
   - `npx tailwindcss init -p` y configurar `content`, paleta naranja en `theme.extend.colors`.
   - Configurar `vite.config.ts` con plugins `svgr` y `react`.

2. **Pasar los SVGs**
   - Compartir los 6 archivos SVG (preferentemente ya con `fill="#color"` inline; si vienen con `<style>` block los limpio).
   - Guardarlos en `src/assets/logos/` con nombres en kebab-case (`naranja.svg`, `amarillo.svg`, etc.).

3. **Implementar componentes** (en este orden, cada uno editable solo)
   - `src/lib/logos.ts` — registro de logos.
   - `src/lib/validateUrl.ts` — `isValidUrl(s: string): boolean`.
   - `src/hooks/useQrCode.ts` — wrapper de `qr-code-styling`, devuelve `{ containerRef, download(), regenerate(opts) }`.
   - `src/components/LogoSelector.tsx` — grilla 6 swatches, estado activo, callback `onSelect(logo | null)`.
   - `src/components/ImageUpload.tsx` — input file + preview + remove.
   - `src/components/QrPreview.tsx` — contenedor del QR + botón descarga.
   - `src/components/QrGenerator.tsx` — orquesta input URL, selector, upload y preview.
   - `src/App.tsx` — renderiza `<QrGenerator />` dentro de la card.
   - `src/index.css` — `@tailwind base/components/utilities` + reset mínimo + el gradiente del `body`.

4. **Borrar `index.html.legacy.bak`** una vez que la app está corriendo y verificada.

5. **Deploy en Vercel**
   - `npm i -g vercel` (o usar la web).
   - `vercel` desde la carpeta → autodetecta Vite (preset "Vite", build cmd `npm run build`, output `dist/`).
   - `vercel --prod` cuando esté ok.
   - Opcional: conectar repo de GitHub para CI automático.

## Archivos críticos

| Archivo | Rol |
|---|---|
| `vite.config.ts` | Habilitar `svgr` y `react` |
| `tailwind.config.ts` | Paleta naranja Kinetic + content paths |
| `src/lib/logos.ts` | Registro de los 6 SVGs como componentes |
| `src/hooks/useQrCode.ts` | **Acá vive el fix del bug 1** — pasar URL cruda a `qr-code-styling` |
| `src/components/LogoSelector.tsx` | **Acá vive el fix del bug 2** — render de SVG components aislados |
| `src/components/QrGenerator.tsx` | Estado y composición |
| `index.html` (Vite) | `<title>Generador QR</title>` + favicon |

## Verificación end-to-end

1. **Bug URL especiales** — Tipear la URL real de WhatsApp:
   ```
   https://api.whatsapp.com/send?phone=5493518732942&text=Hola!%20Quiero%20aprovechar%20el%2050%20off%20para%20inscribirme%20en%20Management%203.0.%20%C2%BFMe%20dar%C3%ADas%20m%C3%A1s%20informaci%C3%B3n?%20
   ```
   Generar QR, descargar PNG, escanear con el celular. Tiene que abrir WhatsApp con el mensaje **completo y correcto** ("¿Me darías más información?" con tildes y signo de apertura).

2. **Bug logos iguales** — Click en cada uno de los 6 swatches del selector. Cada uno debe verse con su color (naranja, amarillo, violeta, verde, azul, rosa) tanto en el selector como en el QR central.

3. **Casos extra**
   - URL inválida → mensaje de error rojo.
   - Subir un PNG/JPG/SVG manual → preview correcto + QR con ese logo.
   - Click en un logo activo → se deselecciona.
   - Botón "Descargar PNG" → archivo descargado abre bien y mantiene el logo.

4. **Build & Deploy**
   - `npm run build` sin errores TS, `dist/` queda en <300KB.
   - `vercel --prod` → URL pública responde, abrir en mobile y testear los puntos 1-3 ahí mismo.

5. **Permanencia del QR** — Confirmar que el QR es una imagen pura (sin shortener intermedio): abrir el PNG generado en cualquier lector → la URL escaneada es exactamente la que tipeaste, sin redirección. No expira nunca mientras la URL destino siga viva.
