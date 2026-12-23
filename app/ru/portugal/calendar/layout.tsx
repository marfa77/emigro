import { SiteFooter, SiteHeader } from "@/components/SiteLayout";

/**
 * Runs while the HTML is parsing, before Next.js can drop the Telegram hash.
 * iOS only fills initData if telegram-web-app.js is already on the page.
 * The site nav stays on the public web.
 */
const TG_APP_BOOT = `(function(){try{try{var a=new URLSearchParams(location.search).get("auth");if(a)sessionStorage.setItem("emigro-bot-auth",a);}catch(e){}function fromHash(){var h=location.hash.replace(/^#/,"");if(!h)return "";var bits=h.split("&");for(var i=0;i<bits.length;i++){var p=bits[i].indexOf("=");if(p<0)continue;var k="";try{k=decodeURIComponent(bits[i].slice(0,p));}catch(e){continue;}if(k!=="tgWebAppData")continue;try{return decodeURIComponent(bits[i].slice(p+1));}catch(e){return "";}}return "";}function read(){var d="";try{d=(window.Telegram&&window.Telegram.WebApp&&window.Telegram.WebApp.initData)||"";}catch(e){}if(!d)d=fromHash();if(d){try{sessionStorage.setItem("emigro-tg-init",d);}catch(e){}}return d;}function arm(){var data=read();var tg=/[?&]app=1(?:&|$)/.test(location.search)||/Telegram/i.test(navigator.userAgent)||!!window.TelegramWebviewProxy||!!data;if(!tg)return false;document.documentElement.classList.add("tg-calendar");document.cookie="emigro_cal_app=1; Path=/; Max-Age=31536000; SameSite=Lax";if(!/[?&]app=1(?:&|$)/.test(location.search)){var once="";try{once=sessionStorage.getItem("emigro-app-redirect")||"";}catch(e){}if(once!=="1"){try{sessionStorage.setItem("emigro-app-redirect","1");}catch(e){}var u=new URL(location.href);u.searchParams.set("app","1");location.replace(u.pathname+u.search+u.hash);}}return true;}if(!arm()){var n=0;var timer=setInterval(function(){n+=1;if(arm()||n>80)clearInterval(timer);},120);}else{var n2=0;var timer2=setInterval(function(){n2+=1;if(read()||n2>80)clearInterval(timer2);},120);}}catch(e){}})();`;

export default function PortugalCalendarLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: TG_APP_BOOT }} />
      <SiteHeader />
      {children}
      <SiteFooter />
    </>
  );
}
