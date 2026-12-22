// アイコン・スプラッシュを依存なしで生成する(すべて自作の図形)。
import { writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';

const out = (path) => new URL(`../${path}`, import.meta.url);

function png(width, height, pixel) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) raw.set(pixel(x, y), y * (width * 4 + 1) + 1 + x * 4);
  }
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const head = Buffer.alloc(4);
    const tail = Buffer.alloc(4);
    head.writeUInt32BE(data.length);
    tail.writeUInt32BE(crc32(body));
    return Buffer.concat([head, body, tail]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const BLUE = [29, 78, 216];
const WHITE = [255, 255, 255];
const ORANGE = [251, 146, 60];
const clamp = (v) => Math.max(0, Math.min(1, v));
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const box = (x, y, halfW, halfH, r) => {
  const dx = Math.abs(x) - halfW + r;
  const dy = Math.abs(y) - halfH + r;
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
};

/** 中央に「+」と、押した指を表す円。scale はキャンバスに対するマークの大きさ。 */
function mark(width, height, scale, { background, plus, dot }) {
  const unit = Math.min(width, height) * scale;
  return (px, py) => {
    const x = (px - width / 2) / unit;
    const y = (py - height / 2) / unit;
    const cover = (d) => clamp(0.5 - d * unit);
    const cross = cover(Math.min(box(x + 0.06, y + 0.06, 0.34, 0.085, 0.08), box(x + 0.06, y + 0.06, 0.085, 0.34, 0.08)));
    const ring = cover(Math.hypot(x - 0.25, y - 0.25) - 0.19);
    const gap = cover(Math.hypot(x - 0.25, y - 0.25) - 0.235);
    let rgb = background ?? plus;
    let alpha = background ? 1 : cross * (1 - gap);
    if (background) rgb = mix(rgb, plus, cross * (1 - gap));
    if (ring > 0) {
      rgb = alpha === 0 ? dot : mix(rgb, dot, ring);
      alpha = Math.max(alpha, ring);
    }
    return [...rgb, Math.round(alpha * 255)];
  };
}

const save = (path, w, h, scale, colors) => writeFileSync(out(path), png(w, h, mark(w, h, scale, colors)));
save('assets/icon.png', 1024, 1024, 0.9, { background: BLUE, plus: WHITE, dot: ORANGE });
save('assets/adaptive-icon.png', 1024, 1024, 0.6, { plus: WHITE, dot: ORANGE });
save('assets/monochrome-icon.png', 1024, 1024, 0.6, { plus: WHITE, dot: WHITE });
save('assets/splash-icon.png', 1024, 1024, 0.9, { plus: BLUE, dot: ORANGE });
save('docs/store/icon-512.png', 512, 512, 0.9, { background: BLUE, plus: WHITE, dot: ORANGE });
save('docs/store/feature-graphic-1024x500.png', 1024, 500, 0.85, { background: BLUE, plus: WHITE, dot: ORANGE });

console.log('assets generated');
