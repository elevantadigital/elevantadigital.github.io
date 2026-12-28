// Website visit counts (Google Analytics). Loaded after the page, on every public page.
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
window.addEventListener('load',()=>{if('requestIdleCallback' in window)requestIdleCallback(startAnalytics,{timeout:2000});else setTimeout(startAnalytics,500);},{once:true});
