// The form lives on elevantaweb.com; requests are saved in Elevanta Studio.
const STUDIO='https://elevanta-private-studio.elevantadigital-business.workers.dev';
const form=document.getElementById('intake'), status=document.getElementById('status');
const button=form.querySelector('button'), booking=document.getElementById('book');
let token='', widget;
const say=text=>{status.textContent=text;};
async function start(){
  const response=await fetch(STUDIO+'/api/consultation-intake',{cache:'no-store'});
  const config=await response.json();
  if(!config.ready)throw Error('The consultation form is temporarily unavailable.');
  const script=document.createElement('script');
  script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  await new Promise((resolve,reject)=>{
    script.onload=resolve;
    script.onerror=()=>reject(Error('Verification could not load.'));
    document.head.append(script);
  });
  form.hidden=false;
  widget=globalThis.turnstile.render('#challenge',{
    sitekey:config.sitekey,action:'consultation',
    callback:value=>{token=value;button.disabled=false;},
    'expired-callback':()=>{token='';button.disabled=true;},
    'error-callback':()=>{token='';button.disabled=true;say('Reload the page to retry verification.');}
  });
  say('');
}
form.onsubmit=async event=>{
  event.preventDefault();
  if(!token||button.disabled)return;
  button.disabled=true;
  say('Saving your request…');
  try{
    const data=Object.fromEntries(new FormData(form));
    data.token=token;
    data.source=new URL(location.href).searchParams.get('utm_campaign')||'';
    const response=await fetch(STUDIO+'/api/consultation-intake',{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(20000)
    });
    const result=await response.json();
    if(!response.ok)throw Error(result.user_message||result.error||'Your request could not be saved.');
    form.hidden=true;
    say(result.booking?'Request received. Choose a time below and use the same email when booking.':'Request received. Elevanta Digital will review your project details.');
    if(result.booking){booking.href=result.booking;booking.hidden=false;booking.focus();}
  }catch(error){
    say(error.message);
    token='';
    globalThis.turnstile.reset(widget);
  }
};
start().catch(error=>say(error.message));
