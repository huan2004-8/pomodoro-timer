const fs = require('fs');
const zlib = require('zlib');

function createChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');

  let crc = 0xFFFFFFFF;
  const combined = Buffer.concat([typeBuf, data]);
  for (let i = 0; i < combined.length; i++) {
    crc ^= combined[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xEDB88320 : 0);
    }
  }
  crc ^= 0xFFFFFFFF;
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc >>> 0, 0);

  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function createPng(width, height, pixels) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8;
  ihdrData[9] = 6; // RGBA
  ihdrData[10] = 0;
  ihdrData[11] = 0;
  ihdrData[12] = 0;

  const ihdr = createChunk('IHDR', ihdrData);

  const rowSize = width * 4 + 1;
  const rows = [];
  for (let y = 0; y < height; y++) {
    const row = Buffer.alloc(rowSize);
    row[0] = 0; // filter none
    for (let x = 0; x < width * 4; x++) {
      row[x + 1] = pixels[y * width * 4 + x];
    }
    rows.push(row);
  }

  const uncompressed = Buffer.concat(rows);
  const compressed = zlib.deflateSync(uncompressed);
  const idat = createChunk('IDAT', compressed);
  const iend = createChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([sig, ihdr, idat, iend]);
}

// Generate a 64x64 red tomato icon
const size = 64;
const pixels = [];

for (let y = 0; y < size; y++) {
  for (let x = 0; x < size; x++) {
    const dx = x - size / 2 + 0.5;
    const dy = y - size / 2 + 0.5;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < size / 2 - 1) {
      const t = dist / (size / 2);
      const r = Math.floor(200 + 55 * (1 - t));
      const g = Math.floor(40 * (1 - t));
      const b = Math.floor(30 * (1 - t));
      const a = 255;
      pixels.push(r, g, b, a);
    } else if (dist < size / 2 + 1) {
      // Anti-alias
      const t = (dist - (size / 2 - 1)) / 2;
      const r = Math.floor(220 * (1 - t));
      const g = Math.floor(50 * (1 - t));
      const b = Math.floor(30 * (1 - t));
      const a = Math.floor(255 * (1 - t));
      pixels.push(r, g, b, a);
    } else {
      pixels.push(0, 0, 0, 0);
    }
  }
}

// Add green stem
const stemX = Math.floor(size / 2);
const stemY = 4;
for (let y = 0; y < 10; y++) {
  for (let x = -3; x <= 3; x++) {
    const px = stemX + x;
    const py = stemY + y;
    if (px >= 0 && px < size && py >= 0 && py < size) {
      const idx = (py * size + px) * 4;
      const distFromCenter = Math.abs(x) / 3;
      pixels[idx] = Math.floor(30 * (1 - distFromCenter));
      pixels[idx + 1] = Math.floor(160 * (1 - distFromCenter));
      pixels[idx + 2] = Math.floor(30 * (1 - distFromCenter));
      pixels[idx + 3] = 255;
    }
  }
}

const png = createPng(size, size, pixels);
fs.writeFileSync('public/icon.png', png);
console.log('Created icon.png:', png.length, 'bytes');
