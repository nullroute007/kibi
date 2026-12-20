import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'KIBI â€” Exact KB Image, PDF & Document Studio';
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
          padding: '44px',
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
            padding: '56px 68px',
            border: '2px solid #2b4c6f',
            borderRadius: '14px',
            backgroundColor: '#162d42',
          }}
        >
          <div
            style={{
              fontSize: '74px',
              fontWeight: 900,
              color: '#ffffff',
              letterSpacing: '0.03em',
              marginBottom: '18px',
            }}
          >
            KIBI STUDIO
          </div>
          <div
            style={{
              fontSize: '34px',
              fontWeight: 500,
              color: '#e2e8f0',
              marginBottom: '34px',
            }}
          >
            Exact KB Image, PDF & Document Studio
          </div>
          <div
            style={{
              fontSize: '25px',
              fontWeight: 700,
              color: '#38bdf8',
            }}
          >
            20KBâ€“200KB Solver  â€¢  PPSC / FPSC / NADRA  â€¢  Batch ZIP  â€¢  100% Local
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
