const form=document.querySelector('#erase'),out=document.querySelector('#receipt'),btn=form.querySelector('button'),refresh=document.querySelector('#track');
try{
 const config=await fetch('/api/auth-config',{cache:'no-store'}).then(r=>r.json());
 if(new URL(config.url).origin!=='https://dwlphvkcmvuroljxcdnq.supabase.co')throw Error();
 const {createClient}=await import('https://esm.sh/@supabase/supabase-js@2');
 const client=createClient(config.url,config.anonKey,{auth:{flowType:'pkce',detectSessionInUrl:false}});
 const {data:{user}}=await client.auth.getUser();
 if(!user)throw Error();
 async function deletionApi(method){
  try{
   const {data:{session}}=await client.auth.getSession();
   if(!user.id||!session?.access_token||session.user?.id!==user.id)return {data:null,error:{code:'401'}};
   const response=await fetch('/api/deletion-request',{method,headers:{Authorization:'Bearer '+session.access_token},cache:'no-store'});
   const body=await response.json();
   return response.ok?{data:body.data,error:null}:{data:null,error:body.error||{code:String(response.status)}};
  }catch{return {data:null,error:{code:'network'}}}
 }
 let busy=false;
 async function run(action){
  if(busy)return;
  busy=true;refresh.disabled=true;btn.disabled=true;
  try{await action()}finally{busy=false;refresh.disabled=false}
 }
 const track=()=>run(async()=>{
  const {data,error}=await deletionApi('GET');
  if(error){out.textContent='Durum alınamadı. Yeniden giriş yapın.';return}
  out.textContent=data?'Başvuru '+data.ticket+' · '+(data.status==='verified'?'Son kontrol':'Alındı')+' · Hedef tarih '+new Date(data.due).toLocaleDateString('tr-TR'):'Bu oturumda bekleyen başvuru bulunamadı.';
  btn.disabled=!!data||user.app_metadata?.rp_fixture!=='delete-preview-v1';
 });
 refresh.onclick=track;
 form.onsubmit=async e=>{
  e.preventDefault();if(btn.disabled)return;
  return run(async()=>{
  const {data,error}=await deletionApi('POST');
  if(error||!data){out.textContent=error?.code==='P0001'?'İstek sınırına ulaştınız. 15 dakika sonra tekrar deneyin.':'Başvuru doğrulanamadı. Son 10 dakika içinde giriş yaptığınızdan emin olun.';return}
  out.textContent='Başvuru alındı. Takip numaranız '+data;
  });
 };
 await track();
}catch{out.textContent='Başvuru ve takip için giriş yapın. E-posta seçeneğini de kullanabilirsiniz.'}
