import { ImageResponse } from 'next/og';

// Ikona pro plochu iPhonu: stejný motiv jako app/icon.svg ("c" + červená tečka z "creatio.").
export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <svg width="180" height="180" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <rect width="64" height="64" fill="#0b0b0b" />
        <path d="M39.3 22.7 A16 16 0 1 0 39.3 45.3" fill="none" stroke="#eee3c1" strokeWidth="11" />
        <circle cx="50.5" cy="45" r="6.5" fill="#d0021b" />
      </svg>
    ),
    size,
  );
}
