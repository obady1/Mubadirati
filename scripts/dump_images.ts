import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();
async function main(){
  const opps = await p.opportunity.findMany({select:{id:true,title:true,imageUrl:true}});
  console.log('OPPORTUNITIES:');
  for(const o of opps) console.log(`  #${o.id} ${o.title} -> ${o.imageUrl}`);
  const inits = await p.initiative.findMany({select:{id:true,title:true,imageUrl:true}});
  console.log('INITIATIVES:');
  for(const i of inits) console.log(`  #${i.id} ${i.title} -> ${i.imageUrl}`);
  const orgs = await p.organization.findMany({select:{id:true,name:true,logoUrl:true}});
  console.log('ORGANIZATIONS:');
  for(const o of orgs) console.log(`  #${o.id} ${o.name} -> ${o.logoUrl}`);
}
main().catch(e=>{console.error(e);process.exit(1)}).finally(()=>p.$disconnect());
