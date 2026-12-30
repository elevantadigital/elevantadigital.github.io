// Website visit counts (Google Analytics), on every public page.
// Only the fact that a form was sent is counted, never what was typed.
window.dataLayer=window.dataLayer||[];
function gtag(){dataLayer.push(arguments);}
let analyticsStarted=false;
function startAnalytics(){
 if(analyticsStarted)return;
 analyticsStarted=true;
 gtag('js',new Date());
 gtag('config','G-VZJ5V97M3W');
 const script=document.createElement('script');
 script.async=true;
 script.src='https://www.googletagmanager.com/gtag/js?id=G-VZJ5V97M3W';
 document.head.appendChild(script);
}
// Google's script keeps a phone busy for a moment, so it waits for the first touch, scroll or key.
// Someone who only reads is still counted after 8 seconds.
const visitorSigns=['pointerdown','touchstart','keydown','scroll','mousemove'];
function visitorIsHere(){for(const sign of visitorSigns)removeEventListener(sign,visitorIsHere);startAnalytics();}
for(const sign of visitorSigns)addEventListener(sign,visitorIsHere,{passive:true});
window.addEventListener('load',()=>setTimeout(visitorIsHere,8000),{once:true});
