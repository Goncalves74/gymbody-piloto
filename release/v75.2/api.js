'use strict';
/* The client never possesses administrative or service_role credentials. The database enforces RLS. */
const SB_URL='https://prgzvzvcuowtzanftfqg.supabase.co';
const SB_KEY='sb_publishable_spGr5OK9-ohwIdWlQjYO9A_lS7SQBuB';
const SESSION_KEY='gymbody74.session';
/* Compute the app root from the hosted document, including a deployment subdirectory. Supabase must allowlist the published HTTPS URL. */
const AUTH_RETURN=new URL('./',document.baseURI).href;
/* Only verify the original single-use email link at our configured Supabase project. Never navigate to arbitrary pasted URLs. */
function parseEmailLink(raw){
 let u;try{u=new URL(String(raw).trim())}catch{throw Error('Copia a hiperligação completa do email original.')}
 const t=u.searchParams.get('type'),token=u.searchParams.get('token')||u.searchParams.get('token_hash');
 if(u.origin!==SB_URL||u.pathname!=='/auth/v1/verify'||u.username||u.password||!['recovery','signup','email'].includes(t)||!token||!(/^[a-zA-Z0-9._~-]{20,512}$/.test(token)))throw Error('Link inválido. Solicita um novo email e copia a hiperligação original sem a abrir.');
 return {token_hash:token,type:t};
}
const api={
 session:null, user:null, refreshing:null,recoveryMode:false,callbackType:null,callbackError:null,
 restore(){
  this.callbackType=null;this.callbackError=null;this.recoveryMode=false;
  try{const s=JSON.parse(sessionStorage.getItem(SESSION_KEY)||'null');this.session=s&&typeof s.access_token==='string'?s:null;}catch{this.session=null}
  const hash=new URLSearchParams(location.hash.slice(1)),query=new URLSearchParams(location.search);
  const get=k=>hash.get(k)||query.get(k);
  if(get('error')||get('error_code')){
   this.callbackError=get('error_code')==='otp_expired'?'O link expirou ou já foi utilizado. Se confirmaste o email, entra com a tua palavra-passe. Caso contrário, pede um novo email.':'O link não pôde ser validado. Entra normalmente ou pede um novo email.';
  }else if(hash.has('access_token')&&hash.has('refresh_token')){
   this.callbackType=hash.get('type')||'signup';this.recoveryMode=this.callbackType==='recovery';
   this.store({access_token:hash.get('access_token'),refresh_token:hash.get('refresh_token'),expires_at:Math.floor(Date.now()/1000)+Number(hash.get('expires_in')||3600)});
  }else if(query.has('code')){
   this.callbackError='A sessão não foi restaurada neste navegador. Se o email já foi confirmado, entra com a tua palavra-passe.';
  }
  if(this.callbackType||this.callbackError){
   for(const k of ['access_token','refresh_token','expires_at','expires_in','token_type','type','error','error_code','error_description','code'])query.delete(k);
   try{history.replaceState(null,'',location.pathname+(query.toString()?'?'+query.toString():''))}catch{}
  }
 },
 store(s){this.session=s&&s.access_token?{access_token:s.access_token,refresh_token:s.refresh_token,expires_at:s.expires_at||Math.floor(Date.now()/1000)+Number(s.expires_in||3600)}:null;try{if(this.session)sessionStorage.setItem(SESSION_KEY,JSON.stringify(this.session));else sessionStorage.removeItem(SESSION_KEY)}catch{}},
 async refresh(){if(!this.session?.refresh_token)throw Error('Sessão expirada. Entra novamente.');if(this.refreshing)return this.refreshing;this.refreshing=(async()=>{try{const j=await this.request('/auth/v1/token?grant_type=refresh_token',{method:'POST',data:{refresh_token:this.session.refresh_token},auth:false});this.store(j)}catch(e){if(e.status===400||e.status===401){this.store(null);this.user=null}throw e}finally{this.refreshing=null}})();return this.refreshing},
 async request(path,{method='GET',data,auth=true,headers={},retry=true}={}){if(auth){if(!this.session)throw Error('Autenticação necessária');if(this.session.expires_at<Date.now()/1000+30)await this.refresh()}
 const options={method,headers:{apikey:SB_KEY,...(auth?{Authorization:'Bearer '+this.session.access_token}:{}),...headers},cache:'no-store'};
 if(data!==undefined){if(data instanceof Blob){options.body=data;options.headers['Content-Type']=data.type||'application/octet-stream'}else{options.body=JSON.stringify(data);options.headers['Content-Type']='application/json'}}
 const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),20000);let r;try{r=await fetch(SB_URL+path,{...options,signal:controller.signal})}catch(e){if(e.name==='AbortError')throw Error('A ligação ao Supabase demorou demasiado. Tenta novamente.');throw e}finally{clearTimeout(timeout)};
 if(r.status===401&&auth&&retry){await this.refresh();return this.request(path,{method,data,auth,headers,retry:false})}
 const raw=await r.text();let j=null;try{j=raw?JSON.parse(raw):null}catch{j=raw}
 if(!r.ok){const e=Error(j?.message||j?.msg||j?.error_description||j?.error||('HTTP '+r.status));e.status=r.status;e.code=j?.code;throw e;}return j;},
 async signIn(email,password){const s=await this.request('/auth/v1/token?grant_type=password',{method:'POST',data:{email,password},auth:false});this.store(s);return this.identity()},
 async signUp(email,password,name){const s=await this.request('/auth/v1/signup?redirect_to='+encodeURIComponent(AUTH_RETURN),{method:'POST',data:{email,password,data:{display_name:name}},auth:false});if(s.access_token){this.store(s);await this.identity();return true}return false},
 async identity(){this.user=await this.request('/auth/v1/user');return this.user},
 async logout(){try{if(this.session)await this.request('/auth/v1/logout',{method:'POST'})}finally{this.store(null);this.user=null}},
 async resendConfirmation(email){return this.request('/auth/v1/resend?redirect_to='+encodeURIComponent(AUTH_RETURN),{method:'POST',data:{type:'signup',email},auth:false})},
 async recovery(email){return this.request('/auth/v1/recover?redirect_to='+encodeURIComponent(AUTH_RETURN),{method:'POST',data:{email},auth:false})},
 async verifyEmailLink(raw){const data=parseEmailLink(raw);let s;try{s=await this.request('/auth/v1/verify',{method:'POST',data,auth:false})}catch(e){if(e.status===400||e.status===403||e.status===422)throw Error('O link é inválido, expirou ou já foi utilizado. Solicita um novo email e copia o link sem o abrir.');throw e}if(!s?.access_token||!s?.refresh_token)throw Error('A confirmação não devolveu uma sessão. Solicita um novo email.');this.store(s);try{await this.identity()}catch(e){this.store(null);this.user=null;throw e}this.callbackType=data.type;this.recoveryMode=data.type==='recovery';return data.type},
 async changePassword(password){return this.request('/auth/v1/user',{method:'PUT',data:{password}})},
 async select(table,params={}){const query=new URLSearchParams({select:'*',...params});return await this.request('/rest/v1/'+table+'?'+query)||[]},
 async insert(table,data,returning=true){const x=await this.request('/rest/v1/'+table,{method:'POST',data,headers:{Prefer:returning?'return=representation':'return=minimal'}});return Array.isArray(x)&&!Array.isArray(data)?x[0]:x},
 async patch(table,filters,data){return this.request('/rest/v1/'+table+'?'+new URLSearchParams(filters),{method:'PATCH',data,headers:{Prefer:'return=minimal'}})},
 async patchOne(table,filters,data){const rows=await this.request('/rest/v1/'+table+'?'+new URLSearchParams(filters),{method:'PATCH',data,headers:{Prefer:'return=representation'}});if(!Array.isArray(rows)||rows.length!==1)throw Error('A alteração não foi confirmada. Verifica as permissões e tenta novamente.');return rows[0]},
 async remove(table,filters){return this.request('/rest/v1/'+table+'?'+new URLSearchParams(filters),{method:'DELETE',headers:{Prefer:'return=minimal'}})},
 async rpc(name,data){return this.request('/rest/v1/rpc/'+name,{method:'POST',data})},
 async upload(bucket,key,file){if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5242880)throw Error('Imagem JPG, PNG ou WEBP até 5 MB.');return this.request('/storage/v1/object/'+bucket+'/'+key.split('/').map(encodeURIComponent).join('/'),{method:'POST',data:file,headers:{'x-upsert':'false'}})},
 async signed(bucket,key){const j=await this.request('/storage/v1/object/sign/'+bucket+'/'+key.split('/').map(encodeURIComponent).join('/'),{method:'POST',data:{expiresIn:120}});const path=j.signedURL||j.signedUrl;if(!path)throw Error('Imagem indisponível');return path.startsWith('http')?path:SB_URL+'/storage/v1'+path}
};
