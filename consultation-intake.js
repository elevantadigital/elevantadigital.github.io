// The form lives on elevantaweb.com; requests are saved in Elevanta Studio.
const STUDIO='https://elevanta-private-studio.elevantadigital-business.workers.dev';
const form=document.getElementById('intake'), status=document.getElementById('status');
const button=form.querySelector('button'), booking=document.getElementById('book');
let token='', widget, wait;
const say=(text,wrong=false)=>{status.textContent=text;status.classList.toggle('wrong',wrong);};
// Messages sit right above the button. Once the form is gone they stay on the page by themselves.
const closeForm=()=>{form.after(status);form.hidden=true;};
// When something goes wrong, a visitor always gets another way to reach us.
const sayEmail=text=>{const a=document.createElement('a');a.href='mailto:hello@elevantaweb.com';a.textContent='hello@elevantaweb.com';status.replaceChildren(text+' ',a,'.');status.classList.add('wrong');};
async function start(){
  // Load the security check and the Studio settings at the same time, while the visitor types.
  const turnstileReady=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async=true;
    script.onload=resolve;
    script.onerror=()=>reject(Error('Verification could not load.'));
    document.head.append(script);
  });
  const configReady=fetch(STUDIO+'/api/consultation-intake',{cache:'no-store'}).then(r=>r.json());
  const [config]=await Promise.all([configReady,turnstileReady]);
  if(!config.ready){closeForm();throw Error('The consultation form is temporarily unavailable. Please email hello@elevantaweb.com.');}
  // The button waits for the security check. Say so, and offer email if it takes long.
  const slow=()=>{clearTimeout(wait);wait=setTimeout(()=>{if(!token)sayEmail('The security check is taking longer than usual. Give it a moment, reload the page, or email us at');},12000);};
  widget=globalThis.turnstile.render('#challenge',{
    sitekey:config.sitekey,action:'consultation',theme:'light',size:'flexible',
    callback:value=>{clearTimeout(wait);token=value;button.disabled=false;say('');},
    'before-interactive-callback':()=>{clearTimeout(wait);say('One quick check above, then you can continue.');},
    'after-interactive-callback':()=>{if(!token)slow();},
    'expired-callback':()=>{token='';button.disabled=true;say('Refreshing the security check…');slow();},
    'error-callback':()=>{clearTimeout(wait);token='';button.disabled=true;sayEmail('The security check did not finish. Reload the page to try again, or email us at');}
  });
  if(!token)slow();
}
form.onsubmit=async event=>{
  event.preventDefault();
  if(!token||button.disabled)return;
  // A field with only spaces looks filled in. Point to it instead of sending it.
  const empty=[...form.querySelectorAll('[required]')].find(field=>!field.value.trim());
  if(empty){say('Please fill in “'+empty.closest('label').firstChild.textContent.trim()+'”.',true);empty.focus();return;}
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
    closeForm();
    // Counts one request in Google Analytics. Nothing the visitor typed is included.
    window.gtag?.('event','generate_lead');
    say(result.booking?'Request received. Choose a time below and use the same email when booking.':'Request received. Elevanta Digital will review your project details.');
    if(result.booking){booking.href=result.booking;booking.hidden=false;booking.focus();}
  }catch(error){
    if(error.name==='TypeError'||error.name==='TimeoutError'||error.name==='SyntaxError')sayEmail('That did not go through. Please try again in a minute, or email us at');
    else say(error.message,true);
    token='';
    globalThis.turnstile.reset(widget);
  }
};
start().catch(()=>sayEmail('This form could not load right now. Reload the page to try again, or email us at'));
