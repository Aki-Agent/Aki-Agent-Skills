// Reads width and height from the header of an image, so the page reserves its space while it loads.
module.exports = function imageSize(b, ext) {
  try {
    if (ext === '.png') return [b.readUInt32BE(16), b.readUInt32BE(20)];
    if (ext === '.gif') return [b.readUInt16LE(6), b.readUInt16LE(8)];
    if (ext === '.webp') {
      const k = b.toString('ascii', 12, 16);
      if (k === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
      if (k === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
      if (k === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
    }
    if (ext === '.jpg' || ext === '.jpeg') for (let i = 2; i + 9 < b.length;) {
      if (b[i] !== 0xff) return null;
      const m = b[i + 1];
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
      i += 2 + b.readUInt16BE(i + 2);
    }
  } catch { /* unreadable header: the image is shown without size attributes */ }
  return null;
};
