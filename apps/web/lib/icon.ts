const PNG = [0x89, 0x50, 0x4e, 0x47];
const isPng = (b: Uint8Array) => PNG.every((v, i) => b[i] === v);
const toFile = (b: Uint8Array) => new File([b.slice() as unknown as BlobPart], 'icon.png', { type: 'image/png' });

/** Turns an .icns or .ico file into a normal PNG file that the browser can decode. */
export async function iconToImageFile(file: File): Promise<File> {
  const buf = new Uint8Array(await file.arrayBuffer());
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const name = file.name.toLowerCase();

  if (name.endsWith('.icns')) {
    const sig = String.fromCharCode(buf[0], buf[1], buf[2], buf[3]);
    if (sig !== 'icns') throw new Error('This is not a valid ICNS file.');
    let off = 8;
    let best: Uint8Array | null = null;
    while (off + 8 <= buf.length) {
      const len = dv.getUint32(off + 4);
      if (len < 8 || off + len > buf.length) break;
      const data = buf.subarray(off + 8, off + len);
      if (isPng(data) && (!best || data.length > best.length)) best = data;
      off += len;
    }
    if (!best) throw new Error('This ICNS has no PNG image inside (older format). Export it as PNG from Preview first.');
    return toFile(best);
  }

  if (name.endsWith('.ico')) {
    if (buf.length >= 6 && dv.getUint16(2, true) === 1) {
      const n = dv.getUint16(4, true);
      let best: Uint8Array | null = null;
      let area = 0;
      for (let i = 0; i < n; i++) {
        const e = 6 + i * 16;
        if (e + 16 > buf.length) break;
        const w = buf[e] || 256, h = buf[e + 1] || 256;
        const size = dv.getUint32(e + 8, true), off = dv.getUint32(e + 12, true);
        if (off + size > buf.length) continue;
        const data = buf.subarray(off, off + size);
        if (isPng(data) && w * h > area) { best = data; area = w * h; }
      }
      if (best) return toFile(best);
    }
    try { const b = await createImageBitmap(file); b.close(); return file; }
    catch { throw new Error('Could not read this ICO file.'); }
  }
  return file;
}
