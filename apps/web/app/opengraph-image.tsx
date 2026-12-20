import { ImageResponse } from 'next/og';

export const alt = 'KIBI – Exactly the size you need';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', background: 'linear-gradient(135deg,#0A192F,#1D3557)', color: '#fff' }}>
        <div style={{ display: 'flex', fontSize: 150, fontWeight: 700, letterSpacing: 28 }}>KIBI</div>
        <div style={{ display: 'flex', fontSize: 46, marginTop: 18, opacity: 0.9 }}>Exactly the size you need.</div>
        <div style={{ display: 'flex', fontSize: 28, marginTop: 44, opacity: 0.6 }}>Compress · Resize · Passport photo · PDF tools</div>
      </div>
    ),
    size,
  );
}