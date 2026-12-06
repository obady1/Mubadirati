import ZAI from 'z-ai-web-dev-sdk';
import fs from 'fs';
import path from 'path';

const images = [
  'hero-volunteers',
  'opp-arabic-teaching',
  'opp-beach-cleanup',
  'opp-digital-skills',
  'opp-elderly-care',
  'opp-food-distribution',
  'opp-graphic-designer',
  'init-books-library',
];

async function main() {
  const zai = await ZAI.create();
  for (const name of images) {
    const file = path.resolve(`public/images/${name}.jpg`);
    const buf = fs.readFileSync(file);
    const b64 = buf.toString('base64');
    const url = `data:image/jpeg;base64,${b64}`;
    const resp = await zai.chat.completions.createVision({
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: 'Does this image contain any women or girls (female persons)? Reply in exactly this format on ONE line:\nWOMEN: YES or WOMEN: NO\nPEOPLE: <brief description of people present, or "none">\nSUMMARY: <one short sentence>' },
            { type: 'image_url', image_url: { url } },
          ],
        },
      ],
      thinking: { type: 'disabled' },
    });
    const content = resp.choices?.[0]?.message?.content ?? '(no content)';
    console.log(`=== ${name} ===`);
    console.log(content);
    console.log('');
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
