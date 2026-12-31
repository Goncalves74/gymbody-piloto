const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const node=()=>({addEventListener(){},querySelector(){return node()},style:{},classList:{},dataset:{},innerHTML:'',value:'',close(){},showModal(){},closest(){return this},scrollIntoView(){}});const nodes=new Map();
const document={querySelector(q){if(!nodes.has(q))nodes.set(q,node());return nodes.get(q)},querySelectorAll(){return[]},addEventListener(){}};
const ctx=vm.createContext({document,window:{addEventListener(){}},navigator:{onLine:true},localStorage:{getItem(){},setItem(){}},sessionStorage:{getItem(){},setItem(){},removeItem(){}},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},console,Intl,Date,URL,URLSearchParams,crypto:require('node:crypto').webcrypto});
const run=code=>vm.runInContext(code,ctx);
for(const file of ['bjj-video-catalog.js','bjj-video-additions-v76.4.js','bjj-video-additions-v76.4.js'])run(fs.readFileSync('dist/'+file,'utf8'));
run(fs.readFileSync('dist/app.js','utf8').replace(/\nboot\(\)\.catch\([\s\S]*$/,''));
(async()=>{
assert.equal(run('window.GBBjjVideoAdditionsV764.length'),16);assert.equal(run('bjjClips().length'),38);assert.equal(run('new Set(bjjClips().map(v=>v.id)).size'),38);assert.ok(run('window.GBBjjVideoAdditionsV764.every(v=>v.duration===10&&v.reviewFlag&&v.pt&&v.en&&v.es)'));console.log('PASS 38 BJJ videos, additive catalog idempotent, review flags');
run("globalThis.form=null;globalThis.calls=[];modal=(title,fields,submit)=>{form={title,fields,submit}};gbBindCountryFields=()=>{};globalThis.api={rpc:async(name,p)=>{calls.push([name,p]);return 'new-id'}};context=async()=>{};setWorkspaceAfterCreate=(...args)=>{globalThis.workspace=args}");
for(const [country,zone,name] of [['PT','Europe/Lisbon','Associação Águia'],['ES','Europe/Madrid','Peñón Español'],['NL','Europe/Amsterdam','Jiu-Jitsu Één']]){
run("orgSetup('coach')");assert.ok(!run("form.fields.some(f=>f.name==='slug')"));ctx.values={country,name,kind:'training_center',timezone:'wrong',currency:'USD',coach:true};await run("form.submit(values)");let [rpc,payload]=run('calls.at(-1)');assert.equal(rpc,'create_organization_v764');assert.equal(payload.p_country,country);assert.equal(payload.p_timezone,zone);assert.equal(payload.p_currency,'EUR');assert.equal(payload.p_name,name);assert.equal(payload.p_coach,true);assert.equal(run('workspace[1]'),'coach');assert.equal(run('workspace[2]'),'plans');}
console.log('PASS PT ES NL, name accents, automatic IANA/currency, one atomic RPC');
run("orgSetup('organization')");ctx.values={country:'NL',name:'Fictício',kind:'club',timezone:'Europe/Amsterdam',coach:false};await run('form.submit(values)');assert.equal(run('calls.at(-1)[1].p_coach'),false);assert.equal(run('workspace[1]'),'organization');console.log('PASS optional PT profile');
run("orgSetup('organization');context=async()=>{throw Error('offline')}");ctx.values={country:'PT',name:'Fictício',kind:'club',timezone:'Europe/Lisbon',coach:false};let before=run('calls.length');await assert.rejects(run('form.submit(values)'),/foi criada/);await assert.rejects(run('form.submit(values)'),/foi criada/);assert.equal(run('calls.length'),before+1);console.log('PASS refresh failure does not duplicate creation');
for(const [lang,regex] of [['pt-PT',/identificador/],['en-US',/identifier/],['es-ES',/identificador/]]){ctx.lang=lang;run('S.lang=lang');assert.match(run("gbOrgError({code:'23505',message:'organizations_slug_key'})"),regex)}console.log('PASS translated errors PT EN ES');
assert.match(fs.readFileSync('dist/index.html','utf8'),/bjj-video-additions-v76.4.js\?v=76.5/);assert.match(fs.readFileSync('dist/sw.js','utf8'),/bjj-video-additions-v76.4.js\?v=76.5/);console.log('PASS index/cache references');
})().catch(e=>{console.error(e);process.exit(1)});

