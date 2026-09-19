import fs from 'node:fs';
import path from 'node:path';

const root=process.cwd();
const checks=[];
const check=(name,pass,detail='')=>checks.push({name,pass,detail});
const walk=(dir)=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(entry=>{
  const p=path.join(dir,entry.name); return entry.isDirectory()?walk(p):[p];
});
const sourceFiles=walk(path.join(root,'src')).filter(f=>/\.(ts|tsx)$/.test(f));
const source=sourceFiles.map(f=>fs.readFileSync(f,'utf8')).join('\n');
check('No zero byte implementation files', sourceFiles.every(f=>fs.statSync(f).size>0));
check('No 501 production handlers', !/\b501\b|Not Implemented|NOT_IMPLEMENTED/i.test(source));
check('No TODO/FIXME implementation markers', !/\bTODO\b|\bFIXME\b/.test(source));

const routeFiles=walk(path.join(root,'src','routes')).filter(f=>f.endsWith('.ts'));
let missingImports=[];
for(const file of sourceFiles){
  const text=fs.readFileSync(file,'utf8');
  for(const m of text.matchAll(/from\s+['"](\.{1,2}\/[^'"]+)['"]/g)){
    const base=path.resolve(path.dirname(file),m[1]);
    const candidates=['.ts','.tsx','.js'].map(ext=>base+ext).concat([path.join(base,'index.ts')]);
    if(!candidates.some(fs.existsSync)) missingImports.push(`${path.relative(root,file)} -> ${m[1]}`);
  }
}
check('Relative imports resolve',missingImports.length===0,missingImports.join(', '));
check('All feature route modules are nonempty',routeFiles.every(f=>fs.statSync(f).size>20));

const schema=fs.readFileSync(path.join(root,'prisma/schema.prisma'),'utf8');
const migration=fs.readFileSync(path.join(root,'prisma/migrations/20260917233000_final_production/migration.sql'),'utf8');
const models=[...schema.matchAll(/^model\s+(\w+)\s*\{/gm)].map(m=>m[1]);
const missingTables=models.filter(model=>!migration.includes(`CREATE TABLE "${model}"`));
check('Initial migration covers every Prisma model',missingTables.length===0,missingTables.join(', '));
check('Refresh sessions persisted',/model RefreshSession/.test(schema)&&/tokenHash\s+String/.test(schema));
check('Password reset challenges persisted',/model PasswordResetChallenge/.test(schema));
check('Poll vote uniqueness enforced',/@@unique\(\[pollId, userId\]\)/.test(schema));
check('Post likes uniqueness enforced',/@@unique\(\[postId, userId\]\)/.test(schema));

const env=fs.readFileSync(path.join(root,'.env.example'),'utf8');
for(const key of ['DATABASE_URL','JWT_SECRET','JWT_REFRESH_SECRET','FRONTEND_URLS']) check(`Environment documented: ${key}`,env.includes(`${key}=`));

const failed=checks.filter(c=>!c.pass);
for(const c of checks) console.log(`${c.pass?'✓':'✗'} ${c.name}${c.detail?` — ${c.detail}`:''}`);
console.log(`\nBackend production checks: ${checks.length-failed.length}/${checks.length} passed.`);
if(failed.length) process.exit(1);
