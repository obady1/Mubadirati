import ZAI from 'z-ai-web-dev-sdk';
import fs from 'fs';
const imgs = ['hero-volunteers','opp-arabic-teaching','opp-digital-skills','opp-elderly-care','opp-food-distribution'];
async function main(){
  const zai = await ZAI.create();
  for(const n of imgs){
    const b64 = fs.readFileSync(`public/images/${n}.jpg`).toString('base64');
    const r = await zai.chat.completions.createVision({messages:[{role:'user',content:[{type:'text',text:'Does this image contain any women or girls (female persons)? Reply ONE line: WOMEN: YES or WOMEN: NO — then one short sentence describing what is shown.'},{type:'image_url',image_url:{url:`data:image/jpeg;base64,${b64}`}}]}],thinking:{type:'disabled'}});
    console.log(`=== ${n} ===\n${r.choices?.[0]?.message?.content}\n`);
  }
}
main().catch(e=>{console.error(e);process.exit(1)});
