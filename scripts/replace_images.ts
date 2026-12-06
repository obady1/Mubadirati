import ZAI from 'z-ai-web-dev-sdk';
import fs from 'fs';

// Replacements: same filenames, no women, professional & public
const jobs: Array<{ name: string; size: string; prompt: string }> = [
  {
    name: 'hero-volunteers',
    size: '1440x720',
    prompt:
      'Wide cinematic photo of a community volunteer charity scene viewed from behind: a group of male volunteers in green t-shirts carrying and packing cardboard donation boxes at an outdoor distribution event, warm golden afternoon light, hopeful and energetic mood, shallow depth of field, professional documentary photography, no faces visible, no women, high quality',
  },
  {
    name: 'opp-arabic-teaching',
    size: '1344x768',
    prompt:
      'Professional photo of an Arabic learning scene: an open Arabic book and a notebook with a fountain pen on a warm wooden desk, soft warm library lighting, a small chalkboard with Arabic letters in the background, still life, no people, education and literacy theme, high quality',
  },
  {
    name: 'opp-digital-skills',
    size: '1344x768',
    prompt:
      'Professional photo of a modern clean desk workspace with a laptop displaying colorful code on screen, a mechanical keyboard, a tablet and a cup of coffee, soft natural window light, tech and digital skills theme, no people, minimalist, high quality',
  },
  {
    name: 'opp-elderly-care',
    size: '1344x768',
    prompt:
      'Close-up professional photo of two hands gently holding an elderly person weathered hand, warm soft lighting, compassion and elderly care theme, only hands visible no faces no people, healthcare and dignity, high quality',
  },
  {
    name: 'opp-food-distribution',
    size: '1344x768',
    prompt:
      'Professional photo of stacked cardboard food donation boxes filled with grocery supplies and staple food packages at a charity distribution warehouse, warm lighting, community aid and food relief theme, no people, high quality',
  },
];

async function main() {
  const zai = await ZAI.create();
  for (const job of jobs) {
    try {
      const resp = await zai.images.generations.create({
        prompt: job.prompt,
        size: job.size as any,
      });
      const b64 = resp.data?.[0]?.base64;
      if (!b64) throw new Error('no base64 returned');
      const buf = Buffer.from(b64, 'base64');
      const outPath = `public/images/${job.name}.jpg`;
      fs.writeFileSync(outPath, buf);
      console.log(`OK  ${job.name}.jpg  (${(buf.length / 1024).toFixed(0)} KB, ${job.size})`);
    } catch (e: any) {
      console.error(`FAIL ${job.name}: ${e.message}`);
    }
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
