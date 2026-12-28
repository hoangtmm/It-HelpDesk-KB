import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

await mkdir('public/icons', {
  recursive: true
});

const svg = `
<svg xmlns="http://www.w3.org/2000/svg"
     width="512"
     height="512"
     viewBox="0 0 512 512">

  <rect
    width="512"
    height="512"
    fill="#2563eb"
  />

  <g
    fill="none"
    stroke="#ffffff"
    stroke-width="26"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <path d="
      M146 270
      V230
      A110 110 0 0 1 366 230
      V270
    "/>

    <rect
      x="126"
      y="244"
      width="64"
      height="96"
      rx="22"
    />

    <rect
      x="322"
      y="244"
      width="64"
      height="96"
      rx="22"
    />

    <path d="
      M354 340
      Q354 384 286 384
    "/>

    <path d="M260 384 H286"/>
  </g>
</svg>
`;

const source = Buffer.from(svg);

await Promise.all([
  sharp(source)
    .resize(192, 192)
    .png()
    .toFile('public/icons/icon-192.png'),

  sharp(source)
    .resize(512, 512)
    .png()
    .toFile('public/icons/icon-512.png'),

  sharp(source)
    .resize(180, 180)
    .png()
    .toFile('public/icons/apple-touch-icon.png')
]);

console.log('[SUCCESS] PWA icons generated');