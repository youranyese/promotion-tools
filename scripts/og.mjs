import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="glow" cx="80%" cy="10%" r="60%">
      <stop offset="0%" stop-color="#2dd4bf" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#2dd4bf" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#0b1f22"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <rect x="0" y="0" width="1200" height="8" fill="#2dd4bf"/>

  <g transform="translate(72,64)">
    <rect width="44" height="44" rx="12" fill="#2dd4bf"/>
    <path d="M28 8 L12 28 h10 l-3 14 16-22 h-10 z" fill="#04211f"/>
    <text x="60" y="31" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="bold" fill="#e9f1f2">PowerCalc</text>
  </g>

  <text x="72" y="228" font-family="Arial, Helvetica, sans-serif" font-size="72" font-weight="bold" fill="#e9f1f2">Power &amp; battery</text>
  <text x="72" y="308" font-family="Arial, Helvetica, sans-serif" font-size="72" font-weight="bold" fill="#e9f1f2">runtime calculator</text>
  <text x="72" y="366" font-family="Arial, Helvetica, sans-serif" font-size="26" fill="#9fb6bb">Duty cycle, startup surge, inverter and temperature losses — all accounted for.</text>

  <g font-family="Arial, Helvetica, sans-serif">
    <rect x="72" y="418" width="322" height="112" rx="16" fill="#10292d" stroke="#2a4449"/>
    <text x="98" y="456" font-size="20" fill="#9fb6bb">1 kWh LiFePO&#8324;</text>
    <text x="98" y="504" font-size="40" font-weight="bold" fill="#e9f1f2">17.6 h</text>

    <rect x="414" y="418" width="322" height="112" rx="16" fill="#10292d" stroke="#2a4449"/>
    <text x="440" y="456" font-size="20" fill="#9fb6bb">Fridge average</text>
    <text x="440" y="504" font-size="40" font-weight="bold" fill="#e9f1f2">45 W</text>

    <rect x="756" y="418" width="372" height="112" rx="16" fill="#10292d" stroke="#2a4449"/>
    <text x="782" y="456" font-size="20" fill="#9fb6bb">Surge check</text>
    <text x="782" y="504" font-size="40" font-weight="bold" fill="#fca5a5">2,315 W</text>
  </g>

  <text x="72" y="584" font-family="Arial, Helvetica, sans-serif" font-size="24" fill="#2dd4bf">powercalc.youranyese.workers.dev · free · no signup</text>
</svg>`;

await mkdir('public', { recursive: true });
const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
await writeFile('public/og.png', png);
console.log(`public/og.png written: ${png.length} bytes`);
