export interface VideoOpts {
  height: number; // 0 = same as source
  bitrate: number; // bits per second (video)
  fps: number;
  onProgress?: (p: number) => void;
  signal?: AbortSignal;
}
export interface VideoResult { blob: Blob; ext: string; w: number; h: number }
export interface VideoInfo { w: number; h: number; duration: number }

function pickMime(): { mime: string; ext: string } {
  const list = [
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4',
    'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm',
  ];
  for (const m of list) if (MediaRecorder.isTypeSupported(m)) return { mime: m, ext: m.startsWith('video/mp4') ? 'mp4' : 'webm' };
  throw new Error('Your browser cannot record video. Use Chrome, Edge or Firefox.');
}

export async function probeVideo(file: File): Promise<VideoInfo> {
  const url = URL.createObjectURL(file);
  const v = document.createElement('video');
  v.preload = 'metadata';
  v.src = url;
  try {
    await new Promise<void>((res, rej) => {
      v.onloadedmetadata = () => res();
      v.onerror = () => rej(new Error('This video format cannot be opened by the browser.'));
    });
    return { w: v.videoWidth, h: v.videoHeight, duration: v.duration };
  } finally { URL.revokeObjectURL(url); }
}

/** Re-encodes the video at a new size and bitrate. Runs in real time inside the browser. */
export async function transcodeVideo(file: File, o: VideoOpts): Promise<VideoResult> {
  if (typeof MediaRecorder === 'undefined') throw new Error('This browser cannot record video. Use Chrome, Edge or Firefox.');
  const { mime, ext } = pickMime();
  const url = URL.createObjectURL(file);
  const v = document.createElement('video');
  v.src = url; v.playsInline = true; v.preload = 'auto';
  let actx: AudioContext | null = null;
  let raf = 0;
  let aborted = false;
  try {
    await new Promise<void>((res, rej) => {
      v.onloadedmetadata = () => res();
      v.onerror = () => rej(new Error('This video format cannot be opened by the browser.'));
    });
    const sw = v.videoWidth, sh = v.videoHeight;
    let th = o.height || sh;
    let tw = Math.round((sw * th) / sh);
    tw -= tw % 2; th -= th % 2;
    const canvas = document.createElement('canvas');
    canvas.width = tw; canvas.height = th;
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingQuality = 'high';
    const stream = canvas.captureStream(o.fps);
    try {
      actx = new AudioContext();
      const srcNode = actx.createMediaElementSource(v);
      const dest = actx.createMediaStreamDestination();
      srcNode.connect(dest);
      dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
    } catch { /* video without audio is fine */ }
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: o.bitrate, audioBitsPerSecond: 128000 });
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    const stopAll = () => { cancelAnimationFrame(raf); if (rec.state !== 'inactive') rec.stop(); };
    const finished = new Promise<void>((resolve, reject) => {
      rec.onstop = () => resolve();
      rec.onerror = () => reject(new Error('Recording failed.'));
    });
    o.signal?.addEventListener('abort', () => { aborted = true; v.pause(); stopAll(); });
    v.onended = () => stopAll();
    rec.start(1000);
    await v.play();
    const draw = () => {
      ctx.drawImage(v, 0, 0, tw, th);
      if (v.duration) o.onProgress?.(Math.min(1, v.currentTime / v.duration));
      if (!v.ended) raf = requestAnimationFrame(draw);
    };
    draw();
    await finished;
    if (aborted) throw new DOMException('Cancelled', 'AbortError');
    const blob = new Blob(chunks, { type: mime.split(';')[0] });
    if (blob.size < 1000) throw new Error('Your computer could not encode this size. Try a smaller size such as 4K or 1080p.');
    return { blob, ext, w: tw, h: th };
  } finally {
    cancelAnimationFrame(raf);
    URL.revokeObjectURL(url);
    actx?.close().catch(() => undefined);
    v.pause(); v.removeAttribute('src'); v.load();
  }
}