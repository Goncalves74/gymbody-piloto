const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const node=()=>({addEventListener(){},querySelector(){return node()},style:{},classList:{},dataset:{},innerHTML:'',value:'',close(){},showModal(){},closest(){return this},scrollIntoView(){}});const nodes=new Map();
const document={querySelector(q){if(!nodes.has(q))nodes.set(q,node());return nodes.get(q)},querySelectorAll(){return[]},addEventListener(){}};
const ctx=vm.createContext({document,window:{addEventListener(){}},navigator:{onLine:true},localStorage:{getItem(){},setItem(){}},sessionStorage:{getItem(){},setItem(){},removeItem(){}},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},console,Intl,Date,URL,URLSearchParams,TextEncoder,Uint8Array,Blob,Map,crypto:require('node:crypto').webcrypto});
vm.runInContext(fs.readFileSync('dist/bjj-video-catalog.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('dist/visual-catalog.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('dist/app.js','utf8').replace(/\nboot\(\)\.catch\([\s\S]*$/,''),ctx);
const run=code=>vm.runInContext(code,ctx);
run(`globalThis.api={user:{id:'u'},session:{access_token:'mock'}};S.org={id:'g'};S.members=[{organization_id:'g',user_id:'u',role:'athlete',active:true}];S.data={athletes:[{id:'a',organization_id:'g',user_id:'u',display_name:'Atleta',status:'active'}]};`);
let n=0;function check(label,fn){fn();n++;console.log('PASS',label)}
ctx.audit=process.env.GB_AUDIT?fs.readFileSync(process.env.GB_AUDIT,'utf8').trim().split('\n').map(JSON.parse):[
{code:'gb_leg01',target_area:'quads, glutes',category:'strength'},
{code:'unknown',category:'strength'},
{code:'gb_arm01',category:'strength',target_area:'biceps'},
{code:'bjj_unknown',sport_code:'jiujitsu',category:'technique'}];
run('S.data.exercises=audit');
check('every exercise produces a visual with honest label, no empty image placeholder',()=>{
 const results=run('audit.map(e=>({code:e.code,html:exPhoto(e),source:exSource(e)}))');
 let actual=0;for(const {code,html,source} of results){
 assert.match(html,/gb-visual-fallback/);assert.match(html,/sem demonstração/);
 assert.doesNotMatch(html,/<small>Sem imagem<\/small>/);
 if(source.photo){actual++;assert.ok(fs.existsSync('dist/'+source.photo),code+': '+source.photo)}
 for(const ref of source.reference)assert.ok(fs.existsSync('dist/'+ref),code+': '+ref);
 }
 console.log(results.length+' exercises; '+actual+' execution references; '+(results.length-actual)+' static illustrations');
 if(process.env.GB_AUDIT){assert.equal(results.length,1397);assert.equal(actual,128);}
});
check('unknown target is not assigned invented muscles',()=>assert.doesNotMatch(run("gbVisualFallback({code:'unknown',category:'strength'})"),/data-region=/));
check('records and exercise tiles render compact visuals',()=>{assert.match(run("gbExerciseCell({exercise_code:'unknown',title:'Teste'})"),/gb-compact/);assert.match(run("performanceExerciseTile({code:'unknown',category:'strength'},'hyrox')"),/gb-visual-fallback/)});
check('new static filter distinct from actual images',()=>{run("exFilters().images='static'");assert.equal(run('exFiltered().every(e=>!exHasImage(e))'),true)});
check('offline cache includes anatomical visual',()=>assert.match(fs.readFileSync('dist/sw.js','utf8'),/media\/anatomy.webp/));
check('all newly associated exact reference paths are present',()=>{for(const entry of Object.values(run('GB_VISUALS')))for(const src of entry.reference||[])assert.ok(fs.existsSync('dist/'+src),src)});
console.log(n+' V76.4 checks passed');
