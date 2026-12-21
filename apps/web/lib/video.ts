export type VFormat = 'auto' | 'mp4' | 'webm';

export interface VideoOpts {
  height: number;  // 0 = same as source
  bitrate: number; // bits per second (video)
  fps: number;
  format?: VFormat;
  onProgress?: (p: number) => void;
  signal?: AbortSignal;
}
export interface VideoResult { blob: Blob; ext: string; w: number; h: number; actualW: number; actualH: number; codec: string }
export interface VideoInfo { w: number; h: number; duration: number }

function candidates(height: number, format: VFormat): string[] {
  const mp4 = [
    'video/mp4;codecs=avc1.640033,mp4a.40.2', // High, level 5.1 (needed for 4K)
    'video/mp4;codecs=avc1.4D0033,mp4a.40.2',
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/mp4',
  ];
  const webm = height > 1080
    ? ['video/webm;codecs=vp8,opus', 'video/webm;codecs=vp9,opus', 'video/webm']
    : ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  if (format === 'mp4') return [...mp4, ...webm];
  if (format === 'webm') return [...webm, ...mp4];
  return height > 1080 ? [...webm, ...mp4] : [...mp4, ...webm];
}

function pickMime(height: number, format: VFormat): { mime: string; ext: string } {
  for (const m of candidates(height, format)) {
    if (MediaRecorder.isTypeSupported(m)) return { mime: m, ext: m.startsWith('video/mp4') ? 'mp4' : 'webm' };
  }
  throw new Error('Your browser cannot record video. Use Chrome, Edge or Firefox.');
}

export async function probeVideo(file: Blob): Promise<VideoInfo> {
  const url = URL.createObjectURL(file);
  const v = document.createElement('video');
  v.preload = 'metadata';
  v.muted = true;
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
  const sh0 = o.height;
  const url = URL.createObjectURL(file);
  const v = document.createElement('video');
  v.src = url; v.playsInline = true; v.preload = 'auto';
  let actx: AudioContext | null = null;
  let frameId = 0;
  let aborted = false;
  const vv = v as HTMLVideoElement & { requestVideoFrameCallback?: (cb: () => void) => number; cancelVideoFrameCallback?: (id: number) => void };
  const cancelLoop = () => {
    if (vv.cancelVideoFrameCallback && frameId) vv.cancelVideoFrameCallback(frameId);
    cancelAnimationFrame(frameId);
  };
  try {
    await new Promise<void>((res, rej) => {
      v.onloadedmetadata = () => res();
      v.onerror = () => rej(new Error('This video format cannot be opened by the browser.'));
    });
    const sw = v.videoWidth, sh = v.videoHeight;
    let th = sh0 || sh;
    let tw = Math.round((sw * th) / sh);
    tw -= tw % 2; th -= th % 2;
    const { mime, ext } = pickMime(th, o.format ?? 'auto');

    const canvas = document.createElement('canvas');
    canvas.width = tw; canvas.height = th;
    const ctx = canvas.getContext('2d', { alpha: false })!;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    const stream = canvas.captureStream(o.fps);

    try {
      actx = new AudioContext();
      if (actx.state === 'suspended') await actx.resume();
      const srcNode = actx.createMediaElementSource(v);
      const dest = actx.createMediaStreamDestination();
      srcNode.connect(dest); // not connected to speakers, so it stays silent
      dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
    } catch { /* a video without audio is fine */ }

    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: o.bitrate, audioBitsPerSecond: 128000 });
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    const stopAll = () => { cancelLoop(); if (rec.state !== 'inactive') rec.stop(); };
    const finished = new Promise<void>((resolve, reject) => {
      rec.onstop = () => resolve();
      rec.onerror = () => reject(new Error('Recording failed. Try WebM or a smaller size.'));
    });
    o.signal?.addEventListener('abort', () => { aborted = true; v.pause(); stopAll(); });
    v.onended = () => stopAll();

    v.currentTime = 0;
    rec.start(1000);
    await v.play();
    const loop = () => {
      ctx.drawImage(v, 0, 0, tw, th);
      if (v.duration) o.onProgress?.(Math.min(1, v.currentTime / v.duration));
      if (v.ended || v.paused) return;
      frameId = vv.requestVideoFrameCallback ? vv.requestVideoFrameCallback(loop) : requestAnimationFrame(loop);
    };
    loop();
    await finished;
    if (aborted) throw new DOMException('Cancelled', 'AbortError');

    const blob = new Blob(chunks, { type: mime.split(';')[0] });
    if (blob.size < 1000) throw new Error('Your computer could not encode this size. Choose WebM, or a smaller size.');
    let aw = tw, ah = th;
    try { const info = await probeVideo(blob); if (info.w) { aw = info.w; ah = info.h; } } catch { /* keep requested size */ }
    return { blob, ext, w: tw, h: th, actualW: aw, actualH: ah, codec: mime.replace('video/', '') };
  } finally {
    cancelLoop();
    URL.revokeObjectURL(url);
    actx?.close().catch(() => undefined);
    v.pause(); v.removeAttribute('src'); v.load();
  }
}