import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'KIBI — Exact KB Image, PDF & Document Studio';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          backgroundColor: '#132638',
          backgroundImage: 'linear-gradient(135deg, #162b40 0%, #0d1b2a 100%)',
          padding: '40px',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            padding: '60px 70px',
            border: '2px solid #2b4c6f',
            borderRadius: '16px',
            backgroundColor: 'rgba(19, 41, 61, 0.7)',
          }}
        >
          <div
            style={{
              fontSize: '76px',
              fontWeight: 900,
              color: '#ffffff',
              letterSpacing: '0.04em',
              marginBottom: '20px',
            }}
          >
            KIBI STUDIO
          </div>
          <div
            style={{
              fontSize: '36px',
              fontWeight: 500,
              color: '#cbd5e1',
              marginBottom: '36px',
            }}
          >
            Exact KB Image, PDF & Document Studio
          </div>
          <div
            style={{
              fontSize: '26px',
              fontWeight: 700,
              color: '#38bdf8',
              letterSpacing: '0.02em',
            }}
          >
            20KB–200KB Solver  •  PPSC / FPSC / NADRA  •  Batch ZIP  •  100% Local
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
