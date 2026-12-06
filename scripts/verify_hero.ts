import ZAI from 'z-ai-web-dev-sdk';
import fs from 'fs';
async function main(){
  const zai = await ZAI.create();
  const b64 = fs.readFileSync('public/images/hero-volunteers.jpg').toString('base64');
  const r = await zai.chat.completions.createVision({messages:[{role:'user',content:[{type:'text',text:'Does this image contain any women or girls? Reply ONE line: WOMEN: YES or WOMEN: NO — then describe what is shown.'},{type:'image_url',image_url:{url:`data:image/jpeg;base64,${b64}`}}]}],thinking:{type:'disabled'}});
  console.log(r.choices?.[0]?.message?.content);
}
main().catch(e=>{console.error(e);process.exit(1)});
