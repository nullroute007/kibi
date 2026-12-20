const cache: Record<string, Promise<void>> = {};

export function loadScript(src: string): Promise<void> {
  if (!cache[src]) {
    cache[src] = new Promise<void>((res, rej) => {
      const s = document.createElement('script');
      s.src = src; s.async = true; s.crossOrigin = 'anonymous';
      s.onload = () => res();
      s.onerror = () => { delete cache[src]; rej(new Error('Could not load a required library. Check your internet connection.')); };
      document.head.appendChild(s);
    });
  }
  return cache[src];
}