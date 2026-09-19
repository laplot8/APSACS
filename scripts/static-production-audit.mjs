import fs from 'node:fs';
import path from 'node:path';

const root=process.cwd();
const checks=[];
const check=(name,pass,detail='')=>checks.push({name,pass,detail});
const walk=(dir)=>fs.existsSync(dir)?fs.readdirSync(dir,{withFileTypes:true}).flatMap(entry=>{
  const p=path.join(dir,entry.name);
  return entry.isDirectory()?walk(p):[p];
}):[];
const textFiles=[...walk(path.join(root,'src')),...walk(path.join(root,'backend','src')),...walk(path.join(root,'backend','prisma'))]
  .filter(file=>/\.(ts|tsx|prisma|sql)$/.test(file));
const sourceFiles=textFiles.filter(file=>/\.(ts|tsx)$/.test(file));
const source=sourceFiles.map(file=>fs.readFileSync(file,'utf8')).join('\n');

check('No zero-byte implementation files',sourceFiles.every(file=>fs.statSync(file).size>0));
check('No 501 / Not Implemented handlers',!/\b501\b|Not Implemented|NOT_IMPLEMENTED/i.test(source));
check('No TODO/FIXME/HACK production markers',!/\bTODO\b|\bFIXME\b|\bHACK\b/.test(source));
check('No debug console.log statements',!/console\.log\s*\(/.test(source));
check('No obvious hardcoded secret assignments',!/(?:JWT_SECRET|JWT_REFRESH_SECRET|DATABASE_URL|API_KEY|SMTP_PASS)\s*[:=]\s*['"][^'"]+['"]/i.test(source));

const importMissing=[];
for(const file of sourceFiles.concat([path.join(root,'vite.config.ts'),path.join(root,'vitest.config.ts')]).filter(fs.existsSync)){
  const text=fs.readFileSync(file,'utf8');
  for(const match of text.matchAll(/(?:from\s+|import\s*\(\s*|require\(\s*)['"]([^'"]+)['"]/g)){
    const spec=match[1];
    let base;
    if(spec.startsWith('.')) base=path.resolve(path.dirname(file),spec);
    else if(spec.startsWith('@/')&&file.startsWith(path.join(root,'src'))) base=path.join(root,'src',spec.slice(2));
    else continue;
    const candidates=[base,...['.ts','.tsx','.js','.jsx','.json','.mjs'].map(ext=>base+ext),...['.ts','.tsx','.js','.jsx','.mjs'].map(ext=>path.join(base,'index'+ext))];
    if(!candidates.some(fs.existsSync)) importMissing.push(`${path.relative(root,file)} -> ${spec}`);
  }
}
check('All local/aliased imports resolve',importMissing.length===0,importMissing.join(', '));

const frontendEnv=fs.readFileSync(path.join(root,'.env.example'),'utf8');
for(const key of ['VITE_SITE_URL','VITE_API_URL']) check(`Frontend environment documented: ${key}`,frontendEnv.includes(`${key}=`));
const backendEnv=fs.readFileSync(path.join(root,'backend','.env.example'),'utf8');
for(const key of ['NODE_ENV','PORT','API_PREFIX','DATABASE_URL','JWT_SECRET','JWT_REFRESH_SECRET','JWT_EXPIRES_IN','JWT_REFRESH_EXPIRES_IN','BCRYPT_SALT_ROUNDS','FRONTEND_URLS','RATE_LIMIT_WINDOW_MS','RATE_LIMIT_MAX_REQUESTS','AUTH_RATE_LIMIT_MAX_REQUESTS','UPLOAD_PATH','MAX_FILE_SIZE','ALLOWED_IMAGE_TYPES','ALLOWED_DOC_TYPES','LOG_LEVEL','LOG_FILE_PATH','SEED_ADMIN_EMAIL','SEED_ADMIN_PASSWORD','SEED_ADMIN_NAME','SMTP_HOST','SMTP_PORT','SMTP_USER','SMTP_PASS','EMAIL_FROM']) check(`Backend environment documented: ${key}`,backendEnv.includes(`${key}=`));

const footer=fs.readFileSync(path.join(root,'src','components','layout','Footer.tsx'),'utf8');
const attribution='https://hantalyze.com/?utm_source=aps_kharian&utm_medium=footer&utm_campaign=website_credit&utm_content=hantalyze_attribution';
check('Exact Hantalyze attribution URL preserved',footer.includes(attribution));
const attributionAnchor=(footer.match(/<a[^>]*href=\"https:\/\/hantalyze\.com\/\?utm_source=aps_kharian&amp;utm_medium=footer&amp;utm_campaign=website_credit&amp;utm_content=hantalyze_attribution\"[^>]*>/)||footer.match(/<a[^>]*href=\"https:\/\/hantalyze\.com\/\?utm_source=aps_kharian&ampp?;?utm_medium=footer[\s\S]*?[^>]*>/)||footer.match(/<a[^>]*href=\"https:\/\/hantalyze\.com\/\?utm_source=aps_kharian[^\"]*\"[^>]*>/)||[])[0]||'';
check('Hantalyze attribution uses rel="noopener"',attributionAnchor.includes('rel="noopener"'));
check('Hantalyze attribution does not use noreferrer',!attributionAnchor.includes('noreferrer'));
check('Student developer credit removed',!footer.includes('Designed by Student Developer') && !footer.includes('Class 11 Project'));

const bridge=fs.readFileSync(path.join(root,'src','services','backendStorageBridge.ts'),'utf8');
const sync=fs.readFileSync(path.join(root,'backend','src','controllers','sync.controller.ts'),'utf8');
const syncList=(bridge.match(/const SYNC_KEYS = new Set\(\[([\s\S]*?)\]\);/)||[])[1]||'';
const clientKeys=new Set([...syncList.matchAll(/'([^']+)'/g)].map(m=>m[1]));
const serverKeys=new Set([...sync.matchAll(/case\s+'([^']+)'/g)].map(m=>m[1]));
const missingSync=[...clientKeys].filter(key=>!serverKeys.has(key));
const unusedSync=[...serverKeys].filter(key=>!clientKeys.has(key));
check('Frontend persistence keys have backend persistence handlers',missingSync.length===0,missingSync.join(', '));
check('Backend sync handlers are represented by frontend persistence keys',unusedSync.length===0,unusedSync.join(', '));

const schema=fs.readFileSync(path.join(root,'backend','prisma','schema.prisma'),'utf8');
const migration=fs.readFileSync(path.join(root,'backend','prisma','migrations','20260917233000_final_production','migration.sql'),'utf8');
const models=[...schema.matchAll(/^model\s+(\w+)\s*\{/gm)].map(m=>m[1]);
const missingTables=models.filter(model=>!migration.includes(`CREATE TABLE "${model}"`));
check('Migration contains every Prisma model table',missingTables.length===0,missingTables.join(', '));
const modelBlocks=new Map([...schema.matchAll(/model\s+(\w+)\s*\{([\s\S]*?)\n\}/g)].map(m=>[m[1],m[2]]));
const missingIndexes=[]; const missingUniques=[]; const missingForeignKeys=[];
for(const [model,body] of modelBlocks){
  for(const match of body.matchAll(/@@index\(\[([^\]]+)\]\)/g)){
    const fields=match[1].split(',').map(v=>v.trim()); const name=`${model}_${fields.join('_')}_idx`;
    if(!migration.includes(`CREATE INDEX "${name}"`)) missingIndexes.push(name);
  }
  for(const match of body.matchAll(/@@unique\(\[([^\]]+)\]\)/g)){
    const fields=match[1].split(',').map(v=>v.trim()); const name=`${model}_${fields.join('_')}_key`;
    if(!migration.includes(`CREATE UNIQUE INDEX "${name}"`)) missingUniques.push(name);
  }
  for(const match of body.matchAll(/\w+\s+\w+[^\n]*@relation\(fields:\s*\[([^\]]+)\],\s*references:\s*\[[^\]]+\][^)]*\)/g)){
    for(const field of match[1].split(',').map(v=>v.trim())){ const name=`${model}_${field}_fkey`; if(!migration.includes(name)) missingForeignKeys.push(name); }
  }
}
check('Migration contains every declared Prisma index',missingIndexes.length===0,missingIndexes.join(', '));
check('Migration contains every declared Prisma composite unique',missingUniques.length===0,missingUniques.join(', '));
check('Migration contains every declared Prisma relation foreign key',missingForeignKeys.length===0,missingForeignKeys.join(', '));
check('PostgreSQL datasource preserved',/provider\s*=\s*"postgresql"/.test(schema));
check('Refresh sessions persist hashed tokens',/model RefreshSession[\s\S]*tokenHash\s+String\s+@unique/.test(schema));
check('Password reset challenges are persisted',/model PasswordResetChallenge/.test(schema));
check('Poll vote uniqueness constraint exists',/@@unique\(\[pollId, userId\]\)/.test(schema));
check('Post-like uniqueness constraint exists',/@@unique\(\[postId, userId\]\)/.test(schema));

for(const file of ['SEO_RESEARCH.md','SEO_INDEXABILITY_MAP.md','SEO_KEYWORD_MAP.md','SEO_FINAL_AUDIT.md','public/robots.txt','public/sitemap.xml','src/config/seo.ts','src/components/seo/SeoManager.tsx']) check(`SEO asset exists: ${file}`,fs.existsSync(path.join(root,file))&&fs.statSync(path.join(root,file)).size>0);

const failed=checks.filter(item=>!item.pass);
for(const item of checks) console.log(`${item.pass?'✓':'✗'} ${item.name}${item.detail?` — ${item.detail}`:''}`);
console.log(`\nStatic production audit: ${checks.length-failed.length}/${checks.length} checks passed.`);
if(failed.length) process.exit(1);
