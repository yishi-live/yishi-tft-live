(()=>{function o(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function v(t,e=1){let a=Number(t);return Number.isFinite(a)?`${(a*100).toFixed(e)}%`:"—"}function et(t,e=1){let a=Number(t);if(!Number.isFinite(a))return"—";let s=(a*100).toFixed(e);return`${a>0?"+":""}${s}%`}function x(t,e=2){let a=Number(t);return!Number.isFinite(a)||a<=0?"—":a.toFixed(e)}function X(t){let e=Number(t);if(!Number.isFinite(e))return"—";if(e>=1e8)return`${(e/1e8).toFixed(2)}亿`;if(e>=1e4){let a=e/1e4;return`${a>=100?a.toFixed(0):a>=10?a.toFixed(1):a.toFixed(2)}万`}return Math.round(e).toLocaleString("zh-CN")}function ht(t,e=2){let a=Number(t);return Number.isFinite(a)?`${a>0?"+":""}${a.toFixed(e)}`:"—"}function z(t){let e=Number(t);if(!Number.isFinite(e)||e<=0)return"—";try{return new Intl.DateTimeFormat("zh-CN",{hour:"2-digit",minute:"2-digit",hour12:!1}).format(new Date(e))}catch{return"—"}}var at={completed:"成装",special:"特殊",emblem:"纹章",component:"散件"},Oe=["completed","special","emblem","component"],va={1:"1 费",2:"2 费",3:"3 费",4:"4 费",5:"5 费"};function U(t,e,a){return Math.min(a,Math.max(e,t))}function _t(t,e=null){try{let a=localStorage.getItem(t);return a==null?e:JSON.parse(a)}catch{return e}}function Ut(t,e){try{return localStorage.setItem(t,JSON.stringify(e)),!0}catch{return!1}}function N(t=8){try{typeof navigator<"u"&&typeof navigator.vibrate=="function"&&navigator.vibrate(t)}catch{}}var ne="yishi:v1:",ft={prefs:`${ne}prefs`,favorites:`${ne}favorites`,compare:`${ne}compare`,catalog:`${ne}catalog`,metaCache:`${ne}meta-cache`},$a={days:3,rank:"platinum",autoRefresh:!0,haptics:!0,heroSort:"score",updateStartupPrompt:!0};function je(t){let e=t&&typeof t=="object"?t:{};return{days:[1,3,7].includes(Number(e.days))?Number(e.days):$a.days,rank:["all","platinum","diamond","master"].includes(e.rank)?e.rank:$a.rank,autoRefresh:e.autoRefresh!==!1,haptics:e.haptics!==!1,heroSort:["score","win","top4","pick","avg","rising"].includes(e.heroSort)?e.heroSort:"score",updateStartupPrompt:e.updateStartupPrompt!==!1}}function un(){let t=_t(ft.favorites,null);return{units:Array.isArray(t?.units)?[...new Set(t.units.filter(e=>typeof e=="string"))]:[],comps:Array.isArray(t?.comps)?[...new Set(t.comps.filter(e=>typeof e=="string"))]:[]}}function mn(){let t=_t(ft.compare,[]);return Array.isArray(t)?[...new Set(t.filter(e=>typeof e=="string"))].slice(0,3):[]}var n={catalog:null,championById:new Map,itemById:new Map,traitById:new Map,traitByName:new Map,championsByTrait:new Map,filters:null,status:null,defaults:{days:3,rank:"platinum"},filter:{days:3,rank:"platinum"},snapshot:null,metaByKey:new Map,metaAccess:new Map,metaLoading:!1,metaError:null,route:{name:"home",path:"/home",params:{},key:"home"},favorites:un(),compare:mn(),prefs:je(_t(ft.prefs,{})),online:typeof navigator>"u"?!0:navigator.onLine!==!1,sseConnected:!1,installPrompt:null,pendingUpdate:!1,swReady:!1,standalone:!1,catalogSource:"network",ui:{heroQuery:"",heroCost:0,heroSort:"score",heroLimit:15,compQuery:"",compSort:"score",compLimit:10,itemTab:"items",itemQuery:"",itemCategory:"completed",itemSort:"score",itemLimit:12,traitQuery:"",traitKind:"regular",traitSort:"score",traitLimit:12,meFavTab:"units",comparePickerQuery:"",lastListRefresh:0}};n.filter={days:n.prefs.days,rank:n.prefs.rank};n.ui.heroSort=n.prefs.heroSort;function wt(t={}){return n.prefs=je({...n.prefs,...t}),t.days!=null&&(n.filter.days=n.prefs.days),t.rank!=null&&(n.filter.rank=n.prefs.rank),Ut(ft.prefs,n.prefs),n.prefs}function _(t=n.filter.days,e=n.filter.rank){return`${t}-${e}`}function $e(t){n.catalog=t,n.championById=new Map,n.itemById=new Map,n.traitById=new Map,n.traitByName=new Map,n.championsByTrait=new Map;for(let e of t.champions||[]){n.championById.set(e.id,e);for(let a of e.traitIds||[])n.championsByTrait.has(a)||n.championsByTrait.set(a,[]),n.championsByTrait.get(a).push(e.id)}for(let e of t.items||[])n.itemById.set(e.id,e);for(let e of t.traits||[])n.traitById.set(e.id,e),n.traitByName.set(e.name,e);n.favorites.units=n.favorites.units.filter(e=>n.championById.has(e)),n.favorites.comps=n.favorites.comps.filter(e=>typeof e=="string"),n.compare=n.compare.filter(e=>n.championById.has(e)),ya(),ve()}function ga(){let t=_t(ft.catalog,null);return t&&Array.isArray(t.champions)?t:null}function ze(t){Ut(ft.catalog,t)}function ya(){Ut(ft.favorites,n.favorites)}function ve(){Ut(ft.compare,n.compare)}function Ot(t,e){return!!n.favorites[t]?.includes(e)}function ge(t,e){if(!Array.isArray(n.favorites[t]))return!1;let a=n.favorites[t],s=a.indexOf(e),i;return s>=0?(a.splice(s,1),i=!1):(a.unshift(e),i=!0),ya(),i}function ie(t){if(!n.championById.has(t))return{added:!1,reason:"missing"};let e=n.compare.indexOf(t);return e>=0?(n.compare.splice(e,1),ve(),{added:!1,removed:!0,count:n.compare.length}):n.compare.length>=3?{added:!1,reason:"full",count:n.compare.length}:(n.compare.push(t),ve(),{added:!0,count:n.compare.length})}function ye(t){n.compare=n.compare.filter(e=>e!==t),ve()}function hn(){let t=[...n.metaByKey.entries()];t.sort((e,a)=>(n.metaAccess.get(a[0])||0)-(n.metaAccess.get(e[0])||0));for(let[e]of t.slice(3))n.metaByKey.delete(e),n.metaAccess.delete(e);return Object.fromEntries(t.slice(0,3))}function wa(){let t=_t(ft.metaCache,null);if(!t||typeof t!="object")return;let e=Date.now();for(let[a,s]of Object.entries(t))s&&Array.isArray(s.units)&&s.filter?.key===a&&(n.metaByKey.set(a,{...s,stale:!!s.stale,offlineCache:!0}),n.metaAccess.set(a,e-1))}function fn(t){n.metaAccess.set(t,Date.now())}function jt(t){let e=n.metaByKey.get(t)||null;return e&&fn(t),e}function At(t,{persist:e=!0}={}){if(!t?.filter?.key)return;let a=t.filter.key;if(n.metaByKey.set(a,t),n.metaAccess.set(a,Date.now()),e){let s=hn();Ut(ft.metaCache,s)}}function ka(){try{for(let t of Object.keys(localStorage))(t.startsWith("yishi:")||t.startsWith("tft-live"))&&localStorage.removeItem(t)}catch{}n.favorites={units:[],comps:[]},n.compare=[],n.metaByKey.clear(),n.metaAccess.clear(),n.prefs=je({}),n.filter={days:n.prefs.days,rank:n.prefs.rank},n.ui.heroSort=n.prefs.heroSort}function zt(){let t=n.snapshot;if(t?.filter&&t.filter.days===n.filter.days&&t.filter.rank===n.filter.rank)return{days:t.filter.daysLabel,rank:t.filter.rankLabel,text:`${t.filter.rankLabel} · ${t.filter.daysLabel}`};let e=n.filters?.days?.find(s=>s.id===n.filter.days),a=n.filters?.ranks?.find(s=>s.id===n.filter.rank);return{days:e?.label||`近 ${n.filter.days} 天`,rank:a?.label||n.filter.rank,text:`${a?.label||n.filter.rank} · ${e?.label||`近 ${n.filter.days} 天`}`}}function Sa(){let t={"":"home",home:"home",heroes:"heroes",comps:"comps",items:"items",me:"me",compare:"compare",planner:"planner"},e=n.route.path.split("/").filter(Boolean),a=e[0]||"",s=t[a]||"home",i={},r=s;return a==="hero"&&e[1]?(s="hero",i={id:decodeURIComponent(e[1])},r=`hero:${i.id}`):a==="comp"&&e[1]?(s="comp",i={id:decodeURIComponent(e[1])},r=`comp:${i.id}`):a==="planner"&&e[1]==="comp"&&e[2]?(s="planner",i={compId:decodeURIComponent(e[2])},r=`planner:comp:${i.compId}`):a==="planner"&&e[1]==="code"&&e[2]?(s="planner",i={code:decodeURIComponent(e.slice(2).join("/"))},r=`planner:code:${i.code.slice(0,64)}`):t[a]||(s="home",r="home"),{name:s,params:i,key:r}}var Yt=class extends Error{constructor(e,{status:a=0,retryable:s=!0,detail:i=""}={}){super(e),this.name="ApiError",this.status=a,this.retryable=s,this.detail=i}};async function Bt(t,{method:e="GET",timeoutMs:a=3e4,retries:s=0}={}){let i;for(let r=0;r<=s;r+=1){let l=new AbortController,p=setTimeout(()=>l.abort(),a);try{let d=await fetch(t,{method:e,cache:"no-store",signal:l.signal,headers:{Accept:"application/json"}});clearTimeout(p);let c=await d.text(),m=null;try{m=c?JSON.parse(c):null}catch{m=null}if(!d.ok)throw new Yt(m?.error||`请求失败（${d.status}）`,{status:d.status,retryable:d.status>=500||d.status===429,detail:m?.detail||""});return m}catch(d){if(clearTimeout(p),d instanceof Yt){if(i=d,!d.retryable||r===s)throw d}else{let c=d?.name==="AbortError";if(i=new Yt(c?"请求超时，请检查网络后重试":"网络连接异常，请检查网络后重试",{status:0,retryable:!0,detail:String(d?.message||d)}),r===s)throw i}await new Promise(c=>setTimeout(c,500+r*500))}}throw i||new Yt("请求失败")}var we=t=>{let e=new URLSearchParams;for(let[a,s]of Object.entries(t))s!=null&&e.set(a,String(s));return e.toString()};function La(){return Bt("/api/catalog",{timeoutMs:2e4,retries:1})}function Ye(){return Bt("/api/status",{timeoutMs:8e3})}function xa(t,e){return Bt(`/api/bootstrap?${we({days:t,rank:e})}`,{timeoutMs:3e4})}function re(t,e){return Bt(`/api/meta?${we({days:t,rank:e})}`,{timeoutMs:45e3})}function Ca(t,e){return Bt(`/api/refresh?${we({days:t,rank:e})}`,{method:"POST",timeoutMs:45e3})}function Ia(t,e,a){return Bt(`/api/unit-detail?${we({days:t,rank:e,unit:a})}`,{timeoutMs:3e4,retries:1})}function Ra(){return Bt("/api/network",{timeoutMs:12e3})}var ke={home:'<path d="M3.5 10.5 12 3.5l8.5 7"/><path d="M5.5 9.3V20h13V9.3"/><path d="M9.8 20v-6.2h4.4V20"/>',heroes:'<path d="M12 3.2 14.8 8l5.5 1.1-3.8 4 .7 5.6L12 16.2l-5.2 2.5.7-5.6-3.8-4L9.2 8 12 3.2Z"/>',comps:'<rect x="3.2" y="3.2" width="7.2" height="7.2" rx="2"/><rect x="13.6" y="3.2" width="7.2" height="7.2" rx="2"/><rect x="3.2" y="13.6" width="7.2" height="7.2" rx="2"/><rect x="13.6" y="13.6" width="7.2" height="7.2" rx="2"/>',items:'<path d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4L12 2.8Z"/><path d="m4.4 7.6 7.6 4.3 7.6-4.3"/><path d="M12 11.9v9"/>',me:'<circle cx="12" cy="8" r="4"/><path d="M4.2 20.2c.7-4 3.6-6.3 7.8-6.3s7.1 2.3 7.8 6.3"/>',search:'<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.4 4.4"/>',refresh:'<path d="M20 7v5h-5"/><path d="M18.4 16.8A8.2 8.2 0 1 1 19.7 9"/>',rotate:'<path d="M20 11a8 8 0 0 0-14.4-4.8L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.4 4.8L20 16"/><path d="M20 20v-4h-4"/>',chevronDown:'<path d="m6 9 6 6 6-6"/>',chevronRight:'<path d="m9 6 6 6-6 6"/>',chevronLeft:'<path d="m15 6-6 6 6 6"/>',arrowRight:'<path d="M4 12h15"/><path d="m13 6 6 6-6 6"/>',arrowUpRight:'<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',close:'<path d="M5.5 5.5 18.5 18.5M18.5 5.5 5.5 18.5"/>',plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',check:'<path d="m4.5 12.5 5 5L19.5 7"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 10.8v5.4"/><path d="M12 7.3h.01"/>',sliders:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',flame:'<path d="M13.2 2.8c.7 3.4-1.2 4.6-2.3 6.6-1.1 2-.5 3.9.6 4.8-.1-2 1-3.1 1.9-3.9 2.5 2.2 4 4.7 3.2 7.3-.8 2.8-3.1 4.3-5.7 4.3-3.4 0-5.9-2.4-5.9-5.8 0-2.7 1.7-4.9 3.3-6.8 1.6-2 3.6-3.7 4.9-6.5Z"/>',crown:'<path d="M3.5 7.5 7 11l5-6.5L17 11l3.5-3.5-1.5 11h-14L3.5 7.5Z"/><path d="M6 20h12"/>',shield:'<path d="M12 2.8 20 6v6c0 4.6-3.1 7.8-8 9.4C7.1 19.8 4 16.6 4 12V6l8-3.2Z"/><path d="m8.5 12 2.4 2.4 4.7-4.9"/>',share:'<circle cx="18" cy="5" r="2.3"/><circle cx="6" cy="12" r="2.3"/><circle cx="18" cy="19" r="2.3"/><path d="m8 10.9 7.8-4.5M8 13.1l7.8 4.5"/>',star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2 7.5 14 3 9.6l6.2-.9L12 3Z"/>',compare:'<path d="M8 4 4 8l4 4"/><path d="M4 8h13"/><path d="m16 12 4 4-4 4"/><path d="M20 16H7"/>',trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H4.5v1.5A3.5 3.5 0 0 0 8 11M16 6h3.5v1.5A3.5 3.5 0 0 1 16 11"/><path d="M12 13v4M8.5 20h7M10 17h4"/>',bolt:'<path d="M13 2.5 4.8 13h6.4l-1.2 8.5L18.8 11h-6.3l.5-8.5Z"/>',target:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.4 2"/>',trash:'<path d="M4 7h16M9 7V4.5h6V7M6.3 7l.8 12.5h9.8L17.7 7M10 11v5M14 11v5"/>',download:'<path d="M12 3v12"/><path d="m7 10.5 5 5 5-5"/><path d="M4.5 20h15"/>',qr:'<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1"/><path d="M14 14h2.5v2.5H14zM18 14h2.5M14 18v2.5h2.5M18 18h2.5v2.5H18z"/>',wifiOff:'<path d="m3 3 18 18"/><path d="M8.5 14.6a5 5 0 0 1 7 0M5 11.2a10 10 0 0 1 3.5-2.2M19 11.2a10 10 0 0 0-8.4-2.6M2.5 7.7A14.3 14.3 0 0 1 6 5.5M21.5 7.7a14.3 14.3 0 0 0-11-3.3"/><circle cx="12" cy="19" r="1" fill="currentColor" stroke="none"/>',layers:'<path d="m12 3 9 4.7-9 4.7-9-4.7L12 3Z"/><path d="m3 12 9 4.7 9-4.7M3 16.5l9 4.7 9-4.7"/>',sparkles:'<path d="m12 3 1.7 5.2L19 10l-5.3 1.8L12 17l-1.7-5.2L5 10l5.3-1.8L12 3Z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/>',filter:'<path d="M3.5 5h17l-6.4 7.6v5.1l-4.2 2v-7.1L3.5 5Z"/>',sort:'<path d="M7 4v16M3.5 16.5 7 20l3.5-3.5M17 20V4M13.5 7.5 17 4l3.5 3.5"/>',users:'<circle cx="9" cy="8" r="3.2"/><path d="M2.8 19.5c.5-3.5 2.7-5.5 6.2-5.5s5.7 2 6.2 5.5"/><path d="M16 5.4a3 3 0 0 1 0 5.7M17 14c2.4.4 3.8 2.1 4.2 4.8"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',external:'<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 13.5V20H4V6h6.5"/>',eye:'<path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',trendUp:'<path d="m3 17 6-6 4 4 8-9"/><path d="M15 6h6v6"/>',trendDown:'<path d="m3 7 6 6 4-4 8 9"/><path d="M15 18h6v-6"/>',book:'<path d="M4 5.5c2.8-.9 5.6-.6 8 1 2.4-1.6 5.2-1.9 8-1V19c-2.8-.9-5.6-.6-8 1-2.4-1.6-5.2-1.9-8-1V5.5Z"/><path d="M12 6.5V20"/>'};function u(t,e=22,a=""){let s=ke[t]||ke.info;return`<svg class="ico ${a}" width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s}</svg>`}function ct(t,e=22,a=""){return`<svg class="ico ${a}" width="${e}" height="${e}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ke[t]||ke.star}</svg>`}function Kt(t=34){return`<svg class="brand-mark-svg" width="${t}" height="${t}" viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <rect x="1" y="1" width="46" height="46" rx="14" fill="#0D1627"/>
    <rect x="1" y="1" width="46" height="46" rx="14" stroke="rgba(255,255,255,.14)"/>
    <rect x="10.5" y="28" width="5.2" height="10" rx="2.6" fill="#A4EC3F" opacity=".55"/>
    <rect x="19.5" y="22" width="5.2" height="16" rx="2.6" fill="#B9F248" opacity=".8"/>
    <rect x="28.5" y="15" width="5.2" height="23" rx="2.6" fill="#D5FF52"/>
    <path d="M9.5 26.5 16 21l5.4 3.2L36 11" stroke="#65E2FF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M29.5 11H36v6.5" stroke="#65E2FF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`}var Se=null,bn=0,Ea=null;function Ma(t){return[...t.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(e=>e.offsetParent!==null||e===document.activeElement)}function Ta(t){document.documentElement.classList.toggle("sheet-open",t),document.body.classList.toggle("sheet-open",t)}function V(){if(!Se)return;let{backdrop:t,cleanup:e}=Se;e?.(),t.remove(),Se=null,Ta(!1)}function P({title:t,subtitle:e="",html:a,onMount:s,dismissible:i=!0,className:r=""}){V();let l=document.getElementById("sheet-root")||document.body,p=`sheet-title-${++bn}`,d=document.createElement("div");d.className="sheet-backdrop",d.innerHTML=`
    <section class="sheet ${o(r)}" role="dialog" aria-modal="true" aria-labelledby="${p}" tabindex="-1">
      <div class="sheet-grab" aria-hidden="true"></div>
      <header class="sheet-head">
        <div class="sheet-head-text">
          <h2 id="${p}">${o(t)}</h2>
          ${e?`<p>${o(e)}</p>`:""}
        </div>
        <button class="icon-btn sheet-close" type="button" aria-label="关闭" data-sheet-close>${u("close",20)}</button>
      </header>
      <div class="sheet-body">${a}</div>
    </section>`;let c=d.querySelector(".sheet"),m=document.activeElement,h=!1,f=g=>{if(g.key==="Escape"&&i){g.preventDefault(),V();return}if(g.key!=="Tab")return;let S=Ma(c);if(!S.length){g.preventDefault(),c.focus();return}let b=S[0],y=S[S.length-1];g.shiftKey&&(document.activeElement===b||document.activeElement===c)?(g.preventDefault(),y.focus()):!g.shiftKey&&document.activeElement===y&&(g.preventDefault(),b.focus())},$=g=>{i&&(g.target===d||g.target.closest?.("[data-sheet-close]"))&&(g.preventDefault(),V())};return d.addEventListener("click",$),document.addEventListener("keydown",f),Se={backdrop:d,cleanup:()=>{if(!h&&(h=!0,document.removeEventListener("keydown",f),m&&typeof m.focus=="function"))try{m.focus({preventScroll:!0})}catch{}}},l.appendChild(d),Ta(!0),s?.({sheet:c,close:V,body:c.querySelector(".sheet-body")}),requestAnimationFrame(()=>{if(!c.isConnected)return;let g=c.querySelector("[data-autofocus]")||Ma(c)[0]||c;try{g.focus({preventScroll:!0})}catch{}}),V}function k(t,{tone:e="default",duration:a=2600,iconName:s=null}={}){let i=document.getElementById("toast-root")||document.body;clearTimeout(Ea),i.querySelectorAll(".toast").forEach(p=>p.remove());let r=document.createElement("div");r.className=`toast toast-${e}`,r.setAttribute("role","status");let l=s||(e==="error"||e==="warn"?"info":"check");r.innerHTML=`<span class="toast-ico">${u(l,17)}</span><span>${o(t)}</span>`,i.appendChild(r),requestAnimationFrame(()=>r.classList.add("show")),Ea=setTimeout(()=>{r.classList.remove("show"),setTimeout(()=>r.remove(),240)},a)}function Nt({title:t,message:e,confirmLabel:a="确认",cancelLabel:s="取消",danger:i=!1}){return new Promise(r=>{let l=!1,p=c=>{l||(l=!0,V(),r(c))};P({title:t,html:`
        <p class="confirm-text">${o(e)}</p>
        <div class="confirm-actions">
          <button type="button" class="btn btn-ghost" data-confirm-cancel>${o(s)}</button>
          <button type="button" class="btn ${i?"btn-danger":"btn-primary"}" data-confirm-ok>${o(a)}</button>
        </div>`,onMount({body:c}){c.querySelector("[data-confirm-cancel]")?.addEventListener("click",()=>p(!1)),c.querySelector("[data-confirm-ok]")?.addEventListener("click",()=>p(!0)),c.querySelector("[data-confirm-ok]")?.setAttribute("data-autofocus","")}});let d=new MutationObserver(()=>{!document.querySelector("#sheet-root .sheet")&&!l&&(l=!0,d.disconnect(),r(!1))});d.observe(document.getElementById("sheet-root")||document.body,{childList:!0})})}async function Vt(t){try{if(navigator.clipboard?.writeText)return await navigator.clipboard.writeText(t),!0}catch{}try{let e=document.createElement("textarea");e.value=t,e.setAttribute("readonly",""),e.style.position="fixed",e.style.left="-9999px",document.body.appendChild(e),e.select();let a=document.execCommand("copy");return e.remove(),a}catch{return!1}}function kt(t=n.snapshot){let e=t?.updatedAt?z(t.updatedAt):"—",a=!n.online,s=!!t?.stale,i=a?"离线快照":s?t?.refreshing?"同步中":"缓存数据":"实时",r=a?"当前处于离线状态，展示最近一次缓存":s?"实时源暂时不可用，展示最近一次快照":`数据更新于 ${e}`;return`<span class="live-indicator ${a?"is-offline":s?"is-stale":"is-live"}" data-live-state title="${o(r)}"><i class="live-dot" aria-hidden="true"></i><span data-live-text>${i}</span></span>`}function st({refresh:t=!0,search:e=!0}={}){return`
  <header class="topbar">
    <a class="brand" href="#/home" aria-label="弈势 · 首页">
      ${Kt(36)}
      <span class="brand-type"><b>弈势</b><small>TFT LIVE</small></span>
    </a>
    <div class="top-actions">
      ${e?`<button class="icon-btn" type="button" data-action="open-search" aria-label="搜索英雄、阵容与装备">${u("search",20)}</button>`:""}
      ${t?`<button class="icon-btn refresh-btn" type="button" data-action="refresh" aria-label="立即刷新实时数据">${u("refresh",20)}</button>`:""}
    </div>
  </header>`}function xt({eyebrow:t,title:e,lead:a,actions:s=""}){return`
  <div class="page-heading">
    <div class="page-heading-copy">
      <div class="eyebrow">${o(t)}</div>
      <h1>${o(e)}</h1>
      ${a?`<p>${o(a)}</p>`:""}
    </div>
    ${s?`<div class="page-heading-actions">${s}</div>`:""}
  </div>`}function bt(){let t=zt(),e=n.snapshot,a=e?.updatedAt?z(e.updatedAt):"—";return`
  <div class="context-row">
    <button class="filter-trigger" type="button" data-action="open-filter" aria-label="切换段位与时间范围，当前 ${o(t.text)}">
      ${u("sliders",16)}
      <span>${o(t.rank)} · ${o(t.days)}</span>
      ${u("chevronDown",14,"muted-ico")}
    </button>
    <button class="update-pill" type="button" data-action="open-info" aria-label="查看数据更新时间和口径">
      ${kt(e)}
      <span class="update-time">${o(a)} 更新</span>
      ${u("info",14)}
    </button>
  </div>`}function O(t=n.snapshot){return t?n.online?t.stale?`<div class="notice notice-loading">${u("clock",16)}<div><b>${t.refreshing?"正在同步最新数据":"实时数据暂时不可用"}</b><span>${t.refreshing?"先为你展示最近一次快照，稍后会自动更新。":`当前展示 ${o(z(t.updatedAt))} 的快照，可稍后下拉刷新。`}</span></div></div>`:"":`<div class="notice notice-warn">${u("wifiOff",16)}<div><b>当前处于离线状态</b><span>展示的是最近一次缓存的快照（${o(z(t.updatedAt))} 更新）。恢复网络后会自动尝试同步。</span></div></div>`:""}function M(t,e="md"){let a=String(t||"C").toUpperCase();return`<span class="tier-badge tier-${a.toLowerCase()} ${e==="sm"?"tier-sm":e==="lg"?"tier-lg":""}" aria-label="综合评级 ${a} 级">${a}</span>`}function vn(t,{avgPlaceDelta:e=null,compact:a=!1}={}){if(e!=null&&Math.abs(e)>=.01){let i=e<0;return`<span class="trend-chip ${i?"up":"down"}" title="近 1 日平均名次较近 3 日 ${ht(e,2)}（越低越好）">${u(i?"trendUp":"trendDown",12)} ${a?"":"均名 "}${ht(e,2)}</span>`}if(!Number.isFinite(Number(t))||Math.abs(t)<.001)return"";let s=t>0;return`<span class="trend-chip ${s?"up":"down"}" title="近 1 日登顶率较近 3 日 ${et(t,1)}">${u(s?"trendUp":"trendDown",12)} ${et(t,1)}</span>`}function $n(t){return`<span class="cost-badge cost-${Number(t)||1}" aria-label="${Number(t)||1} 费">${Number(t)||1}</span>`}function Pt(t,{showCount:e=!0,size:a="sm"}={}){let s=n.traitById.get(t.id),i=e&&t.units?`<b>${Number(t.units)}</b>`:"";return`<span class="trait-pill trait-${a}">${s?`<img src="${o(s.icon)}" width="18" height="18" alt="" loading="lazy" decoding="async">`:""}<span>${o(t.name||s?.name||t.id)}</span>${i}</span>`}function Ke(t,{max:e=6,size:a="sm",label:s=!0}={}){let i=(t||[]).filter(p=>n.championById.has(p)),r=i.slice(0,e),l=i.length-r.length;return`<span class="unit-stack unit-stack-${a}">${r.map(p=>{let d=n.championById.get(p);return`<span class="stack-avatar cost-ring-${d.cost}" title="${o(d.name)}"><img src="${o(d.asset)}" width="36" height="36" alt="${s?o(d.name):""}" loading="lazy" decoding="async"></span>`}).join("")}${l>0?`<span class="stack-more">+${l}</span>`:""}</span>`}function Ba(t,e,{className:a="",size:s=18,stop:i=!0}={}){let r=Ot(t,e),l=r?"取消收藏":"收藏";return`<button class="icon-btn fav-btn ${a} ${r?"is-active":""}" type="button" data-action="toggle-fav" data-fav-type="${o(t)}" data-fav-id="${o(e)}" aria-label="${l}" aria-pressed="${r}">${r?ct("star",s):u("star",s)}</button>`}function Na(t,{rank:e=t.rank}={}){let a=n.championById.get(t.id);if(!a)return"";let s=a.traits.slice(0,2).map(i=>o(i)).join('<span class="dot-sep">·</span>');return`
  <article class="hero-row tier-row-${String(t.tier||"c").toLowerCase()}" data-unit-id="${o(t.id)}">
    <a class="hero-row-link" href="#/hero/${encodeURIComponent(t.id)}" aria-label="${o(a.name)}，${o(a.roleLabel)}，${(t.winRate*100).toFixed(1)}% 登顶率，查看详情">
      <span class="row-rank num">${String(e).padStart(2,"0")}</span>
      <span class="row-avatar cost-ring-${a.cost}">
        <img src="${o(a.asset)}" width="58" height="58" alt="${o(a.name)}" loading="lazy" decoding="async">
        ${$n(a.cost)}
      </span>
      <span class="hero-row-body">
        <span class="hero-row-title">
          <span class="hero-name">${o(a.name)}</span>
          ${M(t.tier,"sm")}
          ${vn(t.momentum?.winRateDelta)}
          <span class="row-spark">${u("chevronRight",16,"muted-ico")}</span>
        </span>
        <span class="hero-traits">${s}</span>
        <span class="hero-metrics">
          <span class="metric metric-primary"><span class="metric-label">登顶</span><b class="num">${v(t.winRate,1)}</b></span>
          <span class="metric"><span class="metric-label">前四</span><b class="num">${v(t.top4Rate,1)}</b></span>
          <span class="metric"><span class="metric-label">登场</span><b class="num">${v(t.pickRate,1)}</b></span>
          <span class="metric"><span class="metric-label">均名</span><b class="num">${x(t.avgPlace,2)}</b></span>
        </span>
      </span>
    </a>
    ${Ba("units",t.id,{className:"row-fav"})}
  </article>`}function Pa(t,{rank:e=t.rank}={}){let a=n.championById.get(t.id);return a?`
  <a class="star-card tier-card-${String(t.tier||"c").toLowerCase()}" href="#/hero/${encodeURIComponent(t.id)}" style="--card-art:url('${o(a.splash)}')">
    <span class="star-card-shade"></span>
    <span class="star-top"><span class="star-rank num">${String(e).padStart(2,"0")}</span>${M(t.tier,"sm")}</span>
    <span class="star-bottom">
      <span class="star-name">${o(a.name)}</span>
      <span class="star-traits">${a.traits.slice(0,2).map(o).join(" · ")}</span>
      <span class="star-stats"><b class="num">${v(t.winRate,1)}</b><span>登顶率</span><i></i><span>前四 <b class="num">${v(t.top4Rate,1)}</b></span></span>
    </span>
  </a>`:""}function Le(t,{rank:e=t.rank,compact:a=!1}={}){let s=(t.traits||[]).slice(0,3).map(i=>Pt(i)).join("");return`
  <article class="comp-card ${a?"comp-compact":""}" data-comp-id="${o(t.id)}">
    <a class="comp-card-link" href="#/comp/${encodeURIComponent(t.id)}" aria-label="${o(t.title)}，${(t.top4Rate*100).toFixed(1)}% 前四率，查看阵容详情">
      <div class="comp-card-head">
        <span class="row-rank num">${String(e).padStart(2,"0")}</span>
        <span class="comp-card-title-wrap">
          <span class="comp-card-title"><span>${o(t.title)}</span>${M(t.tier,"sm")}</span>
          <span class="comp-card-sub">${o(t.featured?.length?`核心 ${t.featured.join(" · ")}`:`${t.units.length} 人阵容`)}</span>
        </span>
      </div>
      <div class="comp-card-units">${Ke(t.units,{max:6,size:"sm"})}</div>
      <div class="comp-card-metrics">
        <div><span>前四率</span><b class="num">${v(t.top4Rate,1)}</b></div>
        <div><span>登顶率</span><b class="num">${v(t.winRate,1)}</b></div>
        <div><span>登场率</span><b class="num">${v(t.pickRate,2)}</b></div>
        <div><span>平均名次</span><b class="num">${x(t.avgPlace,2)}</b></div>
      </div>
      <div class="comp-card-foot">
        <span class="comp-traits">${s}</span>
        <span class="level-tag">${u("target",12)} ${o(t.leveling)}</span>
      </div>
    </a>
    ${Ba("comps",t.id,{className:"comp-fav"})}
  </article>`}function H(t,{size:e=28,className:a=""}={}){let s=n.itemById.get(t);return s?`<img class="item-icon ${o(a)}" src="${o(s.icon)}" width="${e}" height="${e}" alt="${o(s.name)}" loading="lazy" decoding="async">`:""}function oe(t,{link:e="",linkText:a="查看全部",sub:s=""}={}){return`
  <div class="section-head">
    <div><h2>${o(t)}</h2>${s?`<p>${o(s)}</p>`:""}</div>
    ${e?`<a class="section-link" href="${e}">${o(a)}${u("arrowRight",14)}</a>`:""}
  </div>`}function G({iconName:t="search",title:e,text:a="",actionHtml:s=""}){return`<div class="empty-state">${u(t,30)}<h3>${o(e)}</h3>${a?`<p>${o(a)}</p>`:""}${s}</div>`}function qa(t=5,e="hero"){return`<div class="skeleton-list" aria-hidden="true">${Array.from({length:t}).map(()=>`
    <div class="skeleton-row skeleton-${e}">
      <span class="sk sk-rank"></span><span class="sk sk-avatar"></span>
      <span class="sk-lines"><span class="sk sk-line w60"></span><span class="sk sk-line w40"></span><span class="sk sk-line w80"></span></span>
    </div>`).join("")}</div>`}function Ct(t=n.snapshot){return`
  <footer class="source-foot">
    <span class="source-mark">${u("layers",14)}</span>
    <p>数据来自 MetaTFT 公开聚合结果${t?.patch?.label?` · 版本 ${o(t.patch.label)}`:""} · 每 5 分钟更新<br>非 Riot 官方产品，统计仅供参考。云顶之弈是 Riot Games 的商标。</p>
  </footer>`}function Fa(t){let e=(t||[]).filter(L=>Number.isFinite(L.t)&&Number.isFinite(L.avgPlace));if(e.length<2)return"";let a=340,s=112,i=12,r=14,l=e.map(L=>L.avgPlace),p=Math.min(...l),d=Math.max(...l),c=Math.max(.12,d-p);p-=c*.18,d+=c*.18;let m=(a-i*2)/(e.length-1),h=e.map((L,I)=>[i+I*m,r+(L.avgPlace-p)/(d-p)*(s-r*2)]),f=h.map((L,I)=>`${I?"L":"M"}${L[0].toFixed(1)} ${L[1].toFixed(1)}`).join(" "),$=`${f} L${h[h.length-1][0].toFixed(1)} ${s-6} L${h[0][0].toFixed(1)} ${s-6} Z`,g=`trend-${String(Math.round(e[0].t/1e3))}-${e.length}`,S=e[0].avgPlace,b=e[e.length-1].avgPlace,y=b<=S;return`
  <div class="trend-chart-wrap">
    <svg class="trend-chart" viewBox="0 0 ${a} ${s}" role="img" aria-label="近 ${e.length} 个统计日平均名次走势，从 ${S.toFixed(2)} 到 ${b.toFixed(2)}，${y?"走强":"走弱"}">
      <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D5FF52" stop-opacity=".24"/><stop offset="1" stop-color="#D5FF52" stop-opacity="0"/></linearGradient></defs>
      <line x1="${i}" y1="${s-6}" x2="${a-i}" y2="${s-6}" stroke="rgba(255,255,255,.08)" stroke-dasharray="2 4"/>
      <path d="${$}" fill="url(#${g})"/>
      <path d="${f}" fill="none" stroke="${y?"#D5FF52":"#FF8C9E"}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      ${h.map((L,I)=>`<circle cx="${L[0].toFixed(1)}" cy="${L[1].toFixed(1)}" r="${I===h.length-1?3.6:2.4}" fill="${I===h.length-1?"#D5FF52":"#0D1420"}" stroke="${y?"#D5FF52":"#FF8C9E"}" stroke-width="1.6"/>`).join("")}
    </svg>
    <div class="trend-axis"><span>${o(Aa(e[0].t))} · ${S.toFixed(2)}</span><span>${o(Aa(e[e.length-1].t))} · ${b.toFixed(2)}</span></div>
  </div>`}function Aa(t){try{let e=new Date(t);return`${e.getMonth()+1}/${e.getDate()}`}catch{return""}}function Ha(t=n.snapshot){return t?`<span class="meta-chip">${u("clock",12)} ${o(X(t.sample))} 场样本</span><span class="meta-chip">${u("layers",12)} ${o(t.patch?.label||"当前版本")}</span>`:""}function Da(t=0){return[0,1,2,3,4,5].map(a=>`<button type="button" class="cost-chip ${Number(t)===a?"is-active":""} ${a?`cost-chip-${a}`:""}" data-cost="${a}" aria-pressed="${Number(t)===a}">${a===0?"全部":`${va[a]}`}</button>`).join("")}function gn(t){let e=[...t.units].sort((h,f)=>f.winRate-h.winRate||f.score-h.score)[0],a=[...t.units].sort((h,f)=>f.pickRate-h.pickRate||f.score-h.score)[0],s=[...t.comps].sort((h,f)=>f.pickRate-h.pickRate||f.score-h.score)[0],i=a?n.championById.get(a.id):null,r=t.items.find(h=>h.category==="completed")||t.items[0],l=e?n.championById.get(e.id):null,p=t.comps[0],d=r?n.itemById.get(r.id):null,c=s.featured?.[0]||s.title.split("·").pop().trim()||s.title,m=s.traits?.[0]?.name||s.leveling;return`
  <div class="quick-grid">
    <a class="quick-tile quick-tile-hero" href="#/hero/${encodeURIComponent(e.id)}" aria-label="登顶王 ${o(l?.name||"")}，${v(e.winRate,1)} 登顶率">
      <div class="quick-top"><span class="quick-ico">${u("crown",14)}</span><span>登顶王</span>${M(e.tier,"sm")}</div>
      <div class="quick-main"><img src="${o(l.asset)}" width="42" height="42" alt="" loading="lazy" decoding="async"><span><b>${o(l.name)}</b><small>${o(l.traits[0]||"")}</small></span></div>
      <div class="quick-value"><b class="num">${v(e.winRate,1)}</b><small>登顶率</small></div>
    </a>
    <a class="quick-tile quick-tile-comp" href="#/comp/${encodeURIComponent(s.id)}" aria-label="最热阵容 ${o(s.title)}，登场率 ${v(s.pickRate,2)}">
      <div class="quick-top"><span class="quick-ico">${u("flame",14)}</span><span>最热阵容</span></div>
      <div class="quick-main"><img src="${o(n.championById.get(s.units[0])?.asset||"")}" width="42" height="42" alt="" loading="lazy" decoding="async"><span><b>${o(c)}</b><small>${o(m)}</small></span></div>
      <div class="quick-value"><b class="num">${v(s.pickRate,2)}</b><small>登场率</small></div>
    </a>
    <a class="quick-tile quick-tile-item" href="#/items" aria-label="最强成装 ${o(d?.name||"")}，前四率 ${v(r.top4Rate,1)}">
      <div class="quick-top"><span class="quick-ico">${u("shield",14)}</span><span>最强成装</span>${M(r.tier,"sm")}</div>
      <div class="quick-main">${H(r.id,{size:42})}<span><b>${o(d?.name||"")}</b><small>登场 ${v(r.pickRate,1)}</small></span></div>
      <div class="quick-value"><b class="num">${v(r.top4Rate,1)}</b><small>前四率</small></div>
    </a>
  </div>`}function yn(t){let e=[...t.units].sort((i,r)=>{let l=i.momentum?.winRateDelta||0;return(r.momentum?.winRateDelta||0)-l||r.score-i.score}),a=e.filter(i=>(i.momentum?.winRateDelta||0)>2e-4).slice(0,3),s=a.length?a:e.slice(0,3);return s.length?`
  <div class="riser-list">
    ${s.map((i,r)=>{let l=n.championById.get(i.id),p=i.windows?.[1]?.winRate,d=i.windows?.[3]?.winRate,c=i.momentum?.winRateDelta||0;return`
        <a class="riser-row" href="#/hero/${encodeURIComponent(i.id)}" aria-label="${o(l.name)}，近一日登顶率 ${v(p)}，较前三日 ${et(c,2)}">
          <span class="row-rank num">${String(r+1).padStart(2,"0")}</span>
          <span class="riser-avatar cost-ring-${l.cost}"><img src="${o(l.asset)}" width="44" height="44" alt="" loading="lazy" decoding="async"></span>
          <span class="riser-info"><b>${o(l.name)}</b><small>${l.traits.slice(0,2).map(o).join(" · ")}</small></span>
          <span class="riser-values"><span><b class="num">${v(p,1)}</b><small>近 1 日</small></span><span class="riser-vs"><b class="num">${v(d,1)}</b><small>近 3 日</small></span></span>
          ${c>=0?`<span class="trend-chip up">${u("trendUp",12)} ${et(c,2)}</span>`:`<span class="trend-chip down">${u("trendDown",12)} ${et(c,2)}</span>`}
        </a>`}).join("")}
  </div>`:""}function _a(){let t=n.snapshot,e=[...t.units].sort((l,p)=>p.score-l.score)[0]||t.units[0],a=n.championById.get(e.id),s=[...t.comps].slice(0,3),i=[...t.units].slice(0,5),r=z(t.updatedAt);return`
  ${st()}
  <div class="view view-enter home-view">
    <section class="hero-panel" style="--hero-art:url('${o(a.splash)}')" aria-labelledby="home-hero-title">
      <div class="hero-panel-art" aria-hidden="true"></div>
      <div class="hero-panel-glow" aria-hidden="true"></div>
      <div class="hero-panel-top">
        <span class="hero-live">${kt(t)}<span>LIVE</span></span>
        <span class="hero-edition">SET ${o(n.catalog.setNumber)} <i></i> ${o(t.patch.label)}</span>
      </div>
      <div class="hero-copy">
        <div class="hero-kicker">云顶之弈 · 实时数据</div>
        <h1 id="home-hero-title">把版本，<br><span>握在手里。</span></h1>
        <p>${t.units.length} 位英雄、${t.comps.length} 套阵容与实时装备数据。<br>今天该玩谁，一屏就有答案。</p>
        <div class="hero-cta">
          <a class="btn btn-primary" href="#/heroes">查看英雄榜 ${u("arrowRight",16)}</a>
          <a class="btn btn-glass" href="#/comps">上分阵容</a>
        </div>
      </div>
      <div class="hero-panel-foot">
        <span class="hero-foot-item">${u("clock",13)} ${o(r)} 更新</span>
        <span class="hero-foot-dot"></span>
        <span class="hero-foot-item">${X(t.sample)} 场对局样本</span>
      </div>
      <div class="hero-watermark num" aria-hidden="true">${o(t.patch.label)}</div>
    </section>

    ${O(t)}
    ${bt()}

    <div class="home-meta-row">${Ha(t)}<span class="home-meta-note">显示范围与下方所有榜单联动</span></div>

    <section class="home-section" aria-labelledby="quick-title">
      ${oe("版本风向",{sub:"当前范围下最值得先看的三个答案"})}
      <h2 id="quick-title" class="sr-only">版本风向</h2>
      ${gn(t)}
    </section>

    <section class="home-section" aria-labelledby="star-title">
      ${oe("版本之子",{link:"#/heroes",linkText:"全部英雄",sub:"综合评级前五 · 登顶率 / 前四率 / 登场率综合计算"})}
      <h2 id="star-title" class="sr-only">版本之子</h2>
      <div class="star-scroller" role="list">${i.map((l,p)=>`<div role="listitem">${Pa(l,{rank:p+1})}</div>`).join("")}</div>
    </section>

    <section class="home-section" aria-labelledby="comps-title">
      ${oe("上分阵容",{link:"#/comps",linkText:"全部阵容",sub:"按综合强度排序 · 点击查看成员、装备与运营节奏"})}
      <h2 id="comps-title" class="sr-only">上分阵容</h2>
      <div class="comp-list">${s.map(l=>Le(l)).join("")}</div>
    </section>

    <section class="home-section" aria-labelledby="risers-title">
      ${oe("正在升温",{link:"#/heroes",linkText:"完整榜单",sub:"近 1 日登顶率 − 近 3 日登顶率 · 捕捉短期动量"})}
      <h2 id="risers-title" class="sr-only">正在升温</h2>
      ${yn(t)}
    </section>

    <a class="install-inline" href="#/me" aria-label="前往我的页面安装应用到手机">
      <span class="install-inline-ico">${u("download",20)}</span>
      <span><b>把弈势装进手机</b><small>添加到主屏幕 · 全屏启动 · 离线也能查看最近快照</small></span>
      ${u("chevronRight",18)}
    </a>
    ${Ct(t)}
  </div>`}function Ua(){}var kn=[["score","综合评级"],["win","登顶率最高"],["top4","前四率最高"],["pick","登场率最高"],["avg","平均名次最好"],["rising","短期升温最快"]];function Sn(t=n.snapshot,e=n.ui,a=n.championById){let i=String(e.heroQuery||"").trim().toLowerCase().split(/\s+/).filter(Boolean),r=Number(e.heroCost)||0,l=(t?.units||[]).filter(c=>{let m=a.get(c.id);if(!m||r&&m.cost!==r)return!1;if(!i.length)return!0;let h=`${m.name} ${m.traits.join(" ")} ${m.roleLabel} ${m.id} ${m.cost}费`.toLowerCase();return i.every(f=>h.includes(f))});l=[...l];let p=e.heroSort||"score",d=(c,m)=>String(c.id).localeCompare(String(m.id));switch(p){case"win":l.sort((c,m)=>m.winRate-c.winRate||m.score-c.score||d(c,m));break;case"top4":l.sort((c,m)=>m.top4Rate-c.top4Rate||m.score-c.score||d(c,m));break;case"pick":l.sort((c,m)=>m.pickRate-c.pickRate||m.score-c.score||d(c,m));break;case"avg":l.sort((c,m)=>c.avgPlace-m.avgPlace||m.score-c.score||d(c,m));break;case"rising":l.sort((c,m)=>(m.momentum?.winRateDelta||0)-(c.momentum?.winRateDelta||0)||m.score-c.score||d(c,m));break;default:l.sort((c,m)=>m.score-c.score||d(c,m));break}return l}function Ln(t,e){if(!t.length)return`${u("info",15)}<span>换个关键词，或者放宽筛选试试。</span>`;let a=[...t].sort((l,p)=>p.winRate-l.winRate||p.score-l.score)[0],s=n.championById.get(a.id),i=t.filter(l=>l.tier==="S").length,r=Number(e.heroCost)?`${e.heroCost} 费中`:"当前范围";return`${u("bolt",15)}<span>${o(r)}登顶率最高：<b>${o(s?.name||"")}</b> <em class="num">${v(a.winRate,1)}</em><span class="insight-sub">前四 ${v(a.top4Rate,1)} · 共 ${t.length} 位${i?` · ${i} 位 S 级`:""}</span></span>`}function xn(t,e){if(!t.length)return G({iconName:"search",title:"没有找到符合条件的英雄",text:"试试更短的关键词，或清空费用与搜索条件。",actionHtml:'<button class="btn btn-soft" type="button" data-hero-reset>重置筛选</button>'});let a=t.slice(0,e),s=t.length-a.length;return`
    <div class="hero-list">${a.map((i,r)=>Na(i,{rank:r+1})).join("")}</div>
    <div class="list-foot">
      <span class="list-count">已展示 ${a.length} / ${t.length} 位</span>
      ${s>0?`<button class="btn btn-soft load-more-btn" type="button" data-hero-more>显示更多英雄 ${u("chevronDown",16)}</button>`:`<span class="list-complete">${u("check",14)} 已到底部</span>`}
    </div>`}function Oa(){let t=n.snapshot,e=n.ui;return`
  ${st()}
  <div class="view view-enter heroes-view">
    ${xt({eyebrow:`CHAMPIONS · SET ${n.catalog.setNumber} · ${t.patch.label}`,title:"英雄强度榜",lead:"谁在赢，数据说话。登顶率、前四率与登场率实时更新。"})}
    ${bt()}
    ${O(t)}
    <div class="search-row">
      <label class="search-box" for="hero-search">
        ${u("search",18)}
        <input id="hero-search" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="搜索英雄或羁绊" value="${o(e.heroQuery)}" aria-label="搜索英雄或羁绊">
        <button class="search-clear" type="button" data-search-clear aria-label="清空搜索" ${e.heroQuery?"":"hidden"}>${u("close",15)}</button>
      </label>
      <label class="select-wrap" for="hero-sort">
        <span class="sr-only">排序方式</span>
        <select id="hero-sort" class="sort-select" aria-label="排序方式">
          ${kn.map(([a,s])=>`<option value="${a}" ${e.heroSort===a?"selected":""}>${s}</option>`).join("")}
        </select>
        ${u("chevronDown",14)}
      </label>
    </div>
    <div class="cost-row" role="group" aria-label="按费用筛选">${Da(e.heroCost)}</div>
    <div class="insight-strip" id="hero-insight"></div>
    <div class="list-summary"><span id="hero-list-count"></span><span class="list-summary-note">评级为相对分位 · 非绝对胜率</span></div>
    <div id="hero-list" aria-live="polite"></div>
    ${Ct(t)}
  </div>`}function ja(t){let e=n.snapshot,a=n.ui,s=t.querySelector("#hero-search"),i=t.querySelector("[data-search-clear]"),r=t.querySelector("#hero-sort"),l=t.querySelector("#hero-list"),p=t.querySelector("#hero-list-count"),d=t.querySelector("#hero-insight"),c=t.querySelector(".cost-row"),m=()=>{let h=Sn(e,n.ui,n.championById);l.innerHTML=xn(h,n.ui.heroLimit),p.textContent=`${h.length} 位英雄`,d.innerHTML=Ln(h,n.ui),i.hidden=!n.ui.heroQuery};s?.addEventListener("input",()=>{n.ui.heroQuery=s.value,n.ui.heroLimit=15,m()}),s?.addEventListener("search",()=>{n.ui.heroQuery=s.value,n.ui.heroLimit=15,m()}),i?.addEventListener("click",()=>{n.ui.heroQuery="",n.ui.heroLimit=15,s&&(s.value="",s.focus({preventScroll:!0})),m()}),r?.addEventListener("change",()=>{n.ui.heroSort=r.value,n.ui.heroLimit=15,wt({heroSort:r.value}),n.prefs.haptics&&N(6),m()}),c?.addEventListener("click",h=>{let f=h.target.closest("[data-cost]");f&&(n.ui.heroCost=Number(f.dataset.cost)||0,n.ui.heroLimit=15,c.querySelectorAll("[data-cost]").forEach($=>{let g=Number($.dataset.cost)===n.ui.heroCost;$.classList.toggle("is-active",g),$.setAttribute("aria-pressed",String(g))}),n.prefs.haptics&&N(6),m())}),l?.addEventListener("click",h=>{h.target.closest("[data-hero-more]")?(n.ui.heroLimit+=15,m()):h.target.closest("[data-hero-reset]")&&(n.ui.heroQuery="",n.ui.heroCost=0,n.ui.heroLimit=15,s&&(s.value=""),c?.querySelectorAll("[data-cost]").forEach(f=>{let $=Number(f.dataset.cost)===0;f.classList.toggle("is-active",$),f.setAttribute("aria-pressed",String($))}),m())}),m()}function In(t){return(t.traits||[]).map(e=>{let a=n.traitByName.get(e);return a?{id:a.id,name:a.name}:null}).filter(Boolean)}function Rn(t){return[{label:"登顶率",value:v(t.winRate,1),hint:"第 1 名占比",color:"lime",width:U(t.winRate*100*2.2,4,100),aria:`登顶率 ${v(t.winRate,1)}`,featured:!0},{label:"前四率",value:v(t.top4Rate,1),hint:"进入前四 · 吃分率",color:"cyan",width:U(t.top4Rate*100,4,100),aria:`前四率 ${v(t.top4Rate,1)}`},{label:"登场率",value:v(t.pickRate,1),hint:"该范围每局出现",color:"violet",width:U(t.pickRate*100*5,4,100),aria:`登场率 ${v(t.pickRate,1)}`},{label:"平均名次",value:x(t.avgPlace,2),hint:"数值越低越好",color:"amber",width:U((8-t.avgPlace)/7*100,4,100),aria:`平均名次 ${x(t.avgPlace,2)}`}].map(a=>`
    <div class="kpi-card kpi-${a.color} ${a.featured?"kpi-featured":""}">
      <div class="kpi-head"><span>${a.label}</span><i class="kpi-dot"></i></div>
      <b class="kpi-value num">${a.value}</b>
      <small>${a.hint}</small>
      <span class="signal-bar" role="img" aria-label="${o(a.aria)}"><i style="width:${a.width.toFixed(1)}%"></i></span>
    </div>`).join("")}function En(t,e){let a=[1,3,7].map(c=>({d:c,label:c===1?"近 1 天":`近 ${c} 天`,selected:Number(e.filter.days)===c,data:t.windows?.[c]||null})),s=Math.max(...a.map(c=>c.data?.winRate||0),.01),i=t.momentum?.winRateDelta||0,r=t.momentum?.top4RateDelta||0,l=t.momentum?.avgPlaceDelta||0,p=i>.002?"短期升温":i<-.002?"短期降温":"保持稳定";return`
  <section class="panel performance-panel" aria-labelledby="perf-heading">
    <div class="panel-head">
      <div><h2 id="perf-heading">近期表现</h2><p>不同时间窗口的登顶率，看清短期势头</p></div>
      <span class="mood-chip mood-${i>.002?"up":i<-.002?"down":"flat"}">${p}</span>
    </div>
    <div class="window-grid">
      ${a.map(c=>{let m=c.data?.winRate??null,h=c.data?.top4Rate,f=c.data?.avgPlace;return`
          <div class="window-col ${c.selected?"is-selected":""}">
            <span class="window-label">${c.label}${c.selected?"<i>当前</i>":""}</span>
            <b class="window-value num">${m!=null?v(m,1):"—"}</b>
            <span class="window-bar"><i style="width:${m!=null?U(m/s*100,4,100).toFixed(1):0}%"></i></span>
            <span class="window-sub">前四 ${h!=null?v(h,1):"—"} · 均名 ${f!=null?x(f,2):"—"}</span>
          </div>`}).join("")}
    </div>
    <div class="momentum-card">
      <div class="momentum-main">
        <span class="momentum-title">${u("bolt",14)} 短期动量</span>
        <span class="momentum-desc">近 1 日对比近 3 日</span>
      </div>
      <div class="momentum-values">
        <span><small>登顶率</small><b class="num ${Math.abs(i)<5e-5?"":i>=0?"positive":"negative"}">${Math.abs(i)<5e-5?"0.00%":et(i,2)}</b></span>
        <span><small>前四率</small><b class="num ${Math.abs(r)<5e-5?"":r>=0?"positive":"negative"}">${Math.abs(r)<5e-5?"0.00%":et(r,2)}</b></span>
        <span><small>平均名次</small><b class="num ${Math.abs(l)<.005?"":l<=0?"positive":"negative"}">${Math.abs(l)<.005?"0.00":ht(l,2)}</b></span>
      </div>
    </div>
    <div id="unit-history-wrap" class="history-wrap" aria-live="polite"><div class="history-empty"><span class="spinner small"></span><span>正在读取近 7 日平均名次走势…</span></div></div>
  </section>`}function Mn(t,e){let a=e.hotItems?.[t]||[];if(!a.length)return'<section class="panel"><h2 class="panel-title">推荐出装</h2><p class="panel-empty">当前数据源暂未提供这位英雄的热门装备。</p></section>';let s=a.slice(0,6);return`
  <section class="panel items-panel" aria-labelledby="items-heading">
    <div class="panel-head">
      <div><h2 id="items-heading">推荐出装</h2><p>${e.filter?.rank==="platinum"&&Number(e.filter?.days)===3?"按玩家携带率排序的热门装备，点击查看装备详情":"全站默认口径（铂金+ · 近 3 天）的热门装备，点击查看详情"}</p></div>
      <span class="panel-note">TOP ${s.length}</span>
    </div>
    <div class="hot-items-grid">
      ${s.map((r,l)=>{let p=n.itemById.get(r);return p?`<button class="hot-item" type="button" data-action="open-item" data-item-id="${o(r)}" aria-label="查看装备 ${o(p.name)} 的详情">
            <span class="hot-item-rank num">${String(l+1).padStart(2,"0")}</span>
            ${H(r,{size:44})}
            <span class="hot-item-name">${o(p.name)}</span>
          </button>`:""}).join("")}
    </div>
    <div id="unit-builds-wrap" class="unit-builds-wrap" aria-live="polite"><div class="history-empty"><span class="spinner small"></span><span>正在读取热门三件套组合…</span></div></div>
    <p class="panel-footnote">数据口径：热门单件为全站默认口径（铂金+ · 近 3 天）；三件套与近 7 日走势来自单英雄详情管线，跟随当前段位与时间筛选。装备选择请结合来牌与对手阵容灵活调整。</p>
  </section>`}function Tn(t){return`
  <a class="unit-comp-row" href="#/comp/${encodeURIComponent(t.id)}" aria-label="${o(t.title)}，前四率 ${v(t.top4Rate,1)}">
    <span class="unit-comp-main">
      <span class="unit-comp-title">${M(t.tier,"sm")}<b>${o(t.title)}</b></span>
      <small>${o(t.leveling)} · ${t.units.length} 人成型</small>
    </span>
    <span class="unit-comp-stats"><span><small>前四</small><b class="num">${v(t.top4Rate,1)}</b></span><span><small>均名</small><b class="num">${x(t.avgPlace,2)}</b></span></span>
    ${u("chevronRight",16,"muted-ico")}
  </a>`}function An(t){let e=t.stats||{},a=(i,r=0)=>i==null?"—":Number(i).toFixed(r);return`<div class="stats-grid">${[["生命值",a(e.hp)],["法力值",e.mana!=null?`${a(e.initialMana)} / ${a(e.mana)}`:"—"],["护甲",a(e.armor)],["魔抗",a(e.magicResist)],["攻击力",a(e.attackDamage)],["攻速",a(e.attackSpeed,2)],["攻击距离",e.range!=null?`${a(e.range)} 格`:"—"],["定位",t.roleLabel||"—"]].map(([i,r])=>`<div><span>${o(i)}</span><b class="num">${o(r)}</b></div>`).join("")}</div>`}function za(t){let e=new Date(t);return`${e.getMonth()+1}/${e.getDate()}`}function Bn(t){let e=(t||[]).filter(B=>Number.isFinite(B.avgPlace)&&B.avgPlace>0),a=e.slice(-7);if(a.length<2)return`<div class="history-empty">${u("clock",14)}<span>数据源暂时只返回了 ${e.length} 个历史数据点，不足以绘制走势图；上方滚动窗口仍然有效。</span></div>`;let s=340,i=104,r=10,l=14,p=a.map(B=>B.avgPlace),d=Math.min(...p),c=Math.max(...p),m=Math.max(.12,c-d);d-=m*.18,c+=m*.18;let h=(s-r*2)/(a.length-1),f=a.map((B,W)=>[r+W*h,l+(B.avgPlace-d)/(c-d)*(i-l*2)]),$=f.map((B,W)=>`${W?"L":"M"}${B[0].toFixed(1)} ${B[1].toFixed(1)}`).join(" "),g=`${$} L${f[f.length-1][0].toFixed(1)} ${i-4} L${f[0][0].toFixed(1)} ${i-4} Z`,S=a[0].avgPlace,b=a[a.length-1].avgPlace,y=b-S,L=y<=0,I=L?"#D5FF52":"#FF8C9E";return`
  <div class="history-chart">
    <div class="history-chart-head">
      <div><b>${u("trendUp",13)} 近 ${a.length} 日平均名次</b><span>按当前段位筛选 · 曲线向上 = 名次变好</span></div>
      <span class="mood-chip ${L?"mood-up":"mood-down"}">${x(S,2)} → ${x(b,2)}（${ht(y,2)}）</span>
    </div>
    <svg viewBox="0 0 ${s} ${i}" role="img" aria-label="近 ${a.length} 日平均名次走势，从 ${x(S,2)} 到 ${x(b,2)}">
      <defs><linearGradient id="unitHistoryFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${I}" stop-opacity=".22"/><stop offset="1" stop-color="${I}" stop-opacity="0"/></linearGradient></defs>
      <line x1="${r}" y1="${i-4}" x2="${s-r}" y2="${i-4}" stroke="rgba(255,255,255,.08)" stroke-dasharray="2 4"/>
      <path d="${g}" fill="url(#unitHistoryFill)"/>
      <path d="${$}" fill="none" stroke="${I}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      ${f.map((B,W)=>`<circle cx="${B[0].toFixed(1)}" cy="${B[1].toFixed(1)}" r="${W===f.length-1?3.4:2.2}" fill="${W===f.length-1?I:"#0D1420"}" stroke="${I}" stroke-width="1.6"/>`).join("")}
    </svg>
    <div class="trend-axis"><span>${o(za(a[0].t))} · ${x(a[0].avgPlace,2)}</span><span>${o(za(a[a.length-1].t))} · ${x(a[a.length-1].avgPlace,2)}</span></div>
    <p class="chart-note">数据来自 MetaTFT unit_trends 每日数据；该接口仅响应段位筛选，时间窗口固定看最近 ${a.length} 个自然日。</p>
  </div>`}function Nn(t){let e=t.builds||[];return e.length?`
  <div class="combo-panel">
    <div class="combo-head"><b>${u("layers",14)} 热门三件套</b><span>单英雄管线 · 按出现场次排序 · 样本 ≥ ${X(t.minBuildCount)} 场</span></div>
    <div class="combo-list">
      ${e.slice(0,4).map(a=>`<div class="combo-row">
            <div class="combo-icons">${a.itemIds.map(s=>`<button type="button" class="combo-icon" data-action="open-item" data-item-id="${o(s)}" aria-label="查看装备 ${o(n.itemById.get(s)?.name||"")}">${H(s,{size:32})}</button>`).join("")}</div>
            <div class="combo-info"><b>${a.itemIds.map(s=>o(n.itemById.get(s)?.name||"")).join(" + ")}</b><small>${X(a.total)} 场 · 前四 ${v(a.top4Rate,1)} · 登场 ${v(a.pickRate,1)}</small></div>
            <div class="combo-avg"><b class="num">${x(a.avgPlace,2)}</b><small>均名</small></div>
          </div>`).join("")}
    </div>
  </div>`:`<div class="history-empty">${u("info",14)}<span>这个筛选范围下三件套样本不足，暂不展示组合排名；可参考上方热门单件。</span></div>`}function Pn(t,e){let a=e.id,s=Ot("units",a),i=n.compare.includes(a),r=`data-action="share" data-share-path="/hero/${encodeURIComponent(a)}" data-share-title="${o(`${t.name} · 英雄强度`)}" data-share-text="${o(`${t.name}：登顶率 ${v(e.winRate,1)}，前四率 ${v(e.top4Rate,1)}，平均名次 ${x(e.avgPlace,2)}。来自弈势的实时云顶数据。`)}"`;return`
  <div class="detail-action-bar">
    <button class="bar-btn ${s?"is-active":""}" type="button" data-action="toggle-fav" data-fav-type="units" data-fav-id="${o(a)}" aria-label="${s?"取消收藏英雄":"收藏英雄"}" aria-pressed="${s}">
      ${s?ct("star",20):u("star",20)}<span>${s?"已收藏":"收藏"}</span>
    </button>
    ${i?`<a class="btn btn-primary bar-main" href="#/compare">${u("compare",18)} 查看对比 <span class="num">(${n.compare.length})</span></a>`:`<button class="btn btn-primary bar-main" type="button" data-action="toggle-compare" data-unit-id="${o(a)}">${u("plus",18)} 加入对比</button>`}
    <button class="bar-btn" type="button" ${r} aria-label="分享这位英雄的数据">${u("share",20)}<span>分享</span></button>
  </div>`}function Ya(t){let e=t.params.id,a=n.championById.get(e),s=n.snapshot?.units.find(d=>d.id===e);if(!a||!s)return`
      
      <div class="view detail-missing">
        <div class="detail-topbar detail-topbar-plain"><a class="icon-btn glass" href="#/heroes" aria-label="返回英雄榜">${u("chevronLeft",20)}</a></div>
        ${G({iconName:"search",title:"没有找到这位英雄",text:"数据版本可能已更新，去英雄榜看看当前赛季的英雄。",actionHtml:'<a class="btn btn-primary" href="#/heroes">返回英雄榜</a>'})}
      </div>`;let i=n.snapshot,r=In(a),l=i.comps.filter(d=>d.units.includes(e)).sort((d,c)=>c.score-d.score).slice(0,3),p=i.comps.filter(d=>d.units.includes(e)).length;return`
  <div class="view detail-page hero-detail">
    <section class="unit-hero" aria-labelledby="unit-name">
      <img class="unit-hero-art" src="${o(a.splash)}" width="720" height="405" alt="" fetchpriority="high" decoding="async">
      <div class="unit-hero-shade"></div>
      <div class="detail-topbar">
        <a class="icon-btn glass" href="#/heroes" aria-label="返回英雄榜">${u("chevronLeft",20)}</a>
        <button class="icon-btn glass" type="button" data-action="share" data-share-path="/hero/${encodeURIComponent(e)}" data-share-title="${o(`${a.name} · 英雄强度`)}" data-share-text="${o(`${a.name}：登顶率 ${v(s.winRate,1)}，前四率 ${v(s.top4Rate,1)}。来自弈势的实时云顶数据。`)}" aria-label="分享">${u("share",19)}</button>
      </div>
      <div class="unit-hero-content">
        <div class="unit-kicker"><span class="cost-text cost-text-${a.cost}">${a.cost} 费</span><span>${o(a.roleLabel)}</span><span class="unit-kicker-sep"></span><span>${o(i.patch.label)} · ${o(i.filter.rankLabel)}</span></div>
        <div class="unit-title-line"><h1 id="unit-name">${o(a.name)}</h1>${M(s.tier,"lg")}</div>
        <div class="unit-traits">${r.map(d=>Pt(d,{showCount:!1})).join("")}</div>
      </div>
    </section>

    <div class="detail-body">
      ${O(i)}
      <div class="detail-context">
        <button class="filter-trigger" type="button" data-action="open-filter">${u("sliders",15)}<span>${o(i.filter.rankLabel)} · ${o(i.filter.daysLabel)}</span>${u("chevronDown",13)}</button>
        <button class="update-pill" type="button" data-action="open-info">${kt(i)}<span class="update-time">${o(z(i.updatedAt))} 更新</span>${u("info",13)}</button>
      </div>

      <section class="kpi-grid" aria-label="核心指标">
        ${Rn(s)}
      </section>
      <div class="rank-line">
        <span class="rank-line-block">${u("trophy",14)} 综合评级 <b>${s.tier}</b> 级</span>
        <span>全英雄 <b class="num">#${s.rank}</b> / ${i.units.length}</span>
        <button class="text-link" type="button" data-action="open-info">评级说明</button>
      </div>

      ${En(s,i)}
      ${Mn(e,i)}

      <section class="panel adapt-panel" aria-labelledby="adapt-heading">
        <div class="panel-head">
          <div><h2 id="adapt-heading">适配阵容</h2><p>${p?`当前范围共有 ${p} 套高胜率阵容携带 ${o(a.name)}`:`当前范围暂无携带 ${o(a.name)} 的成型阵容`}</p></div>
        </div>
        ${l.length?`<div class="unit-comp-list">${l.map(Tn).join("")}</div>`:'<p class="panel-empty">当前范围的成型阵容聚类里没有固定携带这位英雄的配方。高费英雄常作为后期拼图灵活上场，可以先参考上方出装，或调整段位 / 时间范围再看看。</p>'}
      </section>

      <section class="panel ability-panel" aria-labelledby="ability-heading">
        <div class="panel-head">
          <div><h2 id="ability-heading">英雄技能</h2><p>${o(a.ability.name||"技能详情")} · 基础属性一览</p></div>
        </div>
        ${a.ability.desc?`<p class="ability-desc">${o(a.ability.desc)}</p><p class="panel-footnote">技能文案为数据源的中文简介，具体数值与加成以游戏内为准。</p>`:""}
        ${An(a)}
      </section>

      <p class="detail-footnote">评级与强度分为弈势对当前范围数据的二次计算，不代表绝对胜率；数据每 5 分钟从 MetaTFT 公开接口同步。</p>
    </div>
    ${Pn(a,s)}
  </div>`}function Ka(t,e){let a=e.params.id,s=t.querySelector("#unit-history-wrap"),i=t.querySelector("#unit-builds-wrap");if(!s&&!i)return;let r=!1,l=new MutationObserver(()=>{(!s||!s.isConnected)&&(!i||!i.isConnected)&&(r=!0,l.disconnect())});l.observe(t,{childList:!0,subtree:!0}),Ia(n.filter.days,n.filter.rank,a).then(p=>{r||(s?.isConnected&&(s.innerHTML=Bn(p.history||[])),i?.isConnected&&(i.innerHTML=Nn(p)))}).catch(p=>{console.warn("[unit-detail]",p?.message||p),!r&&(s?.isConnected&&(s.innerHTML=`<div class="history-empty">${u("clock",14)}<span>近 7 日走势暂时不可用，不影响上方实时数据。</span></div>`),i?.isConnected&&(i.innerHTML=`<div class="history-empty">${u("info",14)}<span>三件套组合暂时不可用，可参考上方热门单件。</span></div>`))})}var Fn=[["score","综合评级"],["top4","前四率最高"],["win","登顶率最高"],["pick","登场率最高"],["avg","平均名次最好"]];function Hn(t=n.snapshot,e=n.ui,a=n.championById,s=n.traitById){let i=String(e.compQuery||"").trim().toLowerCase().split(/\s+/).filter(Boolean),r=(t?.comps||[]).filter(d=>{if(!i.length)return!0;let c=(d.units||[]).map($=>a.get($)?.name||"").join(" "),m=(d.featured||[]).join(" "),h=(d.traits||[]).map($=>`${$.name} ${s.get($.id)?.name||""}`).join(" "),f=`${d.title} ${m} ${c} ${h}`.toLowerCase();return i.every($=>f.includes($))});r=[...r];let l=e.compSort||"score",p=(d,c)=>c.score-d.score||String(d.id).localeCompare(String(c.id));switch(l){case"top4":r.sort((d,c)=>c.top4Rate-d.top4Rate||p(d,c));break;case"win":r.sort((d,c)=>c.winRate-d.winRate||p(d,c));break;case"pick":r.sort((d,c)=>c.pickRate-d.pickRate||p(d,c));break;case"avg":r.sort((d,c)=>d.avgPlace-c.avgPlace||p(d,c));break;default:r.sort(p);break}return r}function Dn(t){let e=t.builds?.[0]?.unitId||t.units[0],a=n.championById.get(e)||n.championById.get(t.units[0]),s=(t.traits||[]).slice(0,3).map(i=>Pt(i)).join("");return`
  <a class="featured-comp" href="#/comp/${encodeURIComponent(t.id)}" style="--comp-art:url('${o(a?.splash||"")}')" aria-label="本期首选阵容 ${o(t.title)}，前四率 ${v(t.top4Rate,1)}，查看详情">
    <span class="featured-art" aria-hidden="true"></span>
    <span class="featured-shade" aria-hidden="true"></span>
    <span class="featured-top">
      <span class="featured-label">${u("sparkles",14)} 本期首选</span>
      <span class="featured-rank">${M(t.tier,"sm")} <span class="num">#${String(t.rank).padStart(2,"0")}</span></span>
    </span>
    <span class="featured-body">
      <span class="featured-title">${o(t.title)}</span>
      <span class="featured-sub">${o(t.featured?.length?`核心 ${t.featured.join(" · ")}`:`${t.units.length} 人成型`)} · ${o(t.leveling)}</span>
      <span class="featured-comps">
        <span><small>前四率</small><b class="num">${v(t.top4Rate,1)}</b></span>
        <span><small>登顶率</small><b class="num">${v(t.winRate,1)}</b></span>
        <span><small>登场率</small><b class="num">${v(t.pickRate,2)}</b></span>
        <span><small>平均名次</small><b class="num">${x(t.avgPlace,2)}</b></span>
      </span>
    </span>
    <span class="featured-bottom">
      <span class="featured-units">${Ke(t.units,{max:6,size:"sm"})}</span>
      <span class="featured-go">查看运营细节 ${u("arrowRight",14)}</span>
    </span>
  </a>`}function _n(t,e){if(!t.length)return`${u("info",15)}<span>暂时没有这类阵容，换个英雄或羁绊试试。</span>`;let a=[...t].sort((i,r)=>r.top4Rate-i.top4Rate||r.score-i.score)[0],s=[...t].sort((i,r)=>i.avgPlace-r.avgPlace||r.score-i.score)[0];return e?`${u("search",15)}<span>找到 <b>${t.length}</b> 套相关阵容<span class="insight-sub">前四率最高：${o(a.title)} ${v(a.top4Rate,1)}</span></span>`:`${u("bolt",15)}<span>${t.length} 套成型阵容 · 平均名次最好 <b>${o(s.title)}</b> <em class="num">${x(s.avgPlace,2)}</em><span class="insight-sub">前四率最高：${o(a.title)} ${v(a.top4Rate,1)}</span></span>`}function Un(t,e){if(!t.length)return G({iconName:"search",title:"没有找到匹配的阵容",text:"可以搜索主 C 英雄名或羁绊名，比如“德莱文”“花式射手”。",actionHtml:'<button class="btn btn-soft" type="button" data-comp-reset>清空搜索</button>'});let a=t.slice(0,e),s=t.length-a.length;return`
    <div class="comp-list">${a.map((i,r)=>Le(i,{rank:r+1})).join("")}</div>
    <div class="list-foot">
      <span class="list-count">已展示 ${a.length} / ${t.length} 套</span>
      ${s>0?`<button class="btn btn-soft load-more-btn" type="button" data-comp-more>显示更多阵容 ${u("chevronDown",16)}</button>`:`<span class="list-complete">${u("check",14)} 已到底部</span>`}
    </div>`}function Va(){let t=n.snapshot,e=n.ui,a=[...t.comps].sort((s,i)=>i.score-s.score)[0];return`
  ${st()}
  <div class="view view-enter comps-view">
    ${xt({eyebrow:`COMPS · SET ${n.catalog.setNumber} · ${t.patch.label}`,title:"阵容雷达",lead:"从成型羁绊到核心出装，照着抄也能稳稳上分。"})}
    ${bt()}
    ${O(t)}
    <div id="comps-featured-wrap">
      ${a?Dn(a):""}
      <div class="featured-note">${u("users",13)} 从 ${X(t.sample)} 场对局中识别出的高胜率成型阵容</div>
    </div>
    <div class="search-row search-row-single">
      <label class="search-box" for="comp-search">
        ${u("search",18)}
        <input id="comp-search" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="搜索英雄或羁绊" value="${o(e.compQuery)}" aria-label="搜索阵容、英雄或羁绊">
        <button class="search-clear" type="button" data-comp-clear aria-label="清空搜索" ${e.compQuery?"":"hidden"}>${u("close",15)}</button>
      </label>
      <label class="select-wrap" for="comp-sort">
        <span class="sr-only">排序方式</span>
        <select id="comp-sort" class="sort-select" aria-label="阵容排序方式">
          ${Fn.map(([s,i])=>`<option value="${s}" ${e.compSort===s?"selected":""}>${i}</option>`).join("")}
        </select>
        ${u("chevronDown",14)}
      </label>
    </div>
    <div class="insight-strip" id="comp-insight"></div>
    <div class="list-heading-row"><h2 id="comps-list-heading">完整排行</h2><span class="list-summary-note" id="comp-count"></span></div>
    <div id="comp-list" aria-live="polite"></div>
    ${Ct(t)}
  </div>`}function Ga(t){let e=n.snapshot,a=n.ui,s=t.querySelector("#comp-search"),i=t.querySelector("[data-comp-clear]"),r=t.querySelector("#comp-sort"),l=t.querySelector("#comp-list"),p=t.querySelector("#comp-count"),d=t.querySelector("#comp-insight"),c=t.querySelector("#comps-featured-wrap"),m=t.querySelector("#comps-list-heading"),h=({fromInput:f=!1}={})=>{let $=String(n.ui.compQuery||"").trim(),g=Hn(e,n.ui,n.championById,n.traitById);l.innerHTML=Un(g,n.ui.compLimit),p.textContent=`${g.length} 套阵容`,d.innerHTML=_n(g,$),i&&(i.hidden=!n.ui.compQuery),c&&(c.hidden=!!$),m&&(m.textContent=$?"搜索结果":"完整排行"),f&&s&&s.setAttribute("aria-describedby","comp-insight")};s?.addEventListener("input",()=>{n.ui.compQuery=s.value,n.ui.compLimit=10,h({fromInput:!0})}),s?.addEventListener("search",()=>{n.ui.compQuery=s.value,n.ui.compLimit=10,h()}),i?.addEventListener("click",()=>{n.ui.compQuery="",n.ui.compLimit=10,s&&(s.value="",s.focus({preventScroll:!0})),h()}),r?.addEventListener("change",()=>{n.ui.compSort=r.value,n.ui.compLimit=10,n.prefs.haptics&&N(6),h()}),l?.addEventListener("click",f=>{f.target.closest("[data-comp-more]")?(n.ui.compLimit+=10,h()):f.target.closest("[data-comp-reset]")&&(n.ui.compQuery="",n.ui.compLimit=10,s&&(s.value=""),h())}),h()}function jn(t){return[{label:"前四率",value:v(t.top4Rate,1),hint:"稳定吃分能力",color:"cyan",width:U(t.top4Rate*100,4,100),featured:!0},{label:"登顶率",value:v(t.winRate,1),hint:"第 1 名占比",color:"lime",width:U(t.winRate*100*2.4,4,100)},{label:"登场率",value:v(t.pickRate,2),hint:"占全部统计对局",color:"violet",width:U(t.pickRate*100*10,4,100)},{label:"平均名次",value:x(t.avgPlace,2),hint:"数值越低越好",color:"amber",width:U((8-t.avgPlace)/7*100,4,100)}].map(a=>`
    <div class="kpi-card kpi-${a.color} ${a.featured?"kpi-featured":""}">
      <div class="kpi-head"><span>${a.label}</span><i class="kpi-dot"></i></div>
      <b class="kpi-value num">${a.value}</b><small>${a.hint}</small>
      <span class="signal-bar"><i style="width:${a.width.toFixed(1)}%"></i></span>
    </div>`).join("")}function zn(t){return`<div class="member-grid">${t.units.map(e=>{let a=n.championById.get(e);if(!a)return"";let s=t.builds?.some(i=>i.unitId===e);return`<a class="member-card ${s?"is-core":""}" href="#/hero/${encodeURIComponent(e)}" aria-label="${o(a.name)}，${a.cost} 费${s?"，核心携带":""}">
        <span class="member-avatar cost-ring-${a.cost}"><img src="${o(a.asset)}" width="54" height="54" alt="" loading="lazy" decoding="async">${s?'<i class="core-dot" title="核心携带"></i>':""}</span>
        <b>${o(a.name)}</b><small class="num">${a.cost} 费</small>
      </a>`}).join("")}</div>`}function Yn(t){return t.builds?.length?`<div class="build-list">${t.builds.slice(0,4).map(e=>{let a=n.championById.get(e.unitId);return a?`
      <div class="build-card">
        <div class="build-head">
          <a class="build-unit" href="#/hero/${encodeURIComponent(a.id)}">
            <span class="build-avatar cost-ring-${a.cost}"><img src="${o(a.asset)}" width="44" height="44" alt="${o(a.name)}" loading="lazy" decoding="async"></span>
            <span><b>${o(a.name)}</b><small>${X(e.count)} 场 · 平均名次 <em class="num">${x(e.avgPlace,2)}</em></small></span>
          </a>
          ${e.placeChange<-.02?`<span class="build-delta up">${ht(e.placeChange,2)} 名次</span>`:""}
        </div>
        <div class="build-items">
          ${e.itemIds.map(s=>{let i=n.itemById.get(s);return`<button class="build-item" type="button" data-action="open-item" data-item-id="${o(s)}" aria-label="查看装备 ${o(i?.name||"")}">
                ${H(s,{size:34})}<span>${o(i?.name||"")}</span>
              </button>`}).join("")}
        </div>
      </div>`:""}).join("")}</div>`:'<p class="panel-empty">这套阵容暂无稳定的三件套样本，可以按主 C 定位灵活分配装备。</p>'}function Kn(t){let e=t.topItems||[];return e.length?`<div class="top-items-list">${e.slice(0,5).map(a=>`
    <button class="top-item-row" type="button" data-action="open-item" data-item-id="${o(a.id)}" aria-label="查看装备 ${o(n.itemById.get(a.id)?.name||"")}">
      ${H(a.id,{size:32})}
      <span class="top-item-name">${o(n.itemById.get(a.id)?.name||"")}</span>
      <span class="top-item-stat"><small>均名</small><b class="num">${x(a.avgPlace,2)}</b></span>
      ${u("chevronRight",14,"muted-ico")}
    </button>`).join("")}</div>`:'<p class="panel-empty">暂无热门装备数据。</p>'}function Vn(t){return`<div class="trait-grid">${t.traits.map(e=>{let a=n.traitById.get(e.id);return a?`<div class="trait-row-card ${e.isUnique?"is-unique":""}">
        <span class="trait-row-icon"><img src="${o(a.icon)}" width="28" height="28" alt="" loading="lazy" decoding="async"></span>
        <span class="trait-row-text"><b>${o(a.name)}</b><small>${e.isUnique?"独特羁绊":e.units?`${e.units} 人激活`:"已激活"}</small></span>
        ${e.units?`<span class="trait-count-badge num">${e.units}</span>`:""}
      </div>`:""}).join("")}</div>`}function Gn(t){let e=t.builds?.[0]?.unitId||t.units[0],a=n.championById.get(e),s=t.builds?.find(l=>l.unitId===e)||t.builds?.[0],i=s?s.itemIds.map(l=>n.itemById.get(l)?.name).filter(Boolean).join(" + "):"",r=t.traits.find(l=>!l.isUnique&&l.units)||t.traits[0];return`
  <div class="summary-card">
    <div class="summary-card-title">${u("book",15)} 一眼看懂这套阵容</div>
    <ul>
      <li>${u("target",14)}<span><b>核心：</b>${o(a?.name||"主 C")}${i?`，热门三件套为 ${o(i)}`:"，按对局装备灵活选择"}。</span></li>
      <li>${u("users",14)}<span><b>成型：</b>${t.units.length} 人口${r?`，核心羁绊 ${o(r.name)}${r.units?`（${r.units} 人）`:""}`:""}，平均名次 <b class="num">${x(t.avgPlace,2)}</b>。</span></li>
      <li>${u("clock",14)}<span><b>节奏：</b>${o(t.leveling)}；当前范围登场率 <b class="num">${v(t.pickRate,2)}</b>，前四率 <b class="num">${v(t.top4Rate,1)}</b>。</span></li>
    </ul>
  </div>`}function Qn(t){let e=Ot("comps",t.id),a=`data-action="share" data-share-path="/comp/${encodeURIComponent(t.id)}" data-share-title="${o(t.title)}" data-share-text="${o(`${t.title}：前四率 ${v(t.top4Rate,1)}，登顶率 ${v(t.winRate,1)}，平均名次 ${x(t.avgPlace,2)}。来自弈势的云顶阵容雷达。`)}"`;return`
  <div class="detail-action-bar">
    <button class="bar-btn ${e?"is-active":""}" type="button" data-action="toggle-fav" data-fav-type="comps" data-fav-id="${o(t.id)}" aria-label="${e?"取消收藏阵容":"收藏阵容"}" aria-pressed="${e}">
      ${e?ct("star",20):u("star",20)}<span>${e?"已收藏":"收藏"}</span>
    </button>
    <a class="btn btn-primary bar-main" href="#/comps">${u("comps",18)} 全部阵容</a>
    <button class="bar-btn" type="button" ${a} aria-label="分享这套阵容">${u("share",20)}<span>分享</span></button>
  </div>`}function Wn(t){return`<section class="planner-cta" aria-label="在阵容工坊中调整这套阵容">
    <span class="planner-cta-icon">${u("layers",22)}</span>
    <div class="planner-cta-text"><b>把这套阵容带进阵容工坊</b><p>自动放入 ${t.units.length} 名英雄、核心装备与推荐星级；可自行改站位、换装备，实时看羁绊与手牌匹配。</p></div>
    <a class="btn btn-primary btn-sm planner-cta-btn" href="#/planner/comp/${encodeURIComponent(t.id)}">调整站位 ${u("arrowRight",14)}</a>
  </section>`}function Qa(t){let e=n.snapshot?.comps.find(c=>c.id===t.params.id);if(!e)return`
      <div class="view detail-missing">
        <div class="detail-topbar detail-topbar-plain"><a class="icon-btn glass" href="#/comps" aria-label="返回阵容雷达">${u("chevronLeft",20)}</a></div>
        ${G({iconName:"comps",title:"没有找到这套阵容",text:"阵容聚类会随版本和筛选范围变化，去阵容雷达看看当前的成型阵容。",actionHtml:'<a class="btn btn-primary" href="#/comps">返回阵容雷达</a>'})}
      </div>`;let a=n.snapshot,s=e.builds?.[0]?.unitId||e.units[0],i=n.championById.get(s)||n.championById.get(e.units[0]),r=e.trends?.[0]?.avgPlace,l=e.trends?.[e.trends.length-1]?.avgPlace,p=r!=null&&l!=null?`${x(r,2)} → ${x(l,2)}`:"",d=r!=null&&l!=null&&l<=r;return`
  <div class="view detail-page comp-detail">
    <section class="comp-hero" style="--comp-art:url('${o(i?.splash||"")}')" aria-labelledby="comp-title">
      <span class="comp-hero-art" aria-hidden="true"></span>
      <span class="comp-hero-shade" aria-hidden="true"></span>
      <div class="detail-topbar">
        <a class="icon-btn glass" href="#/comps" aria-label="返回阵容雷达">${u("chevronLeft",20)}</a>
        <button class="icon-btn glass" type="button" data-action="share" data-share-path="/comp/${encodeURIComponent(e.id)}" data-share-title="${o(e.title)}" data-share-text="${o(`${e.title}：前四率 ${v(e.top4Rate,1)}，登顶率 ${v(e.winRate,1)}。`)}" aria-label="分享阵容">${u("share",19)}</button>
      </div>
      <div class="comp-hero-content">
        <div class="unit-kicker"><span>阵容雷达</span><span class="unit-kicker-sep"></span><span>第 ${e.rank} 名 / ${a.comps.length} 套</span><span class="unit-kicker-sep"></span><span>${o(a.patch.label)}</span></div>
        <div class="comp-title-line"><h1 id="comp-title">${o(e.title)}</h1>${M(e.tier,"lg")}</div>
        <div class="comp-subline">${o(e.featured?.length?`核心 ${e.featured.join(" · ")}`:"成型阵容")}<span>·</span>${e.units.length} 人口<span>·</span>${o(e.leveling)}</div>
        <div class="unit-traits">${e.traits.slice(0,4).map(c=>Pt(c)).join("")}</div>
      </div>
    </section>

    <div class="detail-body">
      ${O(a)}
      <div class="detail-context">
        <button class="filter-trigger" type="button" data-action="open-filter">${u("sliders",15)}<span>${o(a.filter.rankLabel)} · ${o(a.filter.daysLabel)}</span>${u("chevronDown",13)}</button>
        <button class="update-pill" type="button" data-action="open-info">${kt(a)}<span class="update-time">${o(z(a.updatedAt))} 更新</span>${u("info",13)}</button>
      </div>

      <section class="kpi-grid" aria-label="阵容核心指标">${jn(e)}</section>
      ${Gn(e)}
      ${Wn(e)}

      <section class="panel members-panel" aria-labelledby="members-heading">
        <div class="panel-head">
          <div><h2 id="members-heading">阵容成员</h2><p>${e.units.length} 人成型 · 带光点的为核心装备携带者，点击可查看英雄</p></div>
        </div>
        ${zn(e)}
      </section>

      <section class="panel builds-panel" aria-labelledby="builds-heading">
        <div class="panel-head">
          <div><h2 id="builds-heading">核心出装</h2><p>这套阵容中实际出现最多的三件套</p></div>
          <span class="panel-note">按场次排序</span>
        </div>
        ${Yn(e)}
      </section>

      <div class="comp-detail-grid">
        <section class="panel top-items-panel" aria-labelledby="top-items-heading">
          <div class="panel-head"><div><h2 id="top-items-heading">热门装备</h2><p>阵容内携带最多的装备</p></div></div>
          ${Kn(e)}
        </section>
        <section class="panel traits-panel" aria-labelledby="comp-traits-heading">
          <div class="panel-head"><div><h2 id="comp-traits-heading">羁绊构成</h2><p>已激活的羁绊与独特羁绊</p></div></div>
          ${Vn(e)}
        </section>
      </div>

      ${e.trends?.length>=2?`<section class="panel trend-panel" aria-labelledby="comp-trend-heading">
        <div class="panel-head">
          <div><h2 id="comp-trend-heading">近 ${e.trends.length} 日走势</h2><p>平均名次 · 数值越低越好，曲线向上代表走强</p></div>
          <span class="mood-chip ${d?"mood-up":"mood-down"}">${p}</span>
        </div>
        ${Fa(e.trends)}
      </section>`:""}

      <p class="detail-footnote">阵容由 MetaTFT 对真实对局进行聚类得到，成员、装备和羁绊均可能在实战中灵活调整；平均名次与胜率仅反映当前筛选范围内的历史表现。</p>
    </div>
    ${Qn(e)}
  </div>`}function Wa(){}var Zn=[["score","综合评级"],["top4","前四率最高"],["win","登顶率最高"],["pick","登场率最高"],["avg","平均名次最好"]],Jn=[["score","综合评级"],["top4","前四率最高"],["win","登顶率最高"],["pick","登场率最高"],["avg","平均名次最好"]],ti=[["all","全部"],["regular","常规羁绊"],["unique","独特羁绊"]],ei=[["completed","成装"],["special","特殊"],["emblem","纹章"],["component","散件"]];function Xa(t,e,a="score"){let s=[...t],i=(r,l)=>l.score-r.score||String(r.id).localeCompare(String(l.id));switch(e){case"top4":s.sort((r,l)=>l.top4Rate-r.top4Rate||i(r,l));break;case"win":s.sort((r,l)=>l.winRate-r.winRate||i(r,l));break;case"pick":s.sort((r,l)=>l.pickRate-r.pickRate||i(r,l));break;case"avg":s.sort((r,l)=>r.avgPlace-l.avgPlace||i(r,l));break;default:s.sort((r,l)=>l[a]-r[a]||i(r,l))}return s}function ai(t=n.snapshot,e=n.ui,a=n.itemById){let s=String(e.itemQuery||"").trim().toLowerCase().split(/\s+/).filter(Boolean),i=(t?.items||[]).filter(r=>{let l=a.get(r.id);if(e.itemCategory&&e.itemCategory!=="all"&&r.category!==e.itemCategory)return!1;if(!s.length)return!0;let p=`${l?.name||""} ${at[r.category]||""} ${r.id}`.toLowerCase();return s.every(d=>p.includes(d))});return Xa(i,e.itemSort)}function si(t=n.snapshot,e=n.ui,a=n.traitById){let s=String(e.traitQuery||"").trim().toLowerCase().split(/\s+/).filter(Boolean),i=e.traitKind||"regular",r=(t?.traitSummary||[]).filter(l=>{let p=a.get(l.id);if(i==="regular"&&l.isUnique||i==="unique"&&!l.isUnique)return!1;if(!s.length)return!0;let d=`${p?.name||""} ${l.id} ${l.isUnique?"独特":"常规"}`.toLowerCase();return s.every(c=>d.includes(c))});return Xa(r,e.traitSort||"score")}function ni(t,e){let a=n.itemById.get(t.id);return a?`
  <article class="item-row data-row tier-row-${String(t.tier).toLowerCase()}">
    <button class="data-row-link" type="button" data-action="open-item" data-item-id="${o(t.id)}" aria-label="${o(a.name)}，${at[t.category]||""}，前四率 ${v(t.top4Rate,1)}，查看详情">
      <span class="row-rank num">${String(e).padStart(2,"0")}</span>
      <span class="item-art">${H(t.id,{size:46})}</span>
      <span class="data-row-body">
        <span class="data-row-title"><b>${o(a.name)}</b>${M(t.tier,"sm")}<span class="cat-tag">${o(at[t.category]||"")}</span></span>
        <span class="data-row-sub">登场 ${v(t.pickRate,1)}<span class="dot-sep">·</span>均名 ${x(t.avgPlace,2)}</span>
      </span>
      <span class="data-row-metrics">
        <span><small>前四</small><b class="num">${v(t.top4Rate,1)}</b></span>
        <span><small>登顶</small><b class="num">${v(t.winRate,1)}</b></span>
      </span>
      <span class="row-chev">${u("chevronRight",16)}</span>
    </button>
  </article>`:""}function ii(t,e){let a=n.traitById.get(t.id);return a?`
  <article class="trait-row data-row tier-row-${String(t.tier).toLowerCase()}">
    <button class="data-row-link" type="button" data-action="open-trait" data-trait-id="${o(t.id)}" aria-label="${o(a.name)}，最佳 ${t.units||"—"} 人档位，前四率 ${v(t.top4Rate,1)}，查看详情">
      <span class="row-rank num">${String(e).padStart(2,"0")}</span>
      <span class="trait-art"><img src="${o(a.icon)}" width="42" height="42" alt="" loading="lazy" decoding="async"></span>
      <span class="data-row-body">
        <span class="data-row-title"><b>${o(a.name)}</b>${M(t.tier,"sm")}<span class="cat-tag">${t.isUnique?"独特":`${t.units||"—"} 人`}</span></span>
        <span class="data-row-sub">登场 ${v(t.pickRate,1)}<span class="dot-sep">·</span>均名 ${x(t.avgPlace,2)}</span>
      </span>
      <span class="data-row-metrics">
        <span><small>前四</small><b class="num">${v(t.top4Rate,1)}</b></span>
        <span><small>登顶</small><b class="num">${v(t.winRate,1)}</b></span>
      </span>
      <span class="row-chev">${u("chevronRight",16)}</span>
    </button>
  </article>`:""}function ri(t,e){if(!t.length)return`${u("info",15)}<span>这个分类下暂时没有符合条件的装备。</span>`;let a=[...t].sort((r,l)=>l.top4Rate-r.top4Rate||l.score-r.score)[0],s=n.itemById.get(a.id),i=e==="all"?"全部装备":`${at[e]||""}榜`;return`${u("bolt",15)}<span>${i}前四率最高：<b>${o(s?.name||"")}</b> <em class="num">${v(a.top4Rate,1)}</em><span class="insight-sub">共 ${t.length} 件 · 登场率 ${v(a.pickRate,1)} · 均名 ${x(a.avgPlace,2)}</span></span>`}function oi(t,e){if(!t.length)return`${u("info",15)}<span>没有找到符合条件的羁绊。</span>`;let a=[...t].sort((r,l)=>l.top4Rate-r.top4Rate||l.score-r.score)[0],s=n.traitById.get(a.id),i=e==="unique"?"独特羁绊":e==="regular"?"常规羁绊":"羁绊";return`${u("bolt",15)}<span>${i}前四率最高：<b>${o(s?.name||"")}</b> <em class="num">${v(a.top4Rate,1)}</em><span class="insight-sub">${a.units?`最佳 ${a.units} 人档位`:"最佳档位"} · 共 ${t.length} 个 · 已过滤低样本档位</span></span>`}function li(t,e){if(!t.length)return G({iconName:"search",title:"没有找到匹配的装备",text:"试试“无尽”“水银”等装备名，或者切回全部分类。",actionHtml:'<button class="btn btn-soft" type="button" data-item-reset>重置装备筛选</button>'});let a=t.slice(0,e);return`
    <div class="data-list">${a.map((s,i)=>ni(s,i+1)).join("")}</div>
    <div class="list-foot">
      <span class="list-count">已展示 ${a.length} / ${t.length} 件</span>
      ${t.length>a.length?`<button class="btn btn-soft load-more-btn" type="button" data-item-more>显示更多装备 ${u("chevronDown",16)}</button>`:`<span class="list-complete">${u("check",14)} 已到底部</span>`}
    </div>`}function ci(t,e){if(!t.length)return G({iconName:"search",title:"没有找到匹配的羁绊",text:"试试“法师”“护卫”等羁绊名，或者切换羁绊类型。",actionHtml:'<button class="btn btn-soft" type="button" data-trait-reset>重置羁绊筛选</button>'});let a=t.slice(0,e);return`
    <div class="data-list">${a.map((s,i)=>ii(s,i+1)).join("")}</div>
    <div class="list-foot">
      <span class="list-count">已展示 ${a.length} / ${t.length} 个</span>
      ${t.length>a.length?`<button class="btn btn-soft load-more-btn" type="button" data-trait-more>显示更多羁绊 ${u("chevronDown",16)}</button>`:`<span class="list-complete">${u("check",14)} 已到底部</span>`}
    </div>`}function Za(){let t=n.snapshot,e=n.ui,a=e.itemTab==="traits"?"traits":"items",s={all:t.items.length};for(let i of t.items)s[i.category]=(s[i.category]||0)+1;return`
  ${st()}
  <div class="view view-enter items-view">
    ${xt({eyebrow:`LIBRARY · SET ${n.catalog.setNumber} · ${t.patch.label}`,title:"装备与羁绊",lead:"装备决定上限，羁绊决定体系。找到真正的版本答案。"})}
    ${bt()}
    ${O(t)}
    <div class="segmented-tabs" role="tablist" aria-label="资料类型">
      <button id="items-tab" class="seg-tab ${a==="items"?"is-active":""}" type="button" role="tab" aria-selected="${a==="items"}" aria-controls="items-panel" tabindex="${a==="items"?0:-1}" data-data-tab="items">${u("items",17)} 装备强度 <small>${t.items.length}</small></button>
      <button id="traits-tab" class="seg-tab ${a==="traits"?"is-active":""}" type="button" role="tab" aria-selected="${a==="traits"}" aria-controls="traits-panel" tabindex="${a==="traits"?0:-1}" data-data-tab="traits">${u("layers",17)} 羁绊强度 <small>${t.traitSummary.length}</small></button>
    </div>

    <section id="items-panel" role="tabpanel" aria-labelledby="items-tab" ${a==="items"?"":"hidden"}>
      <div class="search-row">
        <label class="search-box" for="item-search">
          ${u("search",18)}
          <input id="item-search" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="搜索装备，如：无尽、水银" value="${o(e.itemQuery)}" aria-label="搜索装备">
          <button class="search-clear" type="button" data-item-clear aria-label="清空装备搜索" ${e.itemQuery?"":"hidden"}>${u("close",15)}</button>
        </label>
        <label class="select-wrap" for="item-sort">
          <span class="sr-only">装备排序方式</span>
          <select id="item-sort" class="sort-select" aria-label="装备排序方式">
            ${Zn.map(([i,r])=>`<option value="${i}" ${e.itemSort===i?"selected":""}>${r}</option>`).join("")}
          </select>
          ${u("chevronDown",14)}
        </label>
      </div>
      <div class="cost-row category-row" role="group" aria-label="按装备类型筛选">
        <button class="cost-chip ${e.itemCategory==="all"?"is-active":""}" type="button" data-item-category="all" aria-pressed="${e.itemCategory==="all"}">全部 <small>${s.all}</small></button>
        ${ei.map(([i,r])=>`<button class="cost-chip ${e.itemCategory===i?"is-active":""}" type="button" data-item-category="${i}" aria-pressed="${e.itemCategory===i}">${o(r)} <small>${s[i]||0}</small></button>`).join("")}
      </div>
      <div class="insight-strip" id="item-insight"></div>
      <div class="list-summary"><span id="item-count"></span><span class="list-summary-note">点击装备查看热门携带英雄</span></div>
      <div id="item-list" aria-live="polite"></div>
    </section>

    <section id="traits-panel" role="tabpanel" aria-labelledby="traits-tab" ${a==="traits"?"":"hidden"}>
      <div class="search-row">
        <label class="search-box" for="trait-search">
          ${u("search",18)}
          <input id="trait-search" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="搜索羁绊，如：护卫、法师" value="${o(e.traitQuery)}" aria-label="搜索羁绊">
          <button class="search-clear" type="button" data-trait-clear aria-label="清空羁绊搜索" ${e.traitQuery?"":"hidden"}>${u("close",15)}</button>
        </label>
        <label class="select-wrap" for="trait-sort">
          <span class="sr-only">羁绊排序方式</span>
          <select id="trait-sort" class="sort-select" aria-label="羁绊排序方式">
            ${Jn.map(([i,r])=>`<option value="${i}" ${(e.traitSort||"score")===i?"selected":""}>${r}</option>`).join("")}
          </select>
          ${u("chevronDown",14)}
        </label>
      </div>
      <div class="cost-row category-row" role="group" aria-label="按羁绊类型筛选">
        ${ti.map(([i,r])=>`<button class="cost-chip ${(e.traitKind||"regular")===i?"is-active":""}" type="button" data-trait-kind="${i}" aria-pressed="${(e.traitKind||"regular")===i}">${o(r)}</button>`).join("")}
      </div>
      <div class="insight-strip" id="trait-insight"></div>
      <div class="list-summary"><span id="trait-count"></span><span class="list-summary-note">展示各羁绊的最佳档位</span></div>
      <div id="trait-list" aria-live="polite"></div>
    </section>

    ${Ct(t)}
  </div>`}function Ja(t){let e=n.snapshot,a=n.ui,s=[...t.querySelectorAll("[data-data-tab]")],i={items:t.querySelector("#items-panel"),traits:t.querySelector("#traits-panel")},r=(E,{focus:F=!1}={})=>{let ot=E==="traits"?"traits":"items";n.ui.itemTab=ot;for(let lt of s){let be=lt.dataset.dataTab===ot;lt.classList.toggle("is-active",be),lt.setAttribute("aria-selected",String(be)),lt.tabIndex=be?0:-1,be&&F&&lt.focus({preventScroll:!0})}for(let lt of Object.keys(i))i[lt]&&(i[lt].hidden=lt!==ot)},l=t.querySelector(".segmented-tabs");l?.addEventListener("click",E=>{let F=E.target.closest("[data-data-tab]");F&&(r(F.dataset.dataTab),n.prefs.haptics&&N(6))}),l?.addEventListener("keydown",E=>{if(E.key!=="ArrowLeft"&&E.key!=="ArrowRight")return;E.preventDefault();let F=s.findIndex(lt=>lt.dataset.dataTab===n.ui.itemTab),ot=s[(F+(E.key==="ArrowRight"?1:s.length-1))%s.length];r(ot.dataset.dataTab,{focus:!0})}),r(a.itemTab);let p=t.querySelector("#item-search"),d=t.querySelector("#item-sort"),c=t.querySelector("[data-item-clear]"),m=t.querySelector('[aria-label="按装备类型筛选"]'),h=t.querySelector("#item-list"),f=t.querySelector("#item-count"),$=t.querySelector("#item-insight"),g=()=>{let E=ai(e,n.ui,n.itemById);h.innerHTML=li(E,n.ui.itemLimit),f.textContent=`${E.length} 件装备`,$.innerHTML=ri(E,n.ui.itemCategory),c&&(c.hidden=!n.ui.itemQuery),p&&(p.value=n.ui.itemQuery),d&&(d.value=n.ui.itemSort),m?.querySelectorAll("[data-item-category]").forEach(F=>{let ot=F.dataset.itemCategory===n.ui.itemCategory;F.classList.toggle("is-active",ot),F.setAttribute("aria-pressed",String(ot))})};p?.addEventListener("input",()=>{n.ui.itemQuery=p.value,n.ui.itemLimit=12,g()}),c?.addEventListener("click",()=>{n.ui.itemQuery="",n.ui.itemLimit=12,g(),p?.focus({preventScroll:!0})}),d?.addEventListener("change",()=>{n.ui.itemSort=d.value,n.ui.itemLimit=12,n.prefs.haptics&&N(6),g()}),m?.addEventListener("click",E=>{let F=E.target.closest("[data-item-category]");F&&(n.ui.itemCategory=F.dataset.itemCategory,n.ui.itemLimit=12,n.prefs.haptics&&N(6),g())}),h?.addEventListener("click",E=>{E.target.closest("[data-item-more]")?(n.ui.itemLimit+=12,g()):E.target.closest("[data-item-reset]")&&(n.ui.itemCategory="all",n.ui.itemQuery="",n.ui.itemLimit=12,g())});let S=t.querySelector("#trait-search"),b=t.querySelector("#trait-sort"),y=t.querySelector("[data-trait-clear]"),L=t.querySelector('[aria-label="按羁绊类型筛选"]'),I=t.querySelector("#trait-list"),B=t.querySelector("#trait-count"),W=t.querySelector("#trait-insight"),yt=()=>{let E=si(e,n.ui,n.traitById);I.innerHTML=ci(E,n.ui.traitLimit),B.textContent=`${E.length} 个羁绊`,W.innerHTML=oi(E,n.ui.traitKind||"regular"),y&&(y.hidden=!n.ui.traitQuery),S&&(S.value=n.ui.traitQuery),b&&(b.value=n.ui.traitSort||"score"),L?.querySelectorAll("[data-trait-kind]").forEach(F=>{let ot=F.dataset.traitKind===(n.ui.traitKind||"regular");F.classList.toggle("is-active",ot),F.setAttribute("aria-pressed",String(ot))})};S?.addEventListener("input",()=>{n.ui.traitQuery=S.value,n.ui.traitLimit=12,yt()}),y?.addEventListener("click",()=>{n.ui.traitQuery="",n.ui.traitLimit=12,yt(),S?.focus({preventScroll:!0})}),b?.addEventListener("change",()=>{n.ui.traitSort=b.value,n.ui.traitLimit=12,n.prefs.haptics&&N(6),yt()}),L?.addEventListener("click",E=>{let F=E.target.closest("[data-trait-kind]");F&&(n.ui.traitKind=F.dataset.traitKind,n.ui.traitLimit=12,n.prefs.haptics&&N(6),yt())}),I?.addEventListener("click",E=>{E.target.closest("[data-trait-more]")?(n.ui.traitLimit+=12,yt()):E.target.closest("[data-trait-reset]")&&(n.ui.traitKind="regular",n.ui.traitQuery="",n.ui.traitLimit=12,yt())}),g(),yt()}function ts(t){let e=n.itemById.get(t),a=n.snapshot,s=a?.items?.find(m=>m.id===t)||null;if(!e){k("未找到这件装备的信息",{tone:"warn"});return}let i=new Map((a?.units||[]).map(m=>[m.id,m])),r=(a?.itemHolders?.[t]||[]).map(m=>n.championById.get(m)).filter(Boolean).slice(0,6),l=(e.composition||[]).filter(Boolean),p=l.map(m=>n.catalog.items.find(h=>h.name===m)).filter(Boolean),d=s?.tier?`综合评级 ${s.tier} 级`:"当前范围样本较少",c=`
    <div class="item-sheet-top">
      <div class="item-sheet-icon">${H(t,{size:76})}</div>
      <div class="item-sheet-info">
        <div class="sheet-tag-row"><span class="cat-tag">${o(at[s?.category||e.category]||"装备")}</span>${s?M(s.tier):""}</div>
        <p>${o(d)}</p>
        ${s?`<span class="item-sheet-rank">${v(s.pickRate,1)} 登场率 <i></i> 均名 ${x(s.avgPlace,2)}</span>`:""}
      </div>
    </div>
    ${s?`<div class="sheet-kpis">
      <div><span>登顶率</span><b class="num">${v(s.winRate,1)}</b><small>第 1 名占比</small></div>
      <div><span>前四率</span><b class="num">${v(s.top4Rate,1)}</b><small>吃分率</small></div>
      <div><span>登场率</span><b class="num">${v(s.pickRate,1)}</b><small>携带频率</small></div>
      <div><span>平均名次</span><b class="num">${x(s.avgPlace,2)}</b><small>越低越好</small></div>
    </div>`:'<p class="panel-empty">当前筛选范围内这件装备的登场率过低，未纳入排行榜。</p>'}
    ${l.length?`<section class="sheet-section"><h4>合成路径</h4><div class="recipe-row">${l.map((m,h)=>{let f=p.find($=>$.name===m);return`${h?'<span class="recipe-plus">+</span>':""}<span class="recipe-part">${f?H(f.id,{size:26}):""}<span>${o(m)}</span></span>`}).join("")}</div></section>`:""}
    ${e.desc?`<section class="sheet-section"><h4>装备效果</h4><p class="sheet-desc">${o(e.desc)}</p></section>`:""}
    <section class="sheet-section">
      <h4>热门携带英雄</h4>
      ${r.length?`<div class="holder-list">${r.map(m=>{let h=i.get(m.id);return`<a class="holder-row" href="#/hero/${encodeURIComponent(m.id)}">
                  <span class="holder-avatar cost-ring-${m.cost}"><img src="${o(m.asset)}" width="40" height="40" alt="" loading="lazy" decoding="async"></span>
                  <span class="holder-info"><b>${o(m.name)}</b><small>${m.traits.slice(0,2).map(o).join(" · ")}</small></span>
                  <span class="holder-stats">${h?`<b class="num">${v(h.top4Rate,1)}</b><small>前四率</small>`:`<small>${m.cost} 费</small>`}</span>
                  ${u("chevronRight",15,"muted-ico")}
                </a>`}).join("")}</div>`:'<p class="panel-empty">暂无热门携带英雄数据。</p>'}
    </section>
    <p class="sheet-note">${u("info",13)} 数据基于 MetaTFT 公开聚合结果；装备强度与英雄、阵容搭配相关，请结合实战阵容选择。</p>`;P({title:e.name,subtitle:`${at[s?.category||e.category]||"装备"} · ${a?.filter?.rankLabel||""} ${a?.filter?.daysLabel||""}`,html:c,className:"item-sheet",onMount({body:m,close:h}){m.addEventListener("click",f=>{f.target.closest("a[href]")&&h()})}})}function es(t){let e=n.traitById.get(t),a=n.snapshot;if(!e){k("未找到这个羁绊的信息",{tone:"warn"});return}let s=(a?.traits||[]).filter(d=>d.id===t).sort((d,c)=>d.tierIndex-c.tierIndex),i=(a?.traitSummary||[]).find(d=>d.id===t),r=n.championsByTrait.get(t)||[],l=s.length?`<div class="tier-table" role="table" aria-label="各激活档位的表现">
        <div class="tier-row tier-row-head" role="row"><span>档位</span><span>前四率</span><span>登顶率</span><span>均名</span><span>登场率</span></div>
        ${s.map(d=>`<div class="tier-row ${i?.tierKey===d.tierKey?"is-best":""} ${d.reliable===!1?"is-low-sample":""}" role="row">
            <span><b>${d.isUnique?"独特":`${d.units||"—"} 人`}</b>${i?.tierKey===d.tierKey?"<small>最佳</small>":d.reliable===!1?"<small>样本少</small>":""}</span>
            <span class="num">${v(d.top4Rate,1)}</span>
            <span class="num">${v(d.winRate,1)}</span>
            <span class="num">${x(d.avgPlace,2)}</span>
            <span class="num">${v(d.pickRate,1)}</span>
          </div>`).join("")}
      </div>
      <p class="sheet-note sheet-note-inline">${u("info",13)} 仅将登场率不低于 0.1% 的档位纳入“最佳档位”评选，避免极小样本造成误判；样本少的档位仍列在上表中供参考。</p>`:'<p class="panel-empty">当前数据源暂未提供这个羁绊的档位统计。</p>',p=`
    <div class="trait-sheet-top">
      <div class="trait-sheet-icon"><img src="${o(e.icon)}" width="54" height="54" alt="" loading="lazy" decoding="async"></div>
      <div class="trait-sheet-info">
        <div class="sheet-tag-row">${i?M(i.tier):""}<span class="cat-tag">${i?.isUnique?"独特羁绊":i?`最佳 ${i.units||"—"} 人档位`:"羁绊"}</span></div>
        <p>${i?`前四率 ${v(i.top4Rate,1)} · 登顶率 ${v(i.winRate,1)}`:"查看羁绊效果与可选英雄"}</p>
      </div>
    </div>
    ${e.desc?`<section class="sheet-section"><h4>羁绊效果</h4><p class="sheet-desc">${o(e.desc)}</p><p class="sheet-note sheet-note-inline">${u("info",13)} 文案为数据源中文简介中的效果描述，具体数值与档位加成以游戏内为准。</p></section>`:""}
    <section class="sheet-section"><h4>各档位表现</h4>${l}</section>
    <section class="sheet-section">
      <h4>可入选英雄 <small>${r.length} 位</small></h4>
      ${r.length?`<div class="holder-grid">${r.map(d=>{let c=n.championById.get(d);return`<a class="holder-chip" href="#/hero/${encodeURIComponent(d)}"><img src="${o(c.asset)}" width="36" height="36" alt="" loading="lazy" decoding="async"><span>${o(c.name)}</span><small class="num">${c.cost} 费</small></a>`}).join("")}</div>`:'<p class="panel-empty">当前赛季没有找到属于这个羁绊的英雄。</p>'}
    </section>
    <p class="sheet-note">${u("info",13)} “最佳档位”是各激活档位中综合强度最高的一档，并不代表每局都应强追高人口羁绊。</p>`;P({title:e.name,subtitle:i?i.isUnique?`独特羁绊 · 综合评级 ${i.tier} 级`:`最佳 ${i.units||"—"} 人档位 · 综合评级 ${i.tier} 级`:"羁绊详情",html:p,className:"trait-sheet",onMount({body:d,close:c}){d.addEventListener("click",m=>{m.target.closest("a[href]")&&c()})}})}var as="yishi:v1:planner";var pi=/^YS1-([0-9a-f]{8})-([A-Za-z0-9_-]+)$/,xe=[3,2,4,1,5,0,6],Ve=[...xe.map(t=>t),...xe.map(t=>7+t)],Ge=[...xe.map(t=>21+t),...xe.map(t=>14+t)],ui=[...Ve,...Ge],Ce={value:null};function Qe(t){return t?t instanceof Map?[...t.values()]:Object.values(t):[]}function Gt(t,e){return t?t instanceof Map?t.has(e):Object.prototype.hasOwnProperty.call(t,e):!0}function It(t,e){if(t)return t instanceof Map?t.get(e):t[e]}function ss(t){let e=2166136261;for(let a=0;a<t.length;a+=1)e^=t.charCodeAt(a),e=Math.imul(e,16777619)>>>0;return(e>>>0).toString(16).padStart(8,"0")}function mi(t){let e=new TextEncoder().encode(t),a="";for(let s of e)a+=String.fromCharCode(s);return btoa(a).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"")}function hi(t){let e=t.replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-t.length%4)%4),a=atob(e),s=Uint8Array.from(a,i=>i.charCodeAt(0));return new TextDecoder().decode(s)}function We(t){let e=vt(t),a={v:1,n:e.name,c:e.sourceCompId||void 0,u:e.units.map(i=>[i.id,i.cell,i.star,i.items])},s=mi(JSON.stringify(a));return`YS1-${ss(s)}-${s}`}function Xe(t,e=null){let a=String(t||"").trim();if(a.length>6e3)throw new Error("站位码过长，可能不是弈势站位码");let s=a.match(pi);if(!s)throw new Error("站位码格式不正确，应以 YS1- 开头并包含完整校验段");let[,i,r]=s;if(ss(r)!==i)throw new Error("站位码校验失败，可能复制不完整或被修改");let l;try{l=JSON.parse(hi(r))}catch{throw new Error("站位码内容无法解码，请确认复制完整")}if(!l||l.v!==1||!Array.isArray(l.u))throw new Error("不支持的站位码版本或内容");let p={name:l.n||"导入的阵容",sourceCompId:l.c||null,units:l.u.map(c=>Array.isArray(c)?{id:String(c[0]||""),cell:Number(c[1]),star:Number(c[2]||2),items:Array.isArray(c[3])?c[3].map(String):[]}:c)},d=vt(p,e);if(!d.units.length)throw new Error("站位码里没有当前赛季可用的英雄");return d}function le(t="我的阵容"){return{id:null,name:t,units:[],sourceCompId:null,updatedAt:Date.now()}}function Rt(t){return{id:t?.id||null,name:t?.name||"我的阵容",sourceCompId:t?.sourceCompId||null,updatedAt:t?.updatedAt||Date.now(),units:(t?.units||[]).map(e=>({id:e.id,cell:e.cell,star:e.star,items:[...e.items||[]]}))}}function fi(t){if(!t)return!1;let e=Number(t.stats?.range);if(Number.isFinite(e)&&e<=1)return!0;let a=`${t.role||""} ${t.roleLabel||""}`.toLowerCase();return/tank|fighter|bruiser|juggernaut|guardian|warden|sentinel|vanguard|protector|前排|坦克|战士|护卫|格斗|主宰/.test(a)}function ns(t,e){return(fi(t)?Ve.concat(Ge):Ge.concat(Ve)).find(s=>!e.has(s))}function bi(t,e){let a=new Map,s=new Set;for(let i of t){let r=It(e,i),l=ns(r,s);if(l===void 0)break;s.add(l),a.set(i,l)}return a}function vt(t,e=null){let a=e?.championById||null,s=e?.itemById||null,i=String(t?.name||"我的阵容").trim().slice(0,30)||"我的阵容",r=[],l=new Set,p=new Set,d=null,c=()=>ui.find(m=>!l.has(m));for(let m of Array.isArray(t?.units)?t.units:[]){let h=String(m?.id||"");if(!h||p.has(h)||!Gt(a,h))continue;if(r.length>=10)break;let f=Number(m?.cell);if((!Number.isInteger(f)||f<0||f>=28||l.has(f))&&(f=c(),f===void 0))break;let $=Math.min(3,Math.max(1,Math.round(Number(m?.star)||2))),g=[];for(let S of Array.isArray(m?.items)?m.items:[]){let b=String(S);if(!(!b||g.includes(b)||!Gt(s,b))&&(g.push(b),g.length>=3))break}l.add(f),p.add(h),r.push({id:h,cell:f,star:$,items:g})}return r.sort((m,h)=>m.cell-h.cell),{id:typeof t?.id=="string"?t.id.slice(0,60):null,name:i,units:r,sourceCompId:typeof t?.sourceCompId=="string"?t.sourceCompId.slice(0,40):null,updatedAt:Number.isFinite(t?.updatedAt)?t.updatedAt:Date.now()}}function Ze(t,e){let a=e?.championById||null,s=e?.itemById||null,i=(t?.units||[]).filter(d=>Gt(a,d)).slice(0,10),r=bi(i,a),l=new Map;for(let d of t?.builds||[]){if(!d?.unitId||l.has(d.unitId))continue;let c=(d.itemIds||[]).filter(m=>Gt(s,m)).slice(0,3);l.set(d.unitId,c)}let p=new Set(Array.isArray(t?.avgStars)?t.avgStars:[]);return vt({name:t?.title||"来自阵容雷达",sourceCompId:t?.id||null,units:i.map(d=>({id:d,cell:r.get(d),star:p.has(d)?3:2,items:l.get(d)||[]}))},e)}function Je(t,e,a){let s=Rt(t);if(s.units.length>=10)return{board:s,added:!1,reason:"full"};if(s.units.some(p=>p.id===e))return{board:s,added:!1,reason:"duplicate"};let i=It(a?.championById,e);if(!i)return{board:s,added:!1,reason:"missing"};let r=new Set(s.units.map(p=>p.cell)),l=ns(i,r);return l===void 0?{board:s,added:!1,reason:"full"}:(s.units.push({id:e,cell:l,star:2,items:[]}),s.updatedAt=Date.now(),{board:vt(s,a),added:!0,cell:l})}function Ie(t,e,a){let s=Rt(t);if(!Number.isInteger(a)||a<0||a>=28)return s;let i=s.units.find(l=>l.id===e);if(!i)return s;let r=s.units.find(l=>l.cell===a);return r&&r.id!==e&&(r.cell=i.cell),i.cell=a,s.updatedAt=Date.now(),s}function vi(t,e){if(!t||!(t.category==="emblem"||/Emblem/i.test(t.id||"")||(t.tags||[]).some(r=>/Emblem/i.test(r))))return null;let s=String(t.name||"").replace(/\s*(纹章|徽章|之徽|之冕)\s*$/,"").trim();for(let r of Qe(e))if(r?.id&&(r.name===s||r.name===t.name))return r.id;let i=String(t.id||"").replace(/_Emblem$/i,"").toLowerCase();for(let r of Qe(e))if(r?.id&&r.id.toLowerCase()===i)return r.id;return null}function Qt(t,e){let a=e?.championById||null,s=e?.itemById||null,i=e?.traitById||null,r=new Map,l=(c,m,h)=>{if(!c||!Gt(i,c))return;let f=r.get(c);f||(f={id:c,count:0,units:[],emblems:[]},r.set(c,f)),f.count+=1,h?f.emblems.push(m):f.units.push(m)};for(let c of t?.units||[]){let m=It(a,c.id);if(m){for(let h of m.traitIds||[])l(h,c.id,!1);for(let h of c.items||[])l(vi(It(s,h),i),c.id,!0)}}let p=[...r.values()].map(c=>{let m=It(i,c.id)||{id:c.id,name:c.id,tiers:[]},h=[...m.tiers||[]].sort((b,y)=>Number(b.minUnits)-Number(y.minUnits)),f=-1;for(let b=0;b<h.length;b+=1)c.count>=Number(h[b].minUnits)&&(f=b);let $=f>=0?h[f]:null,g=f+1<h.length?h[f+1]:null,S=!!(m.id&&/_UniqueTrait/i.test(m.id))||h.length===1&&Number(h[0].minUnits)===1;return{id:c.id,name:m.name||c.id,icon:m.icon||"",count:c.count,units:c.units,emblems:c.emblems,tiers:h.map((b,y)=>({minUnits:Number(b.minUnits),style:Number(b.style)||1,active:y===f})),activeStyle:$?Number($.style)||1:0,activeMin:$?Number($.minUnits):0,nextMin:g?Number(g.minUnits):null,nextStyle:g?Number(g.style)||1:null,missing:g?Math.max(0,Number(g.minUnits)-c.count):null,isUnique:S}}),d=c=>c.activeStyle?c.isUnique?7:{5:6,3:5,1:4,4:6}[c.activeStyle]||4:c.count>0?1:0;return p.sort((c,m)=>d(m)-d(c)||m.count-c.count||c.name.localeCompare(m.name,"zh-CN"))}function is(t,e,a,s=4){let i=a?.championById||null,r=a?.traitById||null,l=new Set((e?.units||[]).map(d=>d.id)),p=[];for(let d of t||[]){if(d.isUnique||!d.nextMin||!d.missing||d.missing<1||d.missing>3)continue;let c=It(r,d.id),m=Qe(i).filter(h=>h&&!l.has(h.id)&&(h.traitIds||[]).includes(d.id)).sort((h,f)=>(Number(h.cost)||0)-(Number(f.cost)||0)||String(h.name).localeCompare(String(f.name),"zh-CN")).slice(0,4);m.length&&p.push({trait:d,missing:d.missing,candidates:m})}return p.sort((d,c)=>d.missing-c.missing||(Number(d.trait.nextMin)||0)-(Number(c.trait.nextMin)||0)).slice(0,s)}function rs(t,e,a,s=3){let i=(t?.units||[]).map(d=>d.id),r=new Set(i);if(!r.size)return[];let l=new Set(Qt(t,a).filter(d=>d.activeStyle>0).map(d=>d.id)),p=[];for(let d of e?.comps||[]){let c=(d.units||[]).filter(y=>Gt(a?.championById,y));if(!c.length)continue;let m=c.filter(y=>r.has(y)).length;if(!m)continue;let h=m/c.length,f=m/r.size,$=new Set((d.traits||[]).map(y=>y.id)),g=[...$].filter(y=>l.has(y)),S=$.size?g.length/$.size:0,b=.55*h+.3*f+.15*S;p.push({comp:d,score:b,overlap:m,coverage:h,retention:f,sharedTraitIds:g,missing:c.filter(y=>!r.has(y)),extra:i.filter(y=>!c.includes(y))})}return p.sort((d,c)=>c.score-d.score||(c.comp.top4Rate||0)-(d.comp.top4Rate||0)).slice(0,s)}function os(t,e){let a=vt(t,e),s=[`弈势 · 阵容工坊｜${a.name}`,`人口：${a.units.length}/10`],i=a.units.slice().sort((l,p)=>l.cell-p.cell).map(l=>{let p=It(e?.championById,l.id),d=(l.items||[]).map(c=>It(e?.itemById,c)?.name||c).join("、");return`· ${"★".repeat(l.star)} ${p?.name||l.id}${d?`｜${d}`:""}`});i.length&&s.push("英雄：",...i);let r=Qt(a,e).filter(l=>l.activeStyle>0);return r.length&&s.push("羁绊：",...r.map(l=>`· ${l.name} ${l.count}（${l.isUnique?"独特":`${l.nextMin?`${l.activeMin}/${l.nextMin} · `:""}${ce(l.activeStyle)}`}）`)),s.push(`站位码：${We(a)}`),s.join(`
`)}function ce(t){return{1:"铜",3:"银",5:"金",6:"棱彩",4:"独特"}[Number(t)]||""}function ls(){try{if(typeof localStorage<"u")return localStorage}catch{}return null}function de(){let t=ls(),e=Ce.value;if(t)try{e=t.getItem(as)}catch{e=Ce.value}if(!e)return{version:1,draft:null,boards:[],sourceKey:null};try{let a=JSON.parse(e);return{version:1,draft:a?.draft&&typeof a.draft=="object"?a.draft:null,boards:Array.isArray(a?.boards)?a.boards.filter(s=>s&&typeof s=="object").slice(0,20):[],sourceKey:typeof a?.sourceKey=="string"?a.sourceKey.slice(0,520):null}}catch{return{version:1,draft:null,boards:[],sourceKey:null}}}function ta(t){let e={version:1,draft:t.draft||null,boards:Array.isArray(t.boards)?t.boards.slice(0,20):[],sourceKey:typeof t.sourceKey=="string"?t.sourceKey.slice(0,520):null};Ce.value=JSON.stringify(e);let a=ls();if(!a)return e;try{a.setItem(as,Ce.value)}catch{}return e}function cs(){return de()}function Wt(t,e=void 0){let a=de();return a.draft=Rt(t),e!==void 0&&(a.sourceKey=e?String(e).slice(0,250):null),ta(a).draft}function Xt(){return de().boards.map(t=>Rt(t))}function ds(t){let e=de(),a=Rt(t);a.id||(a.id=`p${Date.now().toString(36)}${Math.random().toString(36).slice(2,6)}`),a.updatedAt=Date.now();let s=e.boards.findIndex(i=>i.id===a.id);return s>=0&&e.boards.splice(s,1),e.boards.unshift(a),e.boards=e.boards.slice(0,20),e.draft=Rt(a),ta(e),Rt(a)}function ps(t){let e=de();return e.boards=e.boards.filter(a=>a.id!==t),ta(e),e.boards.map(a=>Rt(a))}var nt="1.2.7",Me="yishi-live/yishi-tft-live",fs=`https://api.github.com/repos/${Me}/releases/latest`,Re=`https://github.com/${Me}/releases`,$i=`https://github.com/${Me}`,us=!1;function ms(t){return String(t||"0").trim().replace(/^v/i,"").split(/[.\-+]/).map(e=>parseInt(e,10)||0)}function ea(t,e){let a=ms(t),s=ms(e),i=Math.max(a.length,s.length);for(let r=0;r<i;r+=1)if((a[r]||0)!==(s[r]||0))return(a[r]||0)>(s[r]||0);return!1}function Ee(t){let e=String(t||"");return/^https:\/\/github\.com\//.test(e)?e:Re}function bs(t){return String(t||"").replace(/```[\s\S]*?```/g," ").replace(/[#>*_`\[\]()!-]+/g," ").replace(/\s+/g," ").trim().slice(0,420)}function gi(){return`
  <section class="me-card update-card" aria-labelledby="update-heading">
    <div class="me-card-head">
      <div><div class="eyebrow">APP UPDATE</div><h2 id="update-heading">应用更新</h2></div>
      <span class="cat-tag">v${o(nt)}</span>
    </div>
    <button class="setting-row setting-button" type="button" data-me-update>
      <span class="setting-ico">${u("refresh",18)}</span>
      <span class="setting-text"><b>检查更新</b><small>从 GitHub Releases 检查最新版本并获取新 APK</small></span>
      <span class="setting-value">检查 ${u("chevronRight",14)}</span>
    </button>
    <label class="setting-row">
      <span class="setting-ico">${u("sparkles",18)}</span>
      <span class="setting-text"><b>启动时检查更新</b><small>默认开启：每次启动弹出开屏提示，可勾选「下次不再提示」</small></span>
      <input type="checkbox" class="switch-input" data-pref-toggle="updateStartupPrompt" ${n.prefs.updateStartupPrompt!==!1?"checked":""}>
      <span class="switch" aria-hidden="true"></span>
    </label>
  </section>`}function yi(){let t=n.snapshot,e=n.favorites.units.length+n.favorites.comps.length,a=n.standalone;return`
  <section class="profile-card" aria-label="本地档案">
    <div class="profile-main">
      <div class="profile-avatar">${Kt(46)}</div>
      <div class="profile-info">
        <div class="eyebrow">LOCAL PROFILE</div>
        <h2>本地弈士</h2>
        <p>${a?"已作为应用运行 · 数据仅保存在本机":"无需登录 · 收藏与偏好只保存在这台设备"}</p>
      </div>
      <span class="profile-live">${kt(t)}</span>
    </div>
    <div class="profile-stats">
      <div><b class="num">${e}</b><span>收藏</span></div>
      <div><b class="num">${n.compare.length}</b><span>待对比</span></div>
      <div><b class="num">${n.favorites.units.length}</b><span>收藏英雄</span></div>
      <div><b class="num">${n.favorites.comps.length}</b><span>收藏阵容</span></div>
    </div>
  </section>`}function wi(){let t=n.compare.map(e=>n.championById.get(e)).filter(Boolean);return t.length?`
  <section class="me-card compare-card">
    <div class="me-card-head"><div><div class="eyebrow">VERSUS</div><h2>英雄对比 <small>${t.length} / 3</small></h2></div><a class="text-link" href="#/compare">详情 ${u("arrowRight",13)}</a></div>
    <div class="compare-strip">
      ${t.map(e=>`<div class="compare-chip">
          <a href="#/hero/${encodeURIComponent(e.id)}" aria-label="查看 ${o(e.name)}"><img src="${o(e.asset)}" width="46" height="46" alt="" loading="lazy" decoding="async"><span>${o(e.name)}</span></a>
          <button type="button" class="chip-x" data-me-remove-compare="${o(e.id)}" aria-label="从对比中移除 ${o(e.name)}">${u("close",13)}</button>
        </div>`).join("")}
      ${t.length<3?`<a class="compare-add" href="#/compare">${u("plus",18)}<span>添加英雄</span></a>`:""}
    </div>
    <a class="btn btn-primary full-btn" href="#/compare">${u("compare",17)} ${t.length>=2?"查看并排对比":"继续添加英雄并对比"}</a>
  </section>`:`
    <section class="me-card compare-card">
      <div class="me-card-head"><div><div class="eyebrow">VERSUS</div><h2>英雄对比</h2></div>${u("compare",20,"muted-ico")}</div>
      <p class="me-card-desc">把 2–3 位英雄放在一起，对比登顶率、前四率、登场率与出装。选人不再凭感觉。</p>
      <a class="btn btn-soft full-btn" href="#/compare">${u("plus",16)} 选择英雄开始对比</a>
    </section>`}function ki(){let t=Xt().length;return`
  <section class="me-card compare-card planner-me-card">
    <div class="me-card-head"><div><div class="eyebrow">TEAM PLANNER</div><h2>阵容工坊</h2></div>${u("layers",20,"muted-ico")}</div>
    <p class="me-card-desc">摆自己的 4×7 站位板、配装备、升星，实时看羁绊与纹章；还能根据手里的英雄匹配最契合的阵容。本机保存、可分享中文站位码。</p>
    <div class="planner-me-stats"><span><b class="num">${t}</b><small>本机阵容板</small></span><span><b>离线可用</b><small>不登录 · 不上传</small></span></div>
    <a class="btn btn-primary full-btn" href="#/planner">${u("layers",17)} 打开阵容工坊 ${u("arrowRight",14)}</a>
  </section>`}function Si(){let t=window.__YISHI_LOCAL_MODE__?"":' target="_blank" rel="noopener noreferrer"';return`
  <section class="me-card star-card" aria-labelledby="star-heading">
    <div class="me-card-head">
      <div><div class="eyebrow">OPEN SOURCE · GITHUB</div><h2 id="star-heading">喜欢弈势？去 GitHub 点个 Star</h2></div>
      <span class="star-card-medal" aria-hidden="true">${ct("star",20)}</span>
    </div>
    <p class="me-card-desc">弈势是公开源码的独立项目。点一颗 Star，能让更多人看到它，也方便你关注后续更新与反馈问题。</p>
    <a class="btn btn-primary full-btn star-cta" href="${$i}"${t} aria-label="去 GitHub 为弈势点 Star">${ct("star",17)} 去 GitHub 点 Star ${u("external",14)}</a>
    <p class="sheet-note">${u("info",13)} 点击后会打开 GitHub 仓库；安装版会交给系统浏览器，不会上传你的设备数据。</p>
  </section>`}function vs(){let t=n.ui.meFavTab==="comps"?"comps":"units",e=n.snapshot;if(t==="units"){let s=n.favorites.units.filter(i=>n.championById.has(i));return s.length?`<div class="fav-list">${s.map(i=>{let r=n.championById.get(i),l=e.units.find(p=>p.id===i);return`<article class="fav-row">
          <a class="fav-row-main" href="#/hero/${encodeURIComponent(i)}">
            <span class="fav-avatar cost-ring-${r.cost}"><img src="${o(r.asset)}" width="46" height="46" alt="" loading="lazy" decoding="async"></span>
            <span class="fav-info"><b>${o(r.name)}</b><small>${r.traits.slice(0,2).map(o).join(" · ")} · ${r.cost} 费</small></span>
            <span class="fav-stat">${l?`<b class="num">${v(l.winRate,1)}</b><small>登顶率</small>`:"<small>当前范围暂无</small>"}</span>
          </a>
          <button class="icon-btn fav-row-remove" type="button" data-me-remove-fav="units" data-id="${o(i)}" aria-label="取消收藏 ${o(r.name)}">${ct("star",18)}</button>
        </article>`}).join("")}</div>`:G({iconName:"star",title:"还没有收藏英雄",text:"在英雄榜或英雄详情页点星标，常看的英雄就会出现在这里。",actionHtml:'<a class="btn btn-soft" href="#/heroes">去英雄榜看看</a>'})}let a=n.favorites.comps;return a.length?`<div class="fav-list">${a.map(s=>{let i=e.comps.find(l=>l.id===s),r=i?`${i.leveling} · ${i.units.length} 人`:"当前筛选范围暂无该阵容";return`<article class="fav-row">
        <a class="fav-row-main" href="${i?`#/comp/${encodeURIComponent(s)}`:"#/comps"}">
          <span class="fav-avatar fav-avatar-comp">${i?M(i.tier):u("comps",20)}</span>
          <span class="fav-info"><b>${o(i?.title||`收藏的阵容 #${s}`)}</b><small>${o(r)}</small></span>
          <span class="fav-stat">${i?`<b class="num">${v(i.top4Rate,1)}</b><small>前四率</small>`:"<small>—</small>"}</span>
        </a>
        <button class="icon-btn fav-row-remove" type="button" data-me-remove-fav="comps" data-id="${o(s)}" aria-label="取消收藏阵容">${ct("star",18)}</button>
      </article>`}).join("")}</div>`:G({iconName:"star",title:"还没有收藏阵容",text:"在阵容详情页点星标，看到想试的阵容先存起来。",actionHtml:'<a class="btn btn-soft" href="#/comps">去阵容雷达</a>'})}function Li(){let t=n.standalone;return`
  <section class="me-card install-card" id="install-card">
    <div class="install-card-top">
      <div class="install-card-icon">${u("download",22)}</div>
      <div><div class="eyebrow">APP MODE</div><h2>${t?"已安装为应用":"把弈势装进手机"}</h2><p class="me-card-desc">${t?"当前正以全屏独立窗口运行，桌面启动更顺手。":"添加到主屏幕，像原生 App 一样全屏启动，支持离线缓存最近快照。"}</p></div>
    </div>
    <div class="install-card-actions">
      <button class="btn btn-primary full-btn" type="button" data-me-install>${u(t?"check":"download",17)} ${t?"正在应用模式运行":n.installPrompt?"立即安装到手机":"查看安装方法"}</button>
      <button class="btn btn-soft full-btn" type="button" data-me-share>${u("qr",17)} 扫码在手机上打开 / 分享给好友</button>
    </div>
  </section>`}function xi(){let t=zt();return`
  <section class="me-card prefs-card">
    <div class="me-card-head"><div><div class="eyebrow">PREFERENCES</div><h2>偏好设置</h2></div></div>
    <button class="setting-row setting-button" type="button" data-action="open-filter">
      <span class="setting-ico">${u("sliders",18)}</span>
      <span class="setting-text"><b>默认数据范围</b><small>段位与时间窗口，全站榜单联动</small></span>
      <span class="setting-value">${o(t.rank)} · ${o(t.days)} ${u("chevronRight",14)}</span>
    </button>
    <label class="setting-row">
      <span class="setting-ico">${u("bolt",18)}</span>
      <span class="setting-text"><b>自动同步实时更新</b><small>服务端数据更新后自动刷新当前页面</small></span>
      <input type="checkbox" class="switch-input" data-pref-toggle="autoRefresh" ${n.prefs.autoRefresh?"checked":""}>
      <span class="switch" aria-hidden="true"></span>
    </label>
    <label class="setting-row">
      <span class="setting-ico">${u("target",18)}</span>
      <span class="setting-text"><b>触感反馈</b><small>在支持的手机上，切换筛选时给出轻微振动</small></span>
      <input type="checkbox" class="switch-input" data-pref-toggle="haptics" ${n.prefs.haptics?"checked":""}>
      <span class="switch" aria-hidden="true"></span>
    </label>
  </section>`}function Ci(){let t=n.snapshot;return`
  <section class="me-card about-card">
    <div class="me-card-head"><div><div class="eyebrow">ABOUT THE DATA</div><h2>数据与关于</h2></div></div>
    <div class="about-grid">
      <div><span>数据来源</span><b>MetaTFT 公开聚合</b><small>非 Riot 官方 API</small></div>
      <div><span>当前版本</span><b>${o(t.patch.label)} · ${o(t.set.name)}</b><small>SET ${o(t.set.number)}</small></div>
      <div><span>更新频率</span><b>约每 5 分钟</b><small>最近同步 ${o(z(t.fetchedAt))}</small></div>
      <div><span>覆盖范围</span><b>${t.units.length} 英雄 · ${t.comps.length} 阵容</b><small>${t.items.length} 件装备 · ${t.traitSummary.length} 个羁绊</small></div>
    </div>
    <div class="about-actions">
      <button class="btn btn-soft btn-sm" type="button" data-action="open-info">${u("book",15)} 查看数据口径</button>
      <button class="btn btn-soft btn-sm" type="button" data-me-install-guide>${u("info",15)} PWA 安装说明</button>
      <button class="btn btn-ghost-danger btn-sm" type="button" data-me-clear>${u("trash",15)} 清除本地数据</button>
    </div>
    <p class="about-disclaimer">弈势是独立开发的第三方数据工具，与 Riot Games、MetaTFT 无隶属或背书关系。云顶之弈及相关素材版权归 Riot Games 所有。统计结果受样本、段位与时间范围影响，仅供上分参考。</p>
        <p class="about-version">弈势 v${o(nt)} · PWA · 为手机而作</p>
  </section>`}function $s(){return`
  ${st({refresh:!0,search:!0})}
  <div class="view view-enter me-view">
    ${xt({eyebrow:`PROFILE · SET ${n.catalog.setNumber}`,title:"我的",lead:"收藏、对比与偏好，都只留在这台设备上。"})}
    ${O(n.snapshot)}
    ${yi()}
    ${ki()}
    ${Si()}
    ${wi()}
    <section class="me-card favorites-card" aria-labelledby="favorites-heading">
      <div class="me-card-head">
        <div><div class="eyebrow">BOOKMARKS</div><h2 id="favorites-heading">我的收藏</h2></div>
        <div class="mini-seg" role="tablist" aria-label="收藏类型">
          <button type="button" role="tab" class="${n.ui.meFavTab!=="comps"?"is-active":""}" aria-selected="${n.ui.meFavTab!=="comps"}" data-fav-tab="units">英雄 <small>${n.favorites.units.length}</small></button>
          <button type="button" role="tab" class="${n.ui.meFavTab==="comps"?"is-active":""}" aria-selected="${n.ui.meFavTab==="comps"}" data-fav-tab="comps">阵容 <small>${n.favorites.comps.length}</small></button>
        </div>
      </div>
      <div id="me-favorites-list">${vs()}</div>
    </section>
    ${Li()}
    ${gi()}
    ${xi()}
    ${Ci()}
  </div>`}function gs(){let t=n.snapshot,e=`
    <div class="info-sheet">
      ${window.__YISHI_LOCAL_MODE__?`<div class="notice notice-loading">${u("download",16)}<div><b>Android 独立安装版</b><span>当前页面运行在 APK 内：实时数据由手机直接向 MetaTFT 获取，再复用与网页版完全相同的归一化、阈值与缓存规则。不经过弈势服务器，所以不需要电脑或隧道；离线时自动回退到最近一次结果或内置种子。</span></div></div>`:""}
      <div class="info-block">
        <h3>${u("layers",16)} 数据从哪里来？</h3>
        <p>${window.__YISHI_LOCAL_MODE__?"所有统计来自 MetaTFT 的公开聚合接口。Android 安装版由 APK 内的数据层直接请求聚合接口，并在手机上完成统一口径、阈值过滤与本地缓存；页面本身仍然不直接跨域访问第三方，实时请求由 Android 原生拦截器转发。":"所有统计来自 MetaTFT 的公开聚合接口。弈势在服务端完成抓取、统一口径与缓存，浏览器只访问弈势自己的接口，不直接请求第三方，也不会触发跨域问题。"} MetaTFT 不是 Riot 官方 API，数据与口径以其实际返回为准。</p>
      </div>
      <div class="info-block">
        <h3>${u("target",16)} 四个核心指标</h3>
        <dl class="def-list">
          <div><dt>登顶率</dt><dd>第 1 名次数 ÷ 该英雄在统计范围内出现的总次数。例如 40.7% 意味着每次出现约有 40.7% 的概率拿到第一。</dd></div>
          <div><dt>前四率</dt><dd>第 1–4 名次数 ÷ 总出现次数，也就是常说的“吃分率”。</dd></div>
          <div><dt>登场率</dt><dd>该英雄出现次数 ÷ 统计范围对局数；装备、羁绊同理，使用各自的统计分母。</dd></div>
          <div><dt>平均名次</dt><dd>按第 1–8 名出现的频率加权平均。数值越低越好，例如 4.12 优于 4.50。</dd></div>
        </dl>
      </div>
      <div class="info-block">
        <h3>${u("sparkles",16)} 评级与强度分</h3>
        <p>综合分 = <b>45% 登顶率 + 35% 前四率 + 20% 平均名次分</b>（平均名次分 = (8 − 均名) ÷ 7）。按综合分从高到低排序后，S / A / B / C / D 分别对应前 10% / 30% / 60% / 85% / 其余。评级是<b>同组相对分位</b>，不是绝对胜率；筛选费用或类型后仍沿用全组评级，方便横向比较。</p>
      </div>
      <div class="info-block">
        <h3>${u("shield",16)} 样本与防误判</h3>
        <p>默认范围是铂金及以上、近 3 天，当前快照约 ${(t.sample/1e4).toFixed(0)} 万场对局。装备登场率低于 0.05% 时不纳入装备榜；羁绊各档位只有登场率不低于 0.1% 时才参与“最佳档位”评选，避免 21 人口羁绊、冷门纹章等极小样本造成虚高胜率。阵容仅保留样本量足够的聚类，低样本结果会随数据源刷新而变化。</p>
        <p>英雄详情中的“热门三件套”与“近 7 日平均名次走势”按需从单英雄详情接口加载：三件套跟随段位与时间范围，走势只有段位筛选生效（上游固定返回最近自然日）。单英雄详情管线的样本口径与列表页略有差异，胜率与名次请以列表快照为准，详情管线只用于观察趋势与出装组合。</p>
      </div>
      <div class="info-block">
        <h3>${u("clock",16)} 实时更新</h3>
        <p>${window.__YISHI_LOCAL_MODE__?"快照超过 5 分钟时，安装版会在后台由手机直接向 MetaTFT 获取最新数据，成功后通过本地事件立即刷新当前页面；也可以随时点右上角刷新按钮手动同步。上游暂时不可用或离线时，会继续展示最近一次结果/内置种子，并明确标记为缓存或离线快照。":"服务端每 5 分钟向 MetaTFT 请求最新快照，并通过 SSE 把更新推送到已打开的页面。浏览器每分钟也会轻量校对一次状态。上游暂时不可用时，会继续展示最近一次快照并明确标记。"}页面顶部时间“${o(z(t.updatedAt))} 更新”是数据源更新时间，不是打开页面的时间。</p>
      </div>
      <div class="info-block">
        <h3>${u("info",16)} 如何正确使用</h3>
        <p>高胜率英雄不等于每局都要硬玩：还要看装备、羁绊、来牌与对手。建议先用英雄榜找到版本强势棋子，再到英雄详情看适配阵容与核心出装，最后在阵容页核对成型人口与运营节奏。</p>
      </div>
    </div>`;P({title:"数据口径与说明",subtitle:`SET ${n.catalog.setNumber} · ${t.patch.label}`,html:e,className:"info-sheet-wrap"})}function hs(){let t=`
    <div class="guide-steps">
      <div class="guide-step"><span class="step-num">1</span><div><b>Android：用 Chrome 或 Edge 打开</b><p>点击浏览器右上角菜单（⋮），选择 <b>“安装应用”</b> 或 <b>“添加到主屏幕”</b>，确认后桌面上会出现“弈势”图标。红米 K40 的 MIUI / HyperOS 也可在系统浏览器中寻找“添加到桌面”。</p></div></div>
      <div class="guide-step"><span class="step-num">2</span><div><b>iPhone：用 Safari 打开</b><p>点击底部 <b>分享</b> 按钮，向下选择 <b>“添加到主屏幕”</b>，再点右上角“添加”。</p></div></div>
      <div class="guide-step"><span class="step-num">3</span><div><b>为什么有时看不到“安装”？</b><p>完整的 PWA 安装与离线能力需要 <b>HTTPS</b>（或 localhost）。通过局域网 <code>http://192.168.x.x</code> 打开时可以正常查看实时数据，但浏览器不会把它当作可安装应用。请使用公网 HTTPS 地址，或在电脑上运行项目附带的隧道脚本后扫码打开。</p></div></div>
      <div class="guide-step"><span class="step-num">4</span><div><b>安装之后</b><p>从桌面“弈势”启动会以全屏独立窗口运行，界面适配了刘海 / 挖孔安全区。最近一次快照会缓存到本地，网络暂时中断时仍可查看，恢复后会自动更新。</p></div></div>
    </div>
    <p class="sheet-note">${u("info",13)} 安装入口由浏览器决定；若当前页面没有出现安装提示，按上面的手动路径操作即可。</p>`;P({title:"把弈势安装到手机",subtitle:"PWA · 全屏启动 · 离线快照",html:t,className:"guide-sheet"})}async function Ii(){if(window.__YISHI_LOCAL_MODE__){P({title:"分享弈势",subtitle:"Android 独立安装版",className:"share-sheet share-local",html:`
        <div class="apk-share-card">
          <div class="apk-share-hero">
            <span class="apk-share-ico">${u("download",28)}</span>
            <div><h3>已经装在手机里了</h3><p>当前是独立 APK：页面、数据规则与 12 个范围的离线种子都内置在安装包中，不需要电脑，也不需要保持公网隧道。</p></div>
          </div>
          <div class="apk-share-row"><span class="setting-ico">${u("share",18)}</span><div><b>把应用分享给好友</b><small>把安装包 APK 发给对方，允许“安装未知应用”后即可安装；在「我的 → 检查更新」可查看最新版；数据会由对方的手机直接更新。</small></div></div>
          <div class="apk-share-row"><span class="setting-ico">${u("bolt",18)}</span><div><b>实时更新</b><small>打开应用后会自动从手机网络获取最新 MetaTFT 数据；离线或网络不稳时使用最近一次结果或内置种子。</small></div></div>
          <div class="apk-share-row"><span class="setting-ico">${u("share",18)}</span><div><b>分享单页数据</b><small>在英雄、阵容详情底部点「分享」，即可复制当前数据文案发给好友。</small></div></div>
        </div>`});return}P({title:"扫码在手机上打开",subtitle:"同一 Wi‑Fi 可直接访问；公网 HTTPS 地址可安装为应用",html:'<div class="share-loading"><span class="spinner"></span>正在生成二维码…</div>',className:"share-sheet"});let t;try{t=await Ra()}catch{t=null}let e=document.querySelector("#sheet-root .share-sheet .sheet-body");if(!e)return;let a=location.hostname,s=a==="localhost"||a==="127.0.0.1"||a==="::1"||a==="[::1]",i=t?.lanUrls?.find(h=>h.recommended)||t?.lanUrls?.[0]||null,r=location.origin+"/",l=t?.currentQrSvg||null,p="任何网络下扫这个二维码都能打开（由当前访问地址生成）。";t?.publicUrl?(r=t.publicUrl,l=t.publicQrSvg||null,p="公网 HTTPS 临时地址：手机在任何网络下都能打开，可直接安装为应用；电脑上的隧道窗口保持开启时有效。"):s&&i&&(r=i.url,l=i.qrSvg,p=`手机与电脑连接同一个 Wi‑Fi，扫码或输入地址。当前接口识别到 ${i.interface} 网卡。`);let d=(t?.lanUrls||[]).filter(h=>h.url!==r&&(s||!!t?.publicUrl||h.address===a)),c=r.startsWith("https://"),m=/^http:\/\/(localhost|127\.0\.0\.1)/.test(r);e.innerHTML=`
    <div class="share-primary">
      <div class="qr-box">${l||`<div class="qr-missing">${u("qr",48)}<span>二维码暂不可用</span></div>`}</div>
      <div class="share-primary-text">
        <span class="cat-tag">${r.startsWith("https://")?"HTTPS · 可安装 PWA":"手机访问地址"}</span>
        <code class="share-url">${o(r)}</code>
        <button class="btn btn-primary btn-sm" type="button" data-share-copy="${o(r)}">${u("share",15)} 复制链接</button>
      </div>
    </div>
    <p class="share-hint">${o(p)}</p>
    ${!c&&!m?`<div class="notice notice-warn">${u("info",16)}<div><b>当前是 HTTP 局域网地址</b><span>实时查看没问题，但浏览器不会提供 PWA 安装与离线能力。要安装成应用，请使用 HTTPS 公网地址（可运行项目里的隧道脚本），或在电脑本机的 localhost 上安装。</span></div></div>`:""}
    ${d.length?`<section class="sheet-section share-other"><h4>其他可用地址</h4>${d.map(h=>`<div class="share-other-row"><span><b>${o(h.url)}</b><small>${o(h.interface)}${h.virtual?" · 虚拟网卡":""}</small></span><button class="icon-btn" type="button" data-share-copy="${o(h.url)}" aria-label="复制 ${o(h.url)}">${u("share",16)}</button></div>`).join("")}</section>`:""}
    <p class="sheet-note">${u("info",13)} 局域网地址无法访问时，请检查电脑防火墙是否允许端口，并确认手机没有使用流量或访客 Wi‑Fi。需要公网访问时，可运行项目附带的 <code>start-tunnel.cmd</code> 获取临时 HTTPS 地址。</p>`,e.onclick=async h=>{let f=h.target.closest("[data-share-copy]");if(!f)return;let $=await Vt(f.dataset.shareCopy);k($?"链接已复制":"复制失败，请长按链接手动复制",$?{iconName:"check"}:{tone:"warn"})}}async function Ri(){P({title:"检查更新",subtitle:`GitHub Releases · ${Me}`,className:"update-sheet",html:'<div class="share-loading"><span class="spinner"></span>正在检查最新版本…</div>'});let t=new AbortController,e=setTimeout(()=>t.abort(),12e3),a=null,s="";try{let L=await fetch(fs,{headers:{Accept:"application/vnd.github+json"},cache:"no-store",signal:t.signal});L.ok?a=await L.json():s=L.status===403?"GitHub API 暂时限流，请稍后再试，或直接打开 Releases 页面查看。":`GitHub 返回了 HTTP ${L.status}。`}catch(L){s=L?.name==="AbortError"?"检查更新超时，请确认网络连接后重试。":"无法连接 GitHub Releases，请检查网络后重试。"}finally{clearTimeout(e)}let i=document.querySelector("#sheet-root .update-sheet .sheet-body");if(!i)return;let r=!!window.__YISHI_LOCAL_MODE__,l=r?"":' target="_blank" rel="noopener noreferrer"';if(!a){i.innerHTML=`
      <div class="update-state is-error">
        <span class="update-state-ico">${u("wifiOff",22)}</span>
        <div><span class="cat-tag">CHECK FAILED</span><h3>暂时无法检查更新</h3><p>${o(s||"网络暂时不可用。")}</p></div>
      </div>
      <div class="update-actions">
        <a class="btn btn-soft full-btn" href="${o(Re)}"${l}>${u("external",15)} 打开 GitHub Releases</a>
      </div>
      <p class="sheet-note">${u("info",13)} 检查更新与启动开屏提示只读取 GitHub 的公开版本信息，不会上传任何设备信息。当前版本 v${o(nt)} 仍可正常使用。</p>`;return}let p=String(a.tag_name||"").replace(/^v/i,""),d=p?ea(p,nt):!1,c=Array.isArray(a.assets)?a.assets:[],m=c.find(L=>/^yishi-tft-android-v.*\.apk$/i.test(L.name||""))||c.find(L=>/\.apk$/i.test(L.name||"")),h=Ee(m?.browser_download_url||a.html_url),f=Ee(a.html_url),$=bs(a.body),g=a.published_at?new Date(a.published_at).toLocaleDateString("zh-CN",{year:"numeric",month:"2-digit",day:"2-digit"}):"",S=m&&Number(m.size)>0?`${(Number(m.size)/1048576).toFixed(2)} MB`:"",b=r&&ea("1.0.3",nt),y=r?b?`数据影响：你当前是 v${nt}，升级到 v1.0.3 及之后会更换本地存储源（从 appassets 或随机端口改为 127.0.0.1:47870），旧收藏、对比与偏好不会迁移。请先记录重要收藏，再安装新版；不要先卸载旧版。`:"APK 下载会交给系统浏览器打开。从 v1.0.3 起使用固定回环端口 127.0.0.1:47870，后续同签名覆盖升级会保留本机收藏与偏好；若端口 47870 被其他应用占用而回退随机端口，该次会话的本地状态可能无法保留。安装包不需要电脑或隧道。":"网页 / PWA 版本由电脑上的弈势服务提供；如需脱离电脑使用，请下载 Android APK。检查更新与启动开屏提示只读取 GitHub 的公开版本信息，不会上传设备信息。";i.innerHTML=`
    <div class="update-state ${d?"is-new":""}">
      <span class="update-state-ico">${u(d?"bolt":"check",22)}</span>
      <div>
        <span class="cat-tag">${d?"发现新版本":"当前已是最新"}</span>
        <h3>v${o(p||"—")}${d?` <small>当前 v${o(nt)}</small>`:""}</h3>
        <p>${d?"新版本已发布到 GitHub Releases。":`你正在使用最新的 v${o(nt)}。`}</p>
      </div>
    </div>
    ${d&&$?`<div class="update-notes"><h4>更新内容</h4><p>${o($)}${String(a.body||"").length>420?"…":""}</p></div>`:""}
    <div class="update-meta">
      ${m?`<span>APK ${o(S)}</span>`:"<span>Release 资产</span>"}
      ${g?`<span>${o(g)}</span>`:""}
      <span>${r?"Android 安装版":"Web / PWA"}</span>
    </div>
    <div class="update-actions">
      ${d?`<a class="btn btn-primary full-btn" href="${o(h)}"${l}>${u("download",17)} 下载新版本 v${o(p)}</a>`:""}
      <a class="btn btn-soft full-btn" href="${o(f)}"${l}>${u("external",15)} 查看 Release 详情</a>
    </div>
    <p class="sheet-note">${u("info",13)} ${y}</p>`}async function ys(){if(us||n.prefs.updateStartupPrompt===!1||navigator.onLine===!1||navigator.webdriver&&localStorage.getItem("yishi:v1:test-startup-update")!=="1")return;us=!0,P({title:"开屏提示",subtitle:`弈势 v${nt} · 启动时自动检查更新`,className:"update-sheet startup-update-sheet",html:'<div class="share-loading"><span class="spinner"></span>正在检查新版本…</div>'});let t=new AbortController,e=setTimeout(()=>t.abort(),1e4),a=null,s="";try{let S=await fetch(fs,{headers:{Accept:"application/vnd.github+json"},cache:"no-store",signal:t.signal});S.ok?a=await S.json():s=S.status===403?"GitHub API 暂时限流，请稍后再试，或直接打开 Releases 页面查看。":`GitHub 返回了 HTTP ${S.status}。`}catch(S){s=S?.name==="AbortError"?"检查更新超时，请确认网络连接后重试。":"无法连接 GitHub Releases，请检查网络后重试。"}finally{clearTimeout(e)}let i=document.querySelector("#sheet-root .startup-update-sheet .sheet-body");if(!i)return;let r=!!window.__YISHI_LOCAL_MODE__,l=r?"":' target="_blank" rel="noopener noreferrer"',p=a?String(a.tag_name||"").replace(/^v/i,""):"",d=p?ea(p,nt):!1,c=Array.isArray(a?.assets)?a.assets:[],m=c.find(S=>/^yishi-tft-android-v.*\.apk$/i.test(S.name||""))||c.find(S=>/\.apk$/i.test(S.name||"")),h=Ee(m?.browser_download_url||a?.html_url),f=Ee(a?.html_url||Re),$=a?bs(a.body):"",g="";if(!a)g=`<div class="update-state is-error"><span class="update-state-ico">${u("wifiOff",22)}</span><div><span class="cat-tag">CHECK FAILED</span><h3>暂时无法检查更新</h3><p>${o(s||"网络暂时不可用。")}</p></div></div>
      <div class="update-actions"><a class="btn btn-soft full-btn" href="${o(Re)}"${l}>${u("external",15)} 打开 GitHub Releases</a></div>`;else if(d){let S=m&&Number(m.size)>0?`${(Number(m.size)/1048576).toFixed(2)} MB`:"";g=`<div class="update-state is-new"><span class="update-state-ico">${u("bolt",22)}</span><div><span class="cat-tag">发现新版本</span><h3>v${o(p)} <small>当前 v${o(nt)}</small></h3><p>${r?"新版本已发布，下载后打开即可覆盖安装。":"新版本已发布到 GitHub Releases。"}</p></div></div>
      ${$?`<div class="update-notes"><h4>更新内容</h4><p>${o($)}${String(a.body||"").length>420?"…":""}</p></div>`:""}
      <div class="update-meta"><span>APK ${o(S||"Release 资产")}</span><span>${r?"Android 安装版":"Web / PWA"}</span></div>
      <div class="update-actions"><a class="btn btn-primary full-btn" href="${o(h)}"${l}>${u("download",17)} 下载新版本 v${o(p)}</a><a class="btn btn-soft full-btn" href="${o(f)}"${l}>${u("external",15)} 查看 Release 详情</a></div>`}else g=`<div class="update-state"><span class="update-state-ico">${u("check",22)}</span><div><span class="cat-tag">当前已是最新</span><h3>v${o(nt)}</h3><p>启动检查完成，你正在使用最新版本。</p></div></div>
      <div class="update-actions"><a class="btn btn-primary full-btn" href="#/me" data-startup-go-me>${u("me",16)} 去「我的」看看</a></div>`;i.innerHTML=`${g}
    <p class="startup-update-guide">${u("info",13)} ${r?"安装引导：下载 APK 后点开并按系统提示覆盖安装；同签名会保留本机收藏、偏好与阵容草稿。":"使用引导：可随时在「我的 → 检查更新」再次查看；Android 用户可下载 APK 离线使用。"}</p>
    <label class="startup-update-check"><input type="checkbox" id="startup-update-never"> <span>下次不再提示</span></label>
    <div class="startup-update-actions"><button class="btn btn-soft full-btn" type="button" data-startup-close>稍后再说</button></div>
    <p class="sheet-note">${u("info",13)} 启动检查只读取 GitHub 的公开版本信息；关闭本提示不影响手动检查更新。勾选「下次不再提示」后可在「我的 → 应用更新」重新开启。</p>`,i.addEventListener("change",S=>{let b=S.target.closest("#startup-update-never");b&&(wt({updateStartupPrompt:!b.checked}),k(b.checked?"已设置：下次启动不再自动弹出":"已开启：每次启动仍会给出开屏提示"))}),i.addEventListener("click",S=>{S.target.closest("[data-startup-close]")?V():S.target.closest("[data-startup-go-me]")&&V()})}function ws(t){let e=t.querySelector("#me-favorites-list");t.querySelector(".favorites-card .mini-seg")?.addEventListener("click",a=>{let s=a.target.closest("[data-fav-tab]");s&&(n.ui.meFavTab=s.dataset.favTab==="comps"?"comps":"units",t.querySelectorAll("[data-fav-tab]").forEach(i=>{let r=i.dataset.favTab===n.ui.meFavTab;i.classList.toggle("is-active",r),i.setAttribute("aria-selected",String(r))}),e&&(e.innerHTML=vs()),n.prefs.haptics&&N(6))}),t.querySelector(".compare-card")?.addEventListener("click",a=>{let s=a.target.closest("[data-me-remove-compare]");s&&(ye(s.dataset.meRemoveCompare),a.preventDefault(),window.dispatchEvent(new CustomEvent("yishi:rerender",{detail:{preserveScroll:!0}})))}),t.querySelector(".favorites-card")?.addEventListener("click",a=>{let s=a.target.closest("[data-me-remove-fav]");if(!s)return;let i=s.dataset.meRemoveFav;(i==="units"||i==="comps")&&(ge(i,s.dataset.id),window.dispatchEvent(new CustomEvent("yishi:rerender",{detail:{preserveScroll:!0}})),k("已取消收藏"))}),t.querySelectorAll("[data-pref-toggle]").forEach(a=>{a.addEventListener("change",()=>{let s=a.dataset.prefToggle;(s==="autoRefresh"||s==="haptics"||s==="updateStartupPrompt")&&(wt({[s]:a.checked}),k(s==="autoRefresh"?a.checked?"已开启自动同步":"已关闭自动同步，仍可手动刷新":s==="haptics"?a.checked?"已开启触感反馈":"已关闭触感反馈":a.checked?"已开启启动更新提示":"已关闭启动更新提示，仍可手动检查更新"),s==="haptics"&&a.checked&&N(8),s==="autoRefresh"&&a.checked&&window.dispatchEvent(new CustomEvent("yishi:check-updates")))})}),t.querySelector("[data-me-install]")?.addEventListener("click",async()=>{if(n.standalone){k("当前已经在应用模式中运行");return}if(n.installPrompt){let a=n.installPrompt;n.installPrompt=null,a.prompt();try{(await a.userChoice)?.outcome==="accepted"?k("安装请求已发送，请按系统提示完成"):k("已取消安装，可随时再试")}catch{k("安装没有完成，可查看安装说明手动添加",{tone:"warn"})}}else hs()}),t.querySelectorAll("[data-me-install-guide]").forEach(a=>a.addEventListener("click",hs)),t.querySelector("[data-me-share]")?.addEventListener("click",Ii),t.querySelector("[data-me-update]")?.addEventListener("click",Ri),t.querySelector("[data-me-clear]")?.addEventListener("click",async()=>{if(await Nt({title:"清除本地数据？",message:"会清空这台设备上的收藏、对比、偏好与离线快照。不会影响实时数据源，也不会删除其他设备的数据。",confirmLabel:"清除并刷新",danger:!0})){ka();try{if("caches"in window){let s=await caches.keys();await Promise.all(s.map(i=>caches.delete(i)))}}catch{}k("本地数据已清除，正在重新加载…"),setTimeout(()=>location.reload(),500)}})}function Zt(t,e,a="max"){let s=t.map(i=>e(i)).filter(i=>Number.isFinite(i));return s.length?a==="max"?Math.max(...s):Math.min(...s):null}function Mi(t,e){return[...e.comps||[]].filter(a=>a.units.includes(t)).sort((a,s)=>s.score-a.score)[0]||null}function Ti(t,e,a=!0){if(!t)return`<button class="compare-slot compare-slot-empty" type="button" data-action="open-compare-picker" aria-label="添加第 ${e+1} 位对比英雄">${u("plus",22)}<span>添加英雄</span></button>`;let s=n.championById.get(t.id);return`<div class="compare-slot compare-slot-filled cost-ring-${s.cost}">
    <a href="#/hero/${encodeURIComponent(t.id)}" aria-label="查看 ${o(s.name)} 详情">
      <img src="${o(s.asset)}" width="62" height="62" alt="${o(s.name)}" loading="lazy" decoding="async">
      <b>${o(s.name)}</b>
      <small>${o(s.traits[0]||"")} · ${s.cost} 费</small>
    </a>
    ${a?`<button class="slot-x" type="button" data-compare-remove="${o(t.id)}" aria-label="移除 ${o(s.name)}">${u("close",13)}</button>`:""}
  </div>`}function Ai(t){return`<div class="compare-slots" aria-label="已选对比英雄">
    ${[0,1,2].map(e=>Ti(t[e],e)).join("")}
  </div>`}function Bi(t){let e=n.favorites.units.filter(i=>n.championById.has(i)&&!n.compare.includes(i)).slice(0,3),a=Math.max(0,2-t.length),s=e.map(i=>{let r=n.championById.get(i);return`<button class="quick-fav-chip" type="button" data-compare-quick="${o(i)}"><img src="${o(r.asset)}" width="26" height="26" alt="" loading="lazy" decoding="async">${o(r.name)}${u("plus",12)}</button>`}).join("");return`
  <div class="compare-prompt">
    <div class="compare-prompt-art">${u("compare",34)}</div>
    <h2>${t.length?"还差一位，就能开比":"选两位英雄，数据见高下"}</h2>
    <p>${t.length?`再选择 ${a} 位英雄，就能并排看到登顶率、前四率、平均名次和推荐出装。`:"最多同时对比 3 位英雄，所有指标都跟随当前段位与时间范围。"}</p>
    <div class="compare-prompt-actions">
      <button class="btn btn-primary" type="button" data-action="open-compare-picker">${u("plus",17)} 选择英雄</button>
      <a class="btn btn-soft" href="#/heroes">先逛逛英雄榜</a>
    </div>
    ${e.length?`<div class="compare-quick-favs"><span>从收藏快速添加</span><div>${s}</div></div>`:""}
  </div>`}function dt(t,e,a=""){return`<div class="compare-row" ${a?`data-row="${a}"`:""}><div class="compare-label">${o(t)}</div>${e.join("")}</div>`}function aa(t,e,a,s,i){return t.map(r=>{let l=r[e],p=s!=null&&Number(l)===Number(s),d=Math.max(...t.map(c=>Number(c[e])||0),1e-4);return`<div class="compare-cell ${p?"is-best":""}">
      <b class="num">${v(l,a)}</b>
      <span class="compare-bar compare-bar-${i}"><i style="width:${U(l/(d*1.08)*100,4,100).toFixed(1)}%"></i></span>
    </div>`})}function Ni(t){if(t.length<2)return"";let e=[["登顶率",s=>s.winRate,"max",s=>v(s,1)],["前四率",s=>s.top4Rate,"max",s=>v(s,1)],["平均名次",s=>s.avgPlace,"min",s=>x(s,2)]],a=[];for(let[s,i,r,l]of e){let p=Zt(t,i,r),d=t.filter(c=>Number(i(c))===Number(p)).map(c=>n.championById.get(c.id)?.name).filter(Boolean);d.length&&a.push(`${s} <b>${o(d.join(" / "))}</b> <em class="num">${l(p)}</em>`)}return a.join('<span class="insight-divider"></span>')}function Pi(t,e){let a=t.map(b=>n.championById.get(b.id)),s=Zt(t,b=>b.winRate,"max"),i=Zt(t,b=>b.top4Rate,"max"),r=Zt(t,b=>b.pickRate,"max"),l=Zt(t,b=>b.avgPlace,"min"),p=Zt(t,b=>b.score,"max"),d=t.map((b,y)=>{let L=a[y];return`<div class="compare-cell compare-hero-head">
      <span class="compare-head-avatar cost-ring-${L.cost}"><img src="${o(L.asset)}" width="58" height="58" alt="${o(L.name)}" loading="lazy" decoding="async"></span>
      <b>${o(L.name)}</b>
      <small>${L.cost} 费 · ${o(L.roleLabel)}</small>
    </div>`}),c=t.map(b=>`<div class="compare-cell ${Number(b.score)===Number(p)?"is-best":""}"><span class="compare-tier">${M(b.tier)}<small class="num">#${b.rank}</small></span></div>`),m=t.map(b=>`<div class="compare-cell ${Number(b.avgPlace)===Number(l)?"is-best":""}"><b class="num">${x(b.avgPlace,2)}</b><span class="compare-bar compare-bar-amber"><i style="width:${U((8-b.avgPlace)/7*100,4,100).toFixed(1)}%"></i></span></div>`),h=t.map(b=>{let y=b.momentum?.winRateDelta||0,L=b.momentum?.avgPlaceDelta||0,I=Math.abs(y)<5e-5,B=Math.abs(L)<.005;return`<div class="compare-cell"><b class="num ${I?"":y>=0?"positive":"negative"}">${I?"0.00%":et(y,2)}</b><small>登顶动量</small><span class="compare-sub ${B?"":L<=0?"positive":"negative"}">均名 ${B?"0.00":ht(L,2)}</span></div>`}),f=t.map(b=>`<div class="compare-cell compare-rolling">${[1,3,7].map(y=>`<span><small>${y} 日</small><b class="num">${b.windows?.[y]?v(b.windows[y].winRate,1):"—"}</b></span>`).join("")}</div>`),$=a.map(b=>`<div class="compare-cell compare-traits">${b.traits.map(y=>`<span>${o(y)}</span>`).join("")}</div>`),g=t.map(b=>{let y=(e.hotItems?.[b.id]||[]).slice(0,3);return y.length?`<div class="compare-cell compare-items">${y.map(L=>`<button type="button" class="compare-item-btn" data-action="open-item" data-item-id="${o(L)}" aria-label="查看 ${o(n.itemById.get(L)?.name||"")}">${H(L,{size:34})}</button>`).join("")}</div>`:'<div class="compare-cell"><small>暂无数据</small></div>'}),S=t.map(b=>{let y=Mi(b.id,e);return y?`<div class="compare-cell compare-comp"><a href="#/comp/${encodeURIComponent(y.id)}"><span>${M(y.tier,"sm")}${o(y.title)}</span><small>前四 ${v(y.top4Rate,1)}</small></a></div>`:'<div class="compare-cell"><small>暂无</small></div>'});return`
  <div class="insight-strip compare-insight">${u("sparkles",15)}<span>${Ni(t)}</span></div>
  <div class="compare-table-wrap">
    <div class="compare-table" style="--compare-cols:${t.length}">
      ${dt("",d,"head")}
      ${dt("综合评级",c,"tier")}
      ${dt("登顶率",aa(t,"winRate",1,s,"lime"),"win")}
      ${dt("前四率",aa(t,"top4Rate",1,i,"cyan"),"top4")}
      ${dt("登场率",aa(t,"pickRate",1,r,"violet"),"pick")}
      ${dt("平均名次",m,"avg")}
      ${dt("近期动量",h,"momentum")}
      ${dt("滚动登顶",f,"rolling")}
      ${dt("羁绊",$,"traits")}
      ${dt("推荐装备",g,"items")}
      ${dt("适配阵容",S,"comps")}
    </div>
  </div>
  <p class="compare-note">${u("info",13)} 绿色高亮代表在已选英雄中该项数据最佳；“滚动登顶”为近 1 / 3 / 7 天窗口的登顶率，“推荐装备”为当前段位范围的热门携带。</p>`}function ks(){let t=n.snapshot,e=n.compare.map(a=>t.units.find(s=>s.id===a)).filter(Boolean);return`
  <div class="view view-enter compare-view detail-page">
    <header class="compare-topbar">
      <button class="icon-btn" type="button" data-action="go-back" aria-label="返回上一页">${u("chevronLeft",21)}</button>
      <div class="compare-topbar-title"><b>英雄对比</b><small>VERSUS · SET ${o(n.catalog.setNumber)} · ${o(t.patch.label)}</small></div>
      <button class="icon-btn" type="button" data-action="open-compare-picker" aria-label="选择对比英雄">${u("plus",21)}</button>
    </header>
    <div class="compare-intro">
      <div class="eyebrow">SIDE BY SIDE</div>
      <h1>数据摆在一起，<br><span>强弱一眼看清。</span></h1>
      <p>最多选择 3 位英雄，所有指标跟随下方数据范围同步变化。</p>
    </div>
    ${bt()}
    ${O(t)}
    <div class="compare-board">
      ${Ai(e)}
      ${e.length>=2?Pi(e,t):Bi(e)}
    </div>
  </div>`}function Ss(t){t.addEventListener("click",e=>{let a=e.target.closest("[data-compare-remove]");if(a){ye(a.dataset.compareRemove),window.dispatchEvent(new CustomEvent("yishi:rerender",{detail:{preserveScroll:!0}}));return}let s=e.target.closest("[data-compare-quick]");s&&(ie(s.dataset.compareQuick).reason==="full"?k("最多同时对比 3 位英雄，先移除一位再添加",{tone:"warn"}):window.dispatchEvent(new CustomEvent("yishi:rerender",{detail:{preserveScroll:!0}})))})}function Ls(){let t="",e=()=>new Set(n.compare),a=n.snapshot,s=[...n.catalog.champions].sort((p,d)=>p.cost-d.cost||p.name.localeCompare(d.name,"zh-CN")),i=p=>{let d=a.units.find(m=>m.id===p.id),c=e().has(p.id);return`<button class="picker-row ${c?"is-selected":""}" type="button" data-picker-toggle="${o(p.id)}" aria-pressed="${c}">
      <span class="picker-avatar cost-ring-${p.cost}"><img src="${o(p.asset)}" width="42" height="42" alt="" loading="lazy" decoding="async"></span>
      <span class="picker-info"><b>${o(p.name)}</b><small>${p.cost} 费 · ${p.traits.slice(0,2).map(o).join(" · ")}</small></span>
      ${d?`<span class="picker-stat"><b class="num">${v(d.winRate,1)}</b><small>登顶</small></span>`:""}
      <span class="picker-check">${c?u("check",16):u("plus",16)}</span>
    </button>`},r=()=>{let p=t.trim().toLowerCase(),d=s.filter(c=>!p||`${c.name} ${c.traits.join(" ")} ${c.id} ${c.cost}费`.toLowerCase().includes(p));return d.length?d.map(i).join(""):`<div class="picker-empty">${u("search",24)}<p>没有找到“${o(t)}”相关的英雄</p></div>`},l=n.favorites.units.filter(p=>n.championById.has(p));P({title:"选择对比英雄",subtitle:"最多同时对比 3 位 · 点击切换选中状态",className:"compare-picker-sheet",html:`
      <div class="picker-top">
        <label class="search-box" for="picker-search">${u("search",18)}<input id="picker-search" type="search" placeholder="搜索英雄 / 羁绊" autocomplete="off" aria-label="搜索对比英雄"><button class="search-clear" type="button" data-picker-clear aria-label="清空搜索" hidden>${u("close",15)}</button></label>
        ${l.length?`<div class="picker-quick"><span>收藏快速添加</span><div>${l.map(p=>{let d=n.championById.get(p);return`<button type="button" class="quick-fav-chip ${e().has(p)?"is-selected":""}" data-picker-toggle="${o(p)}"><img src="${o(d.asset)}" width="24" height="24" alt="" loading="lazy" decoding="async">${o(d.name)}${e().has(p)?u("check",12):u("plus",12)}</button>`}).join("")}</div></div>`:""}
        <div class="picker-status"><span id="picker-count"></span><button class="text-link" type="button" data-picker-clear-all>清空已选</button></div>
      </div>
      <div class="picker-list" id="picker-list" aria-live="polite">${r()}</div>
      <div class="picker-footer"><button class="btn btn-primary full-btn" type="button" data-picker-done>完成选择</button></div>`,onMount({body:p,close:d}){let c=p.querySelector("#picker-list"),m=p.querySelector("#picker-count"),h=p.querySelector("#picker-search"),f=p.querySelector("[data-picker-clear]"),$=()=>{let b=n.compare.length;m.textContent=`已选 ${b} / 3 位`,p.querySelectorAll(".picker-row").forEach(y=>{let L=e().has(y.dataset.pickerToggle);y.classList.toggle("is-selected",L),y.setAttribute("aria-pressed",String(L));let I=y.querySelector(".picker-check");I&&(I.innerHTML=L?u("check",16):u("plus",16))}),p.querySelectorAll(".picker-quick [data-picker-toggle]").forEach(y=>{let L=e().has(y.dataset.pickerToggle);y.classList.toggle("is-selected",L)})},g=()=>{c.innerHTML=r(),f&&(f.hidden=!t),$()},S=b=>{if(ie(b).reason==="full"){k("最多同时对比 3 位英雄，先移除一位再添加",{tone:"warn"});return}n.prefs.haptics&&N(6),g(),window.dispatchEvent(new CustomEvent("yishi:rerender",{detail:{preserveScroll:!0}}))};h?.addEventListener("input",()=>{t=h.value,c.innerHTML=r(),f&&(f.hidden=!t)}),f?.addEventListener("click",()=>{t="",h&&(h.value="",h.focus({preventScroll:!0})),g()}),p.addEventListener("click",b=>{let y=b.target.closest("[data-picker-toggle]");if(y){S(y.dataset.pickerToggle);return}if(b.target.closest("[data-picker-clear-all]")){n.compare=[],g(),window.dispatchEvent(new CustomEvent("yishi:rerender",{detail:{preserveScroll:!0}}));return}b.target.closest("[data-picker-done]")&&d()}),$()}})}var w=le(),xs=null,Z=null,K=null,A=null,J=null,Te="champions",me="",it="all",Et="all",Mt="all",Tt="all",ut=!1,gt=null,Q=null,pt=null,q=null,$t=null,Pe=null,ee=null,C=null,la=0,qt=null,Ht=0,rt=null,na=5e3,ia="yishi:v1:planner-landscape",ra=t=>`yishi:v1:planner-tray-height-${t?"landscape":"portrait"}`,Fi=180,Hi=new Set(["哥特","探戈","迪斯科","R&B","爵士乐","海之歌","EMO","古典乐","心之钢","节奏大师","五杀乐队","马里亚奇","灵罗吉他","唱片大亨","摇滚恶魔","电子舞曲","高能流行","离子火花","K/DA","真实伤害","合成器浪潮","乡村音乐","独立音乐人","8比特音乐","一只怪乐团","幻翎BOYS"]),Di=new Set(["国风","主唱","舞者","护卫","安可","作曲家","天才","主宰","法师","合奏","编舞师","非主流","经纪人","花式射手","迅击鼓手","音乐制作人","大触打击乐","气氛大王","明日新星","超级巨星","乐风仙子","说唱女王","神秘乐器","音乐总监"]),D=!1;try{D=localStorage.getItem(ia)==="1"}catch{}function Ae(){return D?242:300}function Ms(){try{let t=Number(localStorage.getItem(ra(D)));return Number.isFinite(t)&&t>=86&&t<=560?t:null}catch{return null}}function Ts(){try{gt==null?localStorage.removeItem(ra(D)):localStorage.setItem(ra(D),String(Math.round(gt)))}catch{}}gt=Ms();function ca(t){try{if(window.YishiNative&&typeof window.YishiNative.setOrientation=="function"){window.YishiNative.setOrientation(t);return}}catch{}try{t==="landscape"?screen.orientation?.lock?.("landscape")?.catch?.(()=>{}):screen.orientation?.unlock?.()}catch{}}function As(){try{D?localStorage.setItem(ia,"1"):localStorage.removeItem(ia)}catch{}}function mt(){return{championById:n.championById,itemById:n.itemById,traitById:n.traitById}}function Be(t){return w.units.find(e=>e.id===t)}function j(t){return n.championById.get(t)}function _i(){let t=K?.querySelector("#planner-name")?.value;return typeof t=="string"?t.trim().slice(0,30):String(w.name||"").trim().slice(0,30)}function Bs(t){let e=mt(),a=t?.params||{};if(a.code)try{let s=Xe(a.code,e);return{board:s,note:{tone:"ok",text:`已从站位码载入「${s.name}」；可继续调整，记得保存到本机。`}}}catch(s){return{board:null,note:{tone:"warn",text:`无法载入分享的站位码：${s?.message||"格式错误"}`}}}if(a.compId){let s=n.snapshot?.comps?.find(i=>i.id===a.compId);return s?{board:Ze(s,e),note:{tone:"ok",text:`已从「${s.title}」带入英雄、核心装备与推荐星级；站位按近战/远程自动排，可自行调整。`}}:{board:null,note:{tone:"warn",text:"没有找到对应阵容（可能已随版本/筛选范围变化），已为你打开空白阵容板。"}}}return null}function Ui(t){St();let e=mt();A=null,J=null;let a=t?.params||{},s=cs(),i=s.draft?vt(s.draft,e):null;if(a.code||a.compId){if(s.sourceKey===t.key&&i&&i.units.length){w=i,J={tone:"ok",text:a.compId?"已恢复你上次编辑的草稿；要回到最初带入的阵容，请点下方「重新载入原阵容」。":"已恢复你上次编辑的草稿；要回到最初的分享内容，请点下方「重新载入分享码」。"};return}let r=Bs(t);if(r){J=r.note,r.board?(w=r.board,Wt(w,t.key)):w=le();return}}w=i&&i.units.length?i:le()}function oa(t){return"★".repeat(Math.min(3,Math.max(1,Number(t)||1)))}function Ns(t){let e=me.trim().toLowerCase(),a=[...n.championById.values()].filter(i=>{let r=!e||String(i.name||"").toLowerCase().includes(e)||String(i.id||"").toLowerCase().includes(e),l=it==="all"||Number(i.cost)===Number(it),p=Et==="all"||(i.roleLabel||"")===Et,d=i.traitIds||[],c=Mt==="all"||d.includes(Mt),m=Tt==="all"||d.includes(Tt);return r&&l&&p&&c&&m}),s=[1,2,3,4,5].map(i=>({cost:i,items:a.filter(r=>Number(r.cost)===i).sort((r,l)=>String(r.name||"").localeCompare(String(l.name||""),"zh-CN"))})).filter(i=>i.items.length);return s.length?s.map(i=>`<div class="planner-tray-group">
        <div class="planner-tray-group-title"><span class="tray-cost-dot is-cost-${i.cost}"></span>${i.cost} 费<small>${i.items.length} 位</small></div>
        <div class="planner-tray-grid">${i.items.map(r=>`<button type="button" class="planner-tray-tile planner-tray-champ ${Q===r.id?"is-selected":""}" data-tray-hero="${o(r.id)}" aria-label="${o(r.name)}，${Number(r.cost)||"?"} 费，拖到棋盘空位上阵或点击选中" aria-pressed="${Q===r.id}">
              <img src="${o(r.asset||"")}" width="48" height="48" alt="" loading="lazy" decoding="async">
              <span class="planner-tray-name">${o(r.name||r.id)}</span>
              <span class="planner-tray-cost">${Number(r.cost)||""}</span>
            </button>`).join("")}</div>
      </div>`).join(""):'<p class="panel-empty">没有找到符合条件的英雄。<button type="button" class="btn btn-ghost btn-sm" data-tray-filter-reset>重置筛选</button></p>'}function Ps(){let t=me.trim().toLowerCase(),e=new Map(Oe.map((s,i)=>[s,i])),a=[...n.itemById.values()].filter(s=>!t||`${s.name||""} ${s.id||""} ${s.category||""}`.toLowerCase().includes(t)).sort((s,i)=>(e.get(s.category)??9)-(e.get(i.category)??9)||String(s.name||"").localeCompare(String(i.name||""),"zh-CN"));return a.length?`<div class="planner-tray-grid planner-tray-items">${a.map(s=>`<button type="button" class="planner-tray-tile planner-tray-item ${pt===s.id?"is-selected":""}" data-tray-item="${o(s.id)}" aria-label="${o(s.name||s.id)}，拖到已上阵英雄上装备或点击选中" aria-pressed="${pt===s.id}">
        <span class="planner-tray-item-ico">${H(s.id,{size:34})}</span>
        <span class="planner-tray-name">${o(s.name||s.id)}</span>
      </button>`).join("")}</div>`:'<p class="panel-empty">没有找到符合条件的装备。</p>'}function qs(){if(!K)return;let t=K.querySelector("#planner-tray-list");t&&(t.innerHTML=Te==="items"?Ps():Ns(mt()))}function da(){return[it,Et,Mt,Tt].filter(t=>t!=="all").length}function Cs(){it="all",Et="all",Mt="all",Tt="all"}function Fs(t){ut!==t&&(ut=t,R(),Jt(),requestAnimationFrame(()=>{Jt(),t?K?.querySelector(".planner-tray-filter-panel .planner-tray-filter-close")?.focus({preventScroll:!0}):K?.querySelector(".planner-tray-filter-btn")?.focus({preventScroll:!0})}))}function Jt(){if(!ut)return;let t=K?.querySelector(".planner-tray-filter-panel"),e=K?.querySelector(".planner-tray-filter-btn");if(!t||!e)return;let a=e.closest(".planner-tray");if(!a)return;let s=a.getBoundingClientRect(),i=e.getBoundingClientRect(),r=8,l=6,p=Math.min(680,window.innerWidth-r*2),d=Math.min(Math.max(r,i.right-p),window.innerWidth-p-r),c=i.bottom+l,m=window.innerHeight-r-c;m<190&&(c=r,m=Math.min(window.innerHeight-r*2,Math.round(window.innerHeight*.8))),t.style.setProperty("--filter-left",`${Math.round(d-s.left)}px`),t.style.setProperty("--filter-top",`${Math.round(c-s.top)}px`),t.style.setProperty("--filter-width",`${Math.round(p)}px`),t.style.setProperty("--filter-max-height",`${Math.round(Math.max(150,m))}px`)}function Is(){let t=K;if(!t)return;t.querySelectorAll(".planner-tray-filter-panel .tray-filter-opt").forEach(l=>{let p=l.dataset.trayFilter,d=l.dataset.filterValue||"all",c=!1;p==="cost"?c=String(it)===d:p==="type"?c=Et===d:p==="race"?c=Mt===d:p==="class"&&(c=Tt===d),l.classList.toggle("is-active",c),l.setAttribute("aria-pressed",String(c))}),t.querySelectorAll(".planner-tray-cost-chip").forEach(l=>{let p=String(it)===String(l.dataset.trayCost);l.classList.toggle("is-active",p),l.setAttribute("aria-pressed",String(p))});let e=da(),a=t.querySelector(".tray-filter-foot span");a&&(a.textContent=`已选 ${e} 项条件`);let s=t.querySelector(".planner-tray-filter-btn");if(s){let l=s.querySelector("span");l&&(l.textContent=`筛选${e?` ${e}`:""}`)}let i=t.querySelector("#planner-tray-list"),r=i?i.scrollTop:0;qs(),i&&t.querySelector("#planner-tray-list")&&(t.querySelector("#planner-tray-list").scrollTop=r)}function Oi(t){if(!ut)return;let e=K?.querySelector(".planner-tray-filter-panel");if(!e)return;if(t.key==="Escape"){t.preventDefault(),Fs(!1);return}if(t.key!=="Tab")return;let a=[...e.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter(l=>!l.disabled&&l.getClientRects().length>0);if(!a.length){t.preventDefault(),e.focus();return}let s=a[0],i=a[a.length-1],r=document.activeElement;t.shiftKey&&(r===s||!e.contains(r))?(t.preventDefault(),i.focus()):!t.shiftKey&&(r===i||!e.contains(r))&&(t.preventDefault(),s.focus())}function ji(){let t=["all",1,2,3,4,5],e=[...new Set([...n.championById.values()].map(r=>r.roleLabel).filter(Boolean))].sort((r,l)=>String(r).localeCompare(String(l),"zh-CN")),a=[...n.traitById.values()].filter(r=>Hi.has(r.name)),s=[...n.traitById.values()].filter(r=>Di.has(r.name)),i=(r,l,p)=>l.map(d=>{let c=String(d.value??d),m=String(d.label??(c==="all"?"全部":c)),h=String(p)===c;return`<button type="button" class="tray-filter-opt ${h?"is-active":""}" data-tray-filter="${r}" data-filter-value="${o(c)}" aria-pressed="${h}">${o(m)}</button>`}).join("");return`<div class="planner-tray-filter-panel" id="planner-tray-filter-panel" role="dialog" aria-modal="true" aria-labelledby="planner-filter-title" tabindex="-1">
    <div class="tray-filter-head"><b id="planner-filter-title">${u("sliders",14)} 筛选英雄</b><button type="button" class="planner-tray-filter-close" data-tray-filter-toggle aria-label="关闭筛选">${u("close",14)}</button></div>
    <div class="tray-filter-columns">
      <section class="tray-filter-column"><h4>费用</h4><div class="tray-filter-opts">${i("cost",[{value:"all",label:"全部"},...t.slice(1).map(r=>({value:r,label:`${r} 费`}))],it)}</div></section>
      <section class="tray-filter-column"><h4>弈子类型</h4><div class="tray-filter-opts">${i("type",[{value:"all",label:"全部"},...e.map(r=>({value:r,label:r}))],Et)}</div></section>
      <section class="tray-filter-column"><h4>种族</h4><div class="tray-filter-opts">${i("race",[{value:"all",label:"全部"},...a.map(r=>({value:r.id,label:r.name}))],Mt)}</div></section>
      <section class="tray-filter-column"><h4>职业</h4><div class="tray-filter-opts">${i("class",[{value:"all",label:"全部"},...s.map(r=>({value:r.id,label:r.name}))],Tt)}</div></section>
    </div>
    <div class="tray-filter-foot"><span>已选 ${da()} 项条件</span><button type="button" class="btn btn-ghost btn-sm" data-tray-filter-reset>重置</button><button type="button" class="btn btn-soft btn-sm" data-tray-filter-toggle>完成</button></div>
  </div>`}function zi(t){let e=Te==="items",a=["all",1,2,3,4,5],s=da();return`<aside class="planner-tray" aria-label="拖拽素材池" style="height:${Number(gt)||Ae()}px">
    <button type="button" class="planner-tray-handle" data-tray-handle aria-label="拖动调整英雄装备栏高度，点击收起或展开">
      <span class="tray-grip" aria-hidden="true"></span><span class="tray-handle-label">${u("heroes",13)} 英雄 / 装备池</span><span class="tray-handle-hint">${(Number(gt)||Ae())<=120?"展开":"拖动调整"} ${u("chevronDown",12)}</span>
    </button>
    <div class="planner-tray-tabs" role="tablist" aria-label="拖拽素材类型">
      <button type="button" role="tab" class="planner-tray-tab ${e?"":"is-active"}" aria-selected="${!e}" data-tray-mode="champions">${u("heroes",15)} 英雄</button>
      <button type="button" role="tab" class="planner-tray-tab ${e?"is-active":""}" aria-selected="${e}" data-tray-mode="items">${u("items",15)} 装备</button>
    </div>
    <div class="planner-tray-toolrow">
      <label class="planner-tray-search" for="planner-tray-search">${u("search",15)}<input id="planner-tray-search" type="search" inputmode="search" autocomplete="off" spellcheck="false" placeholder="${e?"搜索装备…":"搜索英雄…"}" value="${o(me)}" aria-label="${e?"搜索装备":"搜索英雄"}"></label>
      ${e?"":`<button type="button" class="planner-tray-filter-btn ${ut?"is-active":""}" data-tray-filter-toggle aria-expanded="${ut}" aria-controls="planner-tray-filter-panel" aria-label="筛选英雄：费用、弈子类型、种族与职业">${u("sliders",14)}<span>筛选${s?` ${s}`:""}</span></button>`}
    </div>
    ${e?"":`<div class="planner-tray-costs" role="group" aria-label="按费用筛选">${a.map(i=>`<button type="button" class="planner-tray-cost-chip ${String(it)===String(i)?"is-active":""}" data-tray-cost="${i}" aria-pressed="${String(it)===String(i)}">${i==="all"?"全部":`${i}费`}</button>`).join("")}</div>`}
    ${ut&&!e?`<button type="button" class="planner-filter-backdrop" data-tray-filter-toggle aria-label="关闭筛选"></button>${ji()}`:""}
    <p class="planner-tray-hint">${u("info",12)}<span>${e?"上下滑动浏览；长按约 0.2 秒后拖到已上阵英雄上装备（或点装备再点英雄）。":"上下滑动浏览；长按约 0.2 秒后拖到棋盘空位上阵（或点英雄再点空位）。"}</span></p>
    <div class="planner-tray-list" id="planner-tray-list">${e?Ps(t):Ns(t)}</div>
  </aside>`}function Yi(t){let e=new Map(w.units.map(s=>[s.cell,s])),a=[];for(let s=0;s<4;s+=1){let i=[];for(let r=0;r<7;r+=1){let l=s*7+r,p=e.get(l),d=["一","二","三","四"][s],c=["一","二","三","四","五","六","七"][r];if(p){let m=j(p.id),h=(p.items||[]).map(f=>n.itemById.get(f)?.name||f).join("、");i.push(`<button class="hex-cell is-filled is-cost-${Number(m?.cost)||1} ${A===p.id?"is-moving":""} ${ee===p.id?"is-selected":""}" type="button" data-planner-cell="${l}" aria-label="第${d}排第${c}格：${o(m?.name||p.id)}，${oa(p.star)}${h?`，装备 ${o(h)}`:"，无装备"}。单击编辑，快速点两下移除；可拖到其他格移动或拖回英雄池移除">
          <span class="hex-portrait"><img src="${o(m?.asset||"")}" width="42" height="42" alt="" loading="lazy" decoding="async" draggable="false"></span>
          <span class="hex-stars" aria-hidden="true">${oa(p.star)}</span>
          ${p.items?.length?`<span class="hex-items" aria-hidden="true">${p.items.map(f=>H(f,{size:15})).join("")}</span>`:""}
        </button>`)}else i.push(`<button class="hex-cell ${A?"is-target":""}" type="button" data-planner-cell="${l}" aria-label="第${d}排第${c}格：空位。${A?"点击把选中英雄移到这里":Q?"点击把选中的英雄放在这里":"可拖入英雄或点选英雄后点击上阵"}">${u("plus",15)}</button>`)}a.push(`<div class="hex-row ${s%2===1?"is-offset":""}">${i.join("")}</div>`)}return`<div class="hex-board" role="group" aria-label="阵容站位板：4 排 7 列，共 28 格">${a.join("")}</div>`}function Rs(t){let e=t.activeStyle?`is-style-${t.activeStyle}`:"is-inactive",a=t.nextMin||t.activeMin||1,s=t.nextMin?U(t.count/a*100,4,100):100,i=t.activeStyle?t.isUnique?"独特羁绊":`${ce(t.activeStyle)} · ${t.activeMin} 人`:"未激活",r=t.nextMin?t.count>=t.nextMin?"":`下一档 ${t.nextMin} 人 · 还差 ${t.missing} 人`:t.isUnique?"":"已达最高档";return`<div class="planner-trait-row ${e}">
    <span class="planner-trait-ico">${t.icon?`<img src="${o(t.icon)}" width="26" height="26" alt="" loading="lazy" decoding="async">`:""}</span>
    <div class="planner-trait-main">
      <div class="planner-trait-line"><b>${o(t.name)}</b><span class="planner-trait-count num">${t.count}</span><small>${i}</small></div>
      <span class="planner-trait-bar" aria-hidden="true"><i style="width:${s.toFixed(0)}%"></i></span>
      <div class="planner-trait-sub">${r?`<span>${r}</span>`:""}${t.emblems.length?`<span class="planner-emblem-note">含 ${t.emblems.length} 枚纹章</span>`:""}</div>
    </div>
  </div>`}function Ki(t,e){if(!t.length)return'<p class="panel-empty">先上阵英雄，羁绊人数、激活档位和下一档缺口会在这里实时计算。</p>';let a=t.filter(i=>i.activeStyle>0),s=t.filter(i=>!i.activeStyle);return`
    <div class="planner-trait-section-title"><span>已激活</span><small>${a.length} 项</small></div>
    <div class="planner-trait-list">${a.map(Rs).join("")||'<p class="panel-empty">还没有激活羁绊，继续上阵英雄或补纹章。</p>'}</div>
    ${s.length?`<details class="planner-trait-more"><summary>未激活的羁绊（${s.length}）</summary><div class="planner-trait-list">${s.map(Rs).join("")}</div></details>`:""}
    ${e.length?`<div class="planner-suggest"><h3>${u("sparkles",15)} 补羁绊建议</h3>${e.map(i=>`<div class="planner-suggest-row">
              <div class="planner-suggest-head"><b>${o(i.trait.name)}</b><small>再上 ${i.missing} 人 → ${i.trait.nextMin} 人（${ce(i.trait.nextStyle)}）</small></div>
              <div class="planner-suggest-chips">${i.candidates.map(r=>`<button type="button" class="planner-suggest-chip" data-planner-suggest="${o(r.id)}" aria-label="加入 ${o(r.name)}，${r.cost} 费，以推进 ${o(i.trait.name)} 羁绊"><img src="${o(r.asset)}" width="24" height="24" alt="" loading="lazy" decoding="async"><span>${o(r.name)}</span><small class="num">${r.cost}费</small></button>`).join("")}</div>
            </div>`).join("")}</div>`:""}`}function Vi(t){return w.units.length?t.length?`<div class="planner-match-list">${t.map(e=>{let a=e.comp,s=e.missing.slice(0,6).map(i=>{let r=n.championById.get(i);return r?`<span class="planner-missing-unit"><img src="${o(r.asset)}" width="22" height="22" alt="" loading="lazy" decoding="async"><span>${o(r.name)}</span></span>`:""}).join("");return`<article class="planner-match-card">
        <div class="planner-match-head">
          <div class="planner-match-title">${M(a.tier,"sm")}<b>${o(a.title)}</b></div>
          <span class="planner-match-score"><b class="num">${Math.round(e.score*100)}%</b><small>契合度</small></span>
        </div>
        <p class="planner-match-meta">已有 ${e.overlap}/${(a.units||[]).length} 名英雄 · 前四率 ${v(a.top4Rate,1)} · 共同羁绊 ${e.sharedTraitIds.length}</p>
        ${e.missing.length?`<div class="planner-match-missing"><small>还差</small>${s}${e.missing.length>6?`<span>+${e.missing.length-6}</span>`:""}</div>`:'<p class="planner-match-complete">英雄已经齐了，补上装备和站位即可。</p>'}
        <button class="btn btn-soft btn-sm full-btn" type="button" data-planner-load-match="${o(a.id)}">载入这套阵容</button>
      </article>`}).join("")}</div>`:'<p class="panel-empty">当前上阵的英雄没有匹配到快照中的成型阵容；继续添加或查看完整阵容库。</p>':'<p class="panel-empty">先放上你手里的英雄（没有装备也可以），这里会按当前 MetaTFT 阵容快照给出最契合的 3 套，并列出还差的英雄。</p>'}function Gi(t){return t.length?`<div class="planner-saved-grid">${t.map(e=>{let a=e.units.slice(0,7).map(s=>{let i=j(s.id);return i?`<img src="${o(i.asset)}" width="30" height="30" alt="${o(i.name)}" loading="lazy" decoding="async">`:""}).join("");return`<div class="planner-saved-card">
        <button type="button" class="planner-saved-main" data-planner-load-saved="${o(e.id)}" aria-label="载入已保存阵容：${o(e.name||"未命名")}，${e.units.length} 人口">
          <span class="planner-saved-name">${o(e.name||"未命名阵容")}</span>
          <span class="planner-saved-avatars">${a}${e.units.length>7?`<small class="num">+${e.units.length-7}</small>`:""}</span>
          <small>${e.units.length} 人口 · ${e.updatedAt?new Date(e.updatedAt).toLocaleDateString("zh-CN"):"本机保存"}</small>
        </button>
        <button type="button" class="planner-saved-del" data-planner-delete-saved="${o(e.id)}" aria-label="删除已保存阵容：${o(e.name||"未命名")}">${u("trash",15)}</button>
      </div>`}).join("")}</div>`:'<p class="panel-empty">还没有保存的阵容板。编辑后点「保存」，就会存到这台设备，下一次打开阵容工坊还能继续改。</p>'}function Hs(){let t=mt(),e=Qt(w,t),a=is(e,w,t),s=rs(w,n.snapshot,t,3),i=Xt().map(p=>vt(p,t)).filter(p=>p.units.length),r=e.filter(p=>p.activeStyle>0).length,l=n.snapshot?.filter?`${n.snapshot.filter.rankLabel} · ${n.snapshot.filter.daysLabel}`:"当前快照";return`
  <div class="view view-enter planner-view ${D?"is-landscape":""}">
    <header class="planner-topbar">
      <button class="icon-btn" type="button" data-action="go-back" aria-label="返回上一页">${u("chevronLeft",21)}</button>
      <div class="planner-topbar-title"><b>${D?o(w.name||"我的阵容"):"阵容工坊"}</b><small>${D?"TEAM PLANNER":`TEAM PLANNER · SET ${o(n.catalog.setNumber)} · ${o(n.snapshot?.patch?.label||"")}`}</small></div>
      ${D?`<div class="planner-top-quick">
        <button class="btn btn-soft" type="button" data-planner-import>${u("download",14)} 导入阵容码</button>
        <button class="btn btn-ghost" type="button" data-planner-clear ${w.units.length?"":"disabled"}>${u("trash",14)} 清空</button>
        <button class="btn btn-primary" type="button" data-planner-save>${u("book",14)} 保存</button>
        <button class="btn btn-ghost icon-only-quick" type="button" data-planner-from-comp aria-label="从阵容库载入" title="从阵容库载入">${u("comps",15)}</button>
        <button class="btn btn-ghost icon-only-quick" type="button" data-planner-share aria-label="分享阵容" title="分享阵容">${u("share",15)}</button>
        ${Z?.params?.code||Z?.params?.compId?`<button class="btn btn-ghost icon-only-quick" type="button" data-planner-reseed aria-label="${Z?.params?.code?"重新载入分享码":"重新载入原阵容"}" title="${Z?.params?.code?"重新载入分享码":"重新载入原阵容"}">${u("refresh",15)}</button>`:""}
      </div>`:""}
      <button class="icon-btn" type="button" data-action="open-search" aria-label="搜索英雄、装备与羁绊">${u("search",20)}</button>
    </header>
    <div class="planner-intro">
      <div class="eyebrow">BUILD IT YOUR WAY</div>
      <h1>自己摆一套，<br><span>羁绊实时算。</span></h1>
      <p>从上方/左侧英雄池拖动英雄到棋盘空位上阵，或点选英雄再点空位。点已上阵英雄可升星、换装与移动；点站位板右上角可切换横屏布局。所有内容只在本机计算与保存。</p>
    </div>
    ${O(n.snapshot)}
    ${J?`<div class="notice ${J.tone==="warn"?"notice-warn":"notice-loading"}">${u(J.tone==="warn"?"info":"sparkles",16)}<div><b>${J.tone==="warn"?"载入提示":"已载入阵容"}</b><span>${o(J.text)}</span></div></div>`:""}
    <div class="planner-layout">
      <section class="panel planner-board-panel" aria-labelledby="planner-board-heading">
        <div class="planner-board-head">
          <div>
            <div class="eyebrow">HEX BOARD</div>
            <h2 id="planner-board-heading">阵容站位板</h2>
            <p>4×7 六边形棋盘 · 前排在上、后排在下</p>
          </div>
          <span class="planner-pop-badge"><b class="num">${w.units.length}</b><small> / ${10} 人口</small></span>
          <button class="planner-orientation-btn" type="button" data-planner-orientation aria-pressed="${D}" aria-label="${D?"切换回竖屏布局":"切换横屏布局"}">${u("rotate",16)}<span>${D?"竖屏":"横屏"}</span></button>
        </div>
        <label class="planner-name-field" for="planner-name">
          <span>阵容名</span>
          <input id="planner-name" name="planner-name" type="text" maxlength="30" value="${o(w.name||"我的阵容")}" placeholder="给这套阵容起个名字" autocomplete="off" enterkeyhint="done">
        </label>
        <div class="planner-workspace">
          ${zi(t)}
          <div class="planner-board-stage">
            ${A?`<div class="planner-move-banner">${u("compare",15)} 正在移动「${o(j(A)?.name||"")}」：点击棋盘上的目标格${w.units.some(p=>p.id!==A)?"（占用格会互换）":""}<button class="btn btn-ghost btn-sm" type="button" data-planner-cancel-move>取消</button></div>`:""}
            ${Yi(t)}
            <p class="planner-board-hint">${u("info",13)}<span>英雄池可上下滑动；长按约 0.2 秒再拖到空位上阵（或点英雄再点空位）。单击英雄格稍候可编辑，快速点两下移除；也可把棋盘英雄拖到其他格移动/交换，或拖回英雄池移除。${r?`当前已激活 ${r} 项羁绊。`:"上阵英雄后自动计算羁绊。"}</span></p>
          </div>
        </div>
        <div class="planner-board-actions">
          <button class="btn btn-soft" type="button" data-planner-from-comp>${u("comps",16)} 从阵容库载入</button>
          <button class="btn btn-soft" type="button" data-planner-save>${u("book",16)} 保存</button>
          <button class="btn btn-soft" type="button" data-planner-share>${u("share",16)} 分享</button>
          <button class="btn btn-ghost" type="button" data-planner-import>${u("download",16)} 导入码</button>
          ${Z?.params?.code||Z?.params?.compId?`<button class="btn btn-ghost" type="button" data-planner-reseed>${u("refresh",16)} ${Z?.params?.code?"重新载入分享码":"重新载入原阵容"}</button>`:""}
          <button class="btn btn-ghost-danger" type="button" data-planner-clear ${w.units.length?"":"disabled"}>${u("trash",16)} 清空</button>
        </div>
      </section>
      <div class="planner-side">
        <section class="panel planner-traits-panel" aria-labelledby="planner-traits-heading">
          <div class="panel-head">
            <div><h2 id="planner-traits-heading">羁绊追踪</h2><p>随英雄、纹章实时更新 · 当前 ${n.snapshot?.patch?.label||""}</p></div>
            <span class="panel-note">${r} 项已激活</span>
          </div>
          ${Ki(e,a)}
        </section>
        <section class="panel planner-match-panel" aria-labelledby="planner-match-heading">
          <div class="panel-head">
            <div><h2 id="planner-match-heading">这手牌适合玩什么</h2><p>按当前 MetaTFT 阵容（${o(l)}）匹配 · 覆盖 55% / 保留手牌 30% / 共同羁绊 15%</p></div>
            <span class="panel-note">前 3 套</span>
          </div>
          ${Vi(s)}
        </section>
      </div>
    </div>
    <section class="panel planner-saved-panel" aria-labelledby="planner-saved-heading">
      <div class="panel-head">
        <div><h2 id="planner-saved-heading">我的阵容板</h2><p>保存在这台设备 · 最多 20 套 · 不上传、不登录</p></div>
        <span class="panel-note">${i.length} 套已保存</span>
      </div>
      ${Gi(i)}
    </section>
    <p class="planner-footnote">阵容工坊灵感来自同类型云顶助手广受好评的「可交互站位板 / 羁绊模拟器 / 手牌匹配」功能；所有计算只使用本仓库的当前赛季目录与你所选的 MetaTFT 快照，不调用外部 AI，也不读取游戏客户端。站位码含校验位，便于跨设备分享。</p>
    ${ur()}
  </div>`}function R(){K&&(K.innerHTML=Hs(),Zs(K))}function Y(){w.updatedAt=Date.now(),Wt(w)}function te(){let t=_i();w.name=t||"我的阵容",Y()}function Qi(){if(te(),!w.units.length){k("先添加至少一位英雄再保存",{tone:"warn"});return}let t=ds(w);w.id=t.id,w.updatedAt=t.updatedAt,w.name=t.name,R(),k("已保存到本机阵容板")}async function Wi(){!w.units.length||!await Nt({title:"清空当前阵容板？",message:"棋盘上的英雄与装备都会被移除；已保存到「我的阵容板」的阵容不受影响。",confirmLabel:"清空棋盘",danger:!0})||(St(),w=le(w.name||"我的阵容"),A=null,R(),Y(),k("已清空阵容板"))}async function Xi(){if(te(),!w.units.length){k("先添加英雄再分享",{tone:"warn"});return}let t=mt(),e=vt(w,t),a=We(e),s=os(e,t),i=!!window.__YISHI_LOCAL_MODE__,r=s;if(i?r+=`
（在「我的 → 阵容工坊 → 导入码」中粘贴上述站位码即可打开）`:r+=`
打开站位：${location.origin}${location.pathname}#/planner/code/${a}`,navigator.share&&!i)try{await navigator.share({title:`弈势阵容工坊 · ${e.name}`,text:r});return}catch(p){if(p?.name==="AbortError")return}let l=await Vt(r);k(l?"阵容摘要与站位码已复制，去粘贴分享吧":"复制失败，可点「导入码」旁的分享码手动复制",{tone:l?"default":"warn"})}async function Zi(){if(!Z)return;let t=!!Z.params?.code,e=!!Z.params?.compId;if(!t&&!e)return;let a=t?"重新载入分享码":"重新载入原阵容";if(!await Nt({title:`${a}？`,message:t?"当前草稿会被替换为这条分享码最初的内容；已保存到「我的阵容板」的阵容不受影响。":"当前草稿会被替换为这份阵容刚带入时的英雄、装备与站位；已保存到「我的阵容板」的阵容不受影响。",confirmLabel:a}))return;St();let i=Bs(Z);i?.board?(w=i.board,A=null,J=i.note,Wt(w,Z.key),R(),k(t?"已重新载入分享码":"已重新载入原阵容")):(J=i?.note||{tone:"warn",text:"无法重新载入原始内容"},R())}function Ji(t,e){let a=mt(),s=Qt(t,a),i=Qt(e,a),r=new Map(s.map(h=>[h.id,h])),l=new Map(i.map(h=>[h.id,h])),p=new Set([...r.keys(),...l.keys()]),d={gain:0,up:1,change:2,down:3,loss:4},c=(h,f)=>!h||!h.activeStyle?`未激活 · ${f} 人`:`${h.isUnique?"独特":ce(h.activeStyle)} · ${h.activeMin} 人`,m=[];for(let h of p){let f=r.get(h),$=l.get(h),g=f?.activeStyle||0,S=$?.activeStyle||0,b=f?.count||0,y=$?.count||0;if(g===S&&b===y)continue;let L="change",I="人数变化";if(!g&&S)L="gain",I="新增激活";else if(g&&!S)L="loss",I="失去激活";else if(g!==S){let B=f?.activeMin||0,W=$?.activeMin||0;L=W>B?"up":"down",I=W>B?"档位提升":"档位变化"}m.push({id:h,name:$?.name||f?.name||h,kind:L,label:I,beforeLabel:c(f,b),afterLabel:c($,y),delta:y-b})}return m.sort((h,f)=>d[h.kind]-d[f.kind]||Math.abs(f.delta)-Math.abs(h.delta)||String(h.name).localeCompare(String(f.name),"zh-CN")),{rows:m,beforeActive:s.filter(h=>h.activeStyle>0).length,afterActive:i.filter(h=>h.activeStyle>0).length,beforeUnits:t.units.length,afterUnits:e.units.length}}function tr(t,{confirmText:e="当前棋盘上的未保存修改会被替换，已保存的阵容不受影响。"}={}){let a=Ji(w,t),s=a.afterActive-a.beforeActive,i=a.rows.length?a.rows.map(r=>`<div class="replace-delta-row is-${r.kind}">
            <span class="replace-delta-badge">${o(r.label)}</span>
            <b class="replace-delta-name">${o(r.name)}</b>
            <span class="replace-delta-change"><small>${o(r.beforeLabel)}</small><i aria-hidden="true">→</i><small>${o(r.afterLabel)}</small></span>
          </div>`).join(""):`<p class="replace-delta-empty">${u("check",15)} 替换后已激活羁绊不变。</p>`;return new Promise(r=>{let l=!1,p=c=>{l||(l=!0,V(),r(c))};P({title:"替换当前阵容板？",subtitle:"替换前预览 · 羁绊差值",className:"planner-replace-sheet",html:`<div class="planner-replace-preview">
        <p class="confirm-text">${o(e)}</p>
        <div class="replace-delta-summary">
          <span>英雄 <b>${a.beforeUnits} → ${a.afterUnits}</b></span>
          <span>已激活羁绊 <b>${a.beforeActive} → ${a.afterActive}</b> <em class="${s>0?"is-up":s<0?"is-down":""}">${s>0?"+":""}${s}</em></span>
        </div>
        <div class="replace-delta-list" role="group" aria-label="替换后的羁绊差值">${i}</div>
        <p class="sheet-note">${u("info",13)} 差值按当前赛季羁绊目录和当前棋盘计算；已保存到「我的阵容板」的阵容不受影响。</p>
        <div class="confirm-actions">
          <button type="button" class="btn btn-ghost" data-confirm-cancel>取消</button>
          <button type="button" class="btn btn-primary" data-confirm-ok data-autofocus>载入并替换</button>
        </div>
      </div>`,onMount({body:c}){c.querySelector("[data-confirm-cancel]")?.addEventListener("click",()=>p(!1)),c.querySelector("[data-confirm-ok]")?.addEventListener("click",()=>p(!0))}});let d=new MutationObserver(()=>{!document.querySelector("#sheet-root .sheet")&&!l&&(l=!0,d.disconnect(),r(!1))});d.observe(document.getElementById("sheet-root")||document.body,{childList:!0})})}async function er(t,{confirmText:e="当前棋盘上的未保存修改会被替换，已保存的阵容不受影响。"}={}){return w.units.length&&!await tr(t,{confirmText:e})?!1:(St(),w=t,A=null,J=null,Y(),R(),!0)}async function Ds(t,{fromMatch:e=!1}={}){let a=n.snapshot?.comps?.find(r=>r.id===t);if(!a){k("没有找到这套阵容",{tone:"warn"});return}let s=Ze(a,mt());await er(s,{confirmText:e?"将载入该候选阵容（英雄、自动站位、核心装备与推荐星级），替换当前棋盘。":"将载入这套阵容（英雄、自动站位、核心装备与推荐星级），替换当前棋盘。"})&&k(`已载入「${a.title}」`)}function _s(t){let e=Be(t),a=j(t);if(!e||!a)return;let s=Array.from({length:3},(i,r)=>{let l=e.items[r];return l?`<div class="planner-slot is-filled"><button type="button" class="planner-slot-item" data-open-item-pick="${o(t)}" data-item-slot="${r}" aria-label="更换第 ${r+1} 件装备：${o(n.itemById.get(l)?.name||l)}">${H(l,{size:38})}</button><button type="button" class="planner-slot-x" data-remove-unit-item="${r}" aria-label="移除装备 ${o(n.itemById.get(l)?.name||"")}">${u("close",12)}</button></div>`:`<button type="button" class="planner-slot" data-open-item-pick="${o(t)}" data-item-slot="${r}" aria-label="为 ${o(a.name)} 添加第 ${r+1} 件装备">${u("plus",17)}<span>装备</span></button>`}).join("");P({title:`${a.name} · ${oa(e.star)}`,subtitle:`${Number(a.cost)||"?"} 费 · ${a.roleLabel||""} · ${(a.traitIds||[]).map(i=>n.traitById.get(i)?.name).filter(Boolean).join(" / ")}`,className:"planner-unit-sheet",html:`<div class="planner-editor">
      <div class="planner-editor-hero"><span class="planner-editor-avatar cost-ring-${Number(a.cost)||1}"><img src="${o(a.asset)}" width="72" height="72" alt="${o(a.name)}" loading="lazy" decoding="async"></span>
        <div><div class="eyebrow">STAR LEVEL</div><div class="planner-star-row" role="group" aria-label="选择星级">${[1,2,3].map(i=>`<button type="button" class="planner-star-btn ${e.star===i?"is-active":""}" data-unit-star="${i}" aria-pressed="${e.star===i}" aria-label="${i} 星">${"★".repeat(i)}</button>`).join("")}</div><small>升星会改变该英雄的展示；不改变其余英雄的星级。</small></div>
      </div>
      <div class="planner-editor-field"><span class="planner-editor-label">装备（${e.items.length}/${3}）</span><div class="planner-slot-row">${s}</div><small>可添加成型装备或纹章；纹章会为对应羁绊 +1 人。点已装备图标可更换。</small></div>
      <div class="planner-editor-links"><a class="btn btn-ghost btn-sm" href="#/hero/${encodeURIComponent(t)}" data-sheet-close-link>${u("eye",15)} 查看英雄数据</a></div>
      <div class="planner-editor-actions">
        <button type="button" class="btn btn-soft" data-unit-move>${u("compare",16)} 移动站位</button>
        <button type="button" class="btn btn-danger" data-unit-remove>${u("trash",16)} 移除英雄</button>
      </div>
    </div>`,onMount({body:i,close:r}){i.addEventListener("click",l=>{let p=l.target.closest("[data-unit-star]");if(p){e.star=Number(p.dataset.unitStar),Y(),r(),R();return}let d=l.target.closest("[data-open-item-pick]");if(d){ar(t,Number(d.dataset.itemSlot));return}let c=l.target.closest("[data-remove-unit-item]");if(c){e.items.splice(Number(c.dataset.removeUnitItem),1),Y(),r(),R();return}if(l.target.closest("[data-unit-move]")){r(),A=t,R(),k("点击棋盘上的目标格完成移动");return}if(l.target.closest("[data-unit-remove]")){r(),w.units=w.units.filter(h=>h.id!==t),A=null,Y(),R(),k(`已移除 ${a.name}`);return}l.target.closest("[data-sheet-close-link]")&&r()})}})}function ar(t,e=null){let a=Be(t),s=j(t);if(!a||!s)return;let i=Number.isInteger(e)&&e>=0&&e<3?e:null,r=i!==null&&i<a.items.length,l=r?a.items[i]:null,p="";P({title:`为 ${s.name} 选择装备`,subtitle:r?`正在更换第 ${i+1} 件装备（当前：${n.itemById.get(l)?.name||"—"}）· 选择后替换`:`已装备 ${a.items.length}/${3} · 点击装备添加到此英雄`,className:"planner-pick-sheet",html:`<div class="planner-picker">
      <label class="search-box" for="planner-item-search">${u("search",17)}<input id="planner-item-search" type="search" inputmode="search" autocomplete="off" spellcheck="false" placeholder="搜索装备名称…" aria-label="搜索装备"></label>
      <div class="planner-pick-list" id="planner-item-list"></div>
    </div>`,onMount({body:d,close:c}){let m=d.querySelector("#planner-item-search"),h=d.querySelector("#planner-item-list"),f=new Map(Oe.map((g,S)=>[g,S])),$=()=>{let g=p.trim().toLowerCase(),S=[...n.itemById.values()].filter(b=>!g||`${b.name} ${b.id}`.toLowerCase().includes(g)).sort((b,y)=>(f.get(b.category)??9)-(f.get(y.category)??9)||String(b.name).localeCompare(String(y.name),"zh-CN"));h.innerHTML=S.length?S.map(b=>{let y=a.items.some((W,yt)=>W===b.id&&yt!==i),L=r&&b.id===l,I=!r&&a.items.length>=3,B=L||y||I;return`<button type="button" class="planner-pick-row" data-pick-item="${o(b.id)}" ${B?"disabled":""}>
                  <span class="planner-item-ico">${H(b.id,{size:34})}</span>
                  <span class="planner-pick-text"><b>${o(b.name||b.id)}</b><small>${o(at[b.category]||b.category||"")}${b.composition?.length?` · ${o(b.composition.slice(0,2).join(" + "))}`:""}</small></span>
                  <span class="planner-pick-add">${L?"当前":y?"已装备":I?"已满 3 件":`${u("plus",15)} ${r?"替换":"装备"}`}</span>
                </button>`}).join(""):'<p class="panel-empty">没有找到符合条件的装备。</p>'};m.addEventListener("input",()=>{p=m.value,$()}),h.addEventListener("click",g=>{let S=g.target.closest("[data-pick-item]");if(!S||S.disabled)return;let b=S.dataset.pickItem;r?a.items[i]=b:a.items.push(b),Y(),c(),R(),k(`${r?"已更换为":"已装备"} ${n.itemById.get(b)?.name||"装备"}`),setTimeout(()=>{Be(t)&&_s(t)},0)}),$()}})}function sr(){let t=[...n.snapshot?.comps||[]].sort((e,a)=>(e.rank||999)-(a.rank||999));P({title:"从阵容库载入",subtitle:"带入英雄、核心装备与推荐星级；自动排前后排，载入后仍可自由调整",className:"planner-pick-sheet",html:`<div class="planner-picker"><div class="planner-pick-list" id="planner-comp-list">${t.map(e=>{let a=(e.units||[]).slice(0,7).map(s=>{let i=n.championById.get(s);return i?`<img src="${o(i.asset)}" width="28" height="28" alt="${o(i.name)}" loading="lazy" decoding="async">`:""}).join("");return`<button type="button" class="planner-comp-pick" data-pick-comp="${o(e.id)}">
          <span class="planner-comp-pick-head">${M(e.tier,"sm")}<b>${o(e.title)}</b><small>#${e.rank||"—"}</small></span>
          <span class="planner-comp-pick-meta">前四 ${v(e.top4Rate,1)} · 均名 ${x(e.avgPlace,2)} · ${o(e.leveling||"")}</span>
          <span class="planner-comp-pick-units">${a}</span>
        </button>`}).join("")}</div></div>`,onMount({body:e,close:a}){e.addEventListener("click",s=>{let i=s.target.closest("[data-pick-comp]");if(!i)return;let r=i.dataset.pickComp;a(),Ds(r,{fromMatch:!1})})}})}function nr(){P({title:"导入站位码",subtitle:"粘贴以 YS1- 开头的完整站位码；导入会替换当前草稿（已保存的阵容不受影响）",className:"planner-import-sheet",html:`<div class="planner-import-form">
      <label class="planner-editor-label" for="planner-import-code">站位码</label>
      <textarea id="planner-import-code" class="planner-import-text" rows="4" spellcheck="false" autocomplete="off" placeholder="YS1-xxxxxxxx-…" aria-describedby="planner-import-error"></textarea>
      <p id="planner-import-error" class="planner-import-error" role="alert" hidden></p>
      <button class="btn btn-primary full-btn" type="button" id="planner-import-go">${u("download",16)} 导入并替换站位</button>
    </div>`,onMount({body:t,close:e}){let a=t.querySelector("#planner-import-code"),s=t.querySelector("#planner-import-error"),i=t.querySelector("#planner-import-go");a.addEventListener("input",()=>{s.hidden=!0}),i.addEventListener("click",()=>{try{let r=Xe(a.value,mt());St(),w=r,A=null,J=null,Y(),e(),R(),k(`已导入「${r.name}」`)}catch(r){s.hidden=!1,s.textContent=r?.message||"站位码无法识别"}})}})}function Us(t,e){let a=j(t);if(!a)return;if(w.units.some(l=>l.cell===e)){k("这个格子已经有英雄了，可以选择其他空位",{tone:"warn"});return}let s=Je(w,t,mt());if(!s.added){k(s.reason==="full"?`最多 ${10} 人口`:s.reason==="duplicate"?"这位英雄已经在阵容里了":"无法上阵",{tone:"warn"});return}let i=s.board,r=i.units.find(l=>l.id===t);r&&r.cell!==e&&(i=Ie(i,t,e)),w=i,A=null,Q=null,Y(),R(),k(`已上阵 ${a.name||"英雄"}`)}function Os(t,e){let a=n.itemById.get(e);if(!(!t||!a)){if((t.items||[]).includes(e)){k("这位英雄已经装备了这件装备",{tone:"warn"});return}if((t.items||[]).length>=3){k(`装备已满 ${3} 件，请点击英雄调整已装备槽`,{tone:"warn"});return}t.items=[...t.items||[],e],pt=null,Y(),R(),k(`已为 ${j(t.id)?.name||"英雄"} 装备 ${a.name||"装备"}`)}}function ue(){q?.longPressTimer&&clearTimeout(q.longPressTimer),window.removeEventListener("pointermove",zs),window.removeEventListener("pointerup",Ys),window.removeEventListener("pointercancel",Ks),q?.ghost&&q.ghost.remove(),q?.tile&&q.tile.classList.remove("is-dragging"),document.querySelectorAll(".hex-cell.is-drop-hover").forEach(t=>t.classList.remove("is-drop-hover")),document.body.classList.remove("is-planner-dragging"),document.body.classList.remove("is-tray-scrolling"),ir(),q=null}function ir(){qt!=null&&cancelAnimationFrame(qt),qt=null}function rr(){if(qt!=null)return;let t=()=>{if(qt=null,!q||q.mode!=="drag")return;let e=K?.querySelector(".planner-tray-list");if(e){let a=e.getBoundingClientRect(),s=q.lastY;if(s<a.top+34&&e.scrollTop>0)e.scrollTop-=10;else if(s>a.bottom-34&&e.scrollTop<e.scrollHeight-e.clientHeight)e.scrollTop+=10;else if(s<a.top||s>a.bottom){let i=s<a.top?-12:12;e.scrollTop=Math.max(0,Math.min(e.scrollHeight-e.clientHeight,e.scrollTop+i))}}qt=requestAnimationFrame(t)};qt=requestAnimationFrame(t)}function or(t){if(!(q!==t||t.mode!=="pending")){if(t.mode="drag",t.longPressTimer=null,Ht=Date.now()+260,t.tile.classList.add("is-dragging"),t.ghost=document.createElement("div"),t.ghost.className="planner-drag-ghost",t.heroId){let e=j(t.heroId);t.ghost.innerHTML=`<img src="${o(e?.asset||"")}" alt="">`}else t.ghost.innerHTML=H(t.itemId,{size:42});document.body.appendChild(t.ghost),document.body.classList.add("is-planner-dragging"),t.ghost.style.transform=`translate(${t.lastX+14}px, ${t.lastY+14}px)`,rr();try{n.prefs.haptics&&navigator.vibrate&&navigator.vibrate(8)}catch{}js(t.lastX,t.lastY)}}function js(t,e){document.querySelectorAll(".hex-cell.is-drop-hover").forEach(p=>p.classList.remove("is-drop-hover"));let s=document.elementFromPoint(t,e)?.closest?.("[data-planner-cell]");if(!s||!q||q.mode!=="drag")return;let i=Number(s.dataset.plannerCell),r=w.units.some(p=>p.cell===i);(q.heroId?!r:r)&&s.classList.add("is-drop-hover")}function lr(t){if(t.pointerType==="mouse"&&t.button!==0||t.target.closest("input, select, textarea, a"))return;let e=t.target.closest("[data-tray-hero],[data-tray-item]");e&&(t.preventDefault(),ue(),q={pointerId:t.pointerId,x0:t.clientX,y0:t.clientY,lastX:t.clientX,lastY:t.clientY,heroId:e.dataset.trayHero||null,itemId:e.dataset.trayItem||null,tile:e,mode:"pending",ghost:null,longPressTimer:null},q.longPressTimer=setTimeout(()=>or(q),Fi),window.addEventListener("pointermove",zs,{passive:!1}),window.addEventListener("pointerup",Ys),window.addEventListener("pointercancel",Ks))}function zs(t){let e=q;if(!(!e||t.pointerId!==e.pointerId)){if(t.preventDefault(),e.mode==="pending"){let a=t.clientX-e.x0,s=t.clientY-e.y0;if(Math.hypot(a,s)<6)return;e.longPressTimer&&clearTimeout(e.longPressTimer),e.longPressTimer=null,e.mode="scroll",e.lastY=t.clientY,Ht=Date.now()+320,e.tile.classList.add("is-dragging"),document.body.classList.add("is-tray-scrolling")}if(e.mode==="scroll"){let a=e.tile.closest(".planner-tray-list");a&&(a.scrollTop-=t.clientY-e.lastY),e.lastY=t.clientY;return}e.lastX=t.clientX,e.lastY=t.clientY,e.ghost.style.transform=`translate(${t.clientX+14}px, ${t.clientY+14}px)`,js(t.clientX,t.clientY)}}function Ys(t){let e=q;if(!e||t.pointerId!==e.pointerId)return;let a=e.mode,s=e.heroId,i=e.itemId,l=(a==="drag"?document.elementFromPoint(t.clientX,t.clientY):null)?.closest?.("[data-planner-cell]");if(ue(),a==="pending")return;if(a==="scroll"){Ht=Date.now()+140;return}if(Ht=Date.now()+220,!l)return;let p=Number(l.dataset.plannerCell);if(s)Us(s,p);else if(i){let d=w.units.find(c=>c.cell===p);d?Os(d,i):k("请把装备拖到已上阵英雄上",{tone:"warn"})}}function Ks(t){!q||t.pointerId!==q.pointerId||ue()}function pa(){window.removeEventListener("pointermove",Vs),window.removeEventListener("pointerup",Ne),window.removeEventListener("pointercancel",Ne),Pe=null}function cr(t){if(t.pointerType==="mouse"&&t.button!==0)return;let e=t.target.closest("[data-tray-handle]");if(!e)return;t.preventDefault(),pa();let a=e.closest(".planner-tray");a&&(Pe={pointerId:t.pointerId,startY:t.clientY,startHeight:a.getBoundingClientRect().height,tray:a,moved:!1},window.addEventListener("pointermove",Vs,{passive:!1}),window.addEventListener("pointerup",Ne),window.addEventListener("pointercancel",Ne))}function Vs(t){let e=Pe;if(!e||t.pointerId!==e.pointerId)return;let a=e.startY-t.clientY;Math.abs(a)>3&&(e.moved=!0),e.moved&&(t.preventDefault(),gt=U(Math.round(e.startHeight+a),86,560),e.tray.style.height=`${gt}px`,Ht=Date.now()+220)}function Ne(t){let e=Pe;if(!e||t.pointerId!==e.pointerId)return;let a=e.moved;pa(),a&&(Ts(),Ht=Date.now()+220)}function qe(){window.removeEventListener("pointermove",Gs),window.removeEventListener("pointerup",Ws),window.removeEventListener("pointercancel",Xs),$t?.ghost&&$t.ghost.remove(),$t?.tile&&$t.tile.classList.remove("is-dragging"),document.querySelectorAll(".hex-cell.is-drop-hover, .hex-cell.is-selected").forEach(t=>t.classList.remove("is-drop-hover")),document.querySelectorAll(".planner-tray.is-remove-hover").forEach(t=>t.classList.remove("is-remove-hover")),document.body.classList.remove("is-planner-dragging"),$t=null}function dr(t){if(A||t.pointerType==="mouse"&&t.button!==0)return;let e=t.target.closest(".hex-cell.is-filled");if(!e)return;let a=w.units.find(s=>s.cell===Number(e.dataset.plannerCell));a&&(t.preventDefault(),qe(),$t={pointerId:t.pointerId,x0:t.clientX,y0:t.clientY,unitId:a.id,tile:e,started:!1,ghost:null},window.addEventListener("pointermove",Gs,{passive:!1}),window.addEventListener("pointerup",Ws),window.addEventListener("pointercancel",Xs))}function Gs(t){let e=$t;if(!e||t.pointerId!==e.pointerId)return;if(!e.started){if(Math.hypot(t.clientX-e.x0,t.clientY-e.y0)<7)return;e.started=!0,la=Date.now()+300,C&&(clearTimeout(C.timer),C=null),e.tile.classList.add("is-dragging"),e.ghost=document.createElement("div"),e.ghost.className="planner-drag-ghost is-unit-ghost";let r=j(e.unitId);e.ghost.innerHTML=`<img src="${o(r?.asset||"")}" alt="">`,document.body.appendChild(e.ghost),document.body.classList.add("is-planner-dragging")}t.preventDefault(),e.ghost.style.transform=`translate(${t.clientX+14}px, ${t.clientY+14}px)`,document.querySelectorAll(".hex-cell.is-drop-hover").forEach(r=>r.classList.remove("is-drop-hover")),document.querySelectorAll(".planner-tray.is-remove-hover").forEach(r=>r.classList.remove("is-remove-hover"));let a=document.elementFromPoint(t.clientX,t.clientY),s=a?.closest?.(".planner-tray");if(s){s.classList.add("is-remove-hover"),e.ghost.classList.add("is-remove-ghost");return}e.ghost.classList.remove("is-remove-ghost");let i=a?.closest?.("[data-planner-cell]");i&&Number(i.dataset.plannerCell)!==w.units.find(r=>r.id===e.unitId)?.cell&&i.classList.add("is-drop-hover")}function St(){rt?.timer&&clearTimeout(rt.timer),rt=null,K?.querySelector(".planner-undo-bar")?.remove()}function pr(t){St();let e={unit:{id:t.id,cell:t.cell,star:t.star||2,items:[...t.items||[]]},name:j(t.id)?.name||"英雄",timer:null,expiresAt:Date.now()+na};e.timer=setTimeout(()=>{rt===e&&(rt=null,K?.querySelector(".planner-undo-bar")?.remove())},Math.max(0,e.expiresAt-Date.now())),rt=e}function ur(){if(!rt)return"";let t=Math.max(0,Math.min(na,rt.expiresAt-Date.now())),e=Math.max(0,Math.min(100,t/na*100));return`<div class="planner-undo-bar" role="status" aria-live="polite">
    <span class="planner-undo-text">${u("trash",14)} 已移除 ${o(rt.name)}</span>
    <button type="button" class="planner-undo-btn" data-planner-undo-remove>${u("refresh",14)} 撤销</button>
    <i class="planner-undo-progress" aria-hidden="true" style="--undo-start:${e.toFixed(2)}%;animation-duration:${Math.max(0,t)}ms"></i>
  </div>`}async function mr(){let t=rt;if(!t){k("没有可撤销的移除");return}if(w.units.some(s=>s.id===t.unit.id)){St(),k(`${t.name} 已经在阵容中`);return}if(w.units.length>=10){k(`阵容已有 ${10} 人，无法撤销移除`,{tone:"warn"});return}let e=t.unit.cell,a=w.units.find(s=>s.cell===e);if(a){let s=j(a.id)?.name||"另一位英雄";if(!await Nt({title:"原位置已被占用",message:`「${t.name}」原来的格子现在是「${s}」。是否把「${t.name}」恢复到最近的一个空格？选择「暂不恢复」会保留当前棋盘。`,confirmLabel:"放到最近空位",cancelLabel:"暂不恢复"}))return;if(rt!==t){k("撤销已过期，未恢复英雄",{tone:"warn"});return}}if(clearTimeout(t.timer),rt=null,w.units.some(s=>s.cell===e)){let s=new Set(w.units.map(i=>i.cell));e=[...Array(28).keys()].find(i=>!s.has(i))}if(e===void 0){k("棋盘没有空位，无法撤销移除",{tone:"warn"});return}w.units.push({id:t.unit.id,cell:e,star:t.unit.star,items:[...t.unit.items]}),w.units.sort((s,i)=>s.cell-i.cell),ee=null,A=null,Y(),R(),k(a?`原格已被占用，已撤销移除并把 ${t.name} 放到最近空位`:`已撤销移除：${t.name}`)}function Qs(t,e=""){let a=j(t)?.name||"英雄";C&&(clearTimeout(C.timer),C=null);let s=w.units.find(i=>i.id===t);s&&pr(s),w.units=w.units.filter(i=>i.id!==t),ee=null,A=null,Y(),R(),k(e||`已移除 ${a}`)}function Ws(t){let e=$t;if(!e||t.pointerId!==e.pointerId)return;let a=e.started,s=e.unitId,i=a?document.elementFromPoint(t.clientX,t.clientY):null,r=i?.closest?.(".planner-tray"),l=i?.closest?.("[data-planner-cell]");if(qe(),!a)return;if(la=Date.now()+300,r){Qs(s,`已移除 ${j(s)?.name||"英雄"}（拖回英雄池）`);return}if(!l)return;let p=Number(l.dataset.plannerCell),d=w.units.find(m=>m.id===s);if(!d||d.cell===p)return;let c=j(s)?.name||"英雄";w=Ie(w,s,p),ee=null,C=null,Y(),R(),k(`已移动 ${c} 的站位`)}function Xs(t){!$t||t.pointerId!==$t.pointerId||qe()}async function hr(t){if(t.target.closest("[data-planner-undo-remove]")){mr();return}if(Date.now()<Ht||Date.now()<la)return;let e=t.currentTarget,a=t.target.closest("[data-planner-cell]");if(a){let h=Number(a.dataset.plannerCell);if(A){C&&(clearTimeout(C.timer),C=null);let $=j(A)?.name||"英雄";w=Ie(w,A,h),A=null,Y(),R(),k(`已移动 ${$} 的站位`);return}let f=w.units.find($=>$.cell===h);if(f){if(pt){Os(f,pt);return}if(C&&C.id===f.id){clearTimeout(C.timer),C=null,Qs(f.id,`已移除 ${j(f.id)?.name||"英雄"}（双击）`);return}C&&(clearTimeout(C.timer),C=null),ee=f.id,document.querySelectorAll(".hex-cell.is-selected").forEach(S=>{S!==a&&S.classList.remove("is-selected")}),a.classList.add("is-selected");let $=f.id,g=setTimeout(()=>{C&&C.id===$&&C.timer===g&&(C=null,Be($)&&_s($))},320);C={id:$,timer:g};return}else Q?(C&&(clearTimeout(C.timer),C=null),Us(Q,h)):(C&&(clearTimeout(C.timer),C=null),k("从英雄池拖动英雄到空位，或先点选一个英雄再点空位"));return}if(t.target.closest("[data-tray-handle]")){gt=(Number(gt)||Ae())<=120?Math.max(300,Ae()):90,Ts(),R();return}if(t.target.closest("[data-tray-filter-toggle]")){Fs(!ut);return}if(t.target.closest("[data-tray-filter-reset]")){Cs(),Is();return}let l=t.target.closest("[data-tray-filter]");if(l){let h=l.dataset.trayFilter,f=l.dataset.filterValue||"all";h==="cost"?it=f==="all"?"all":Number(f):h==="type"?Et=Et===f?"all":f:h==="race"?Mt=Mt===f?"all":f:h==="class"&&(Tt=Tt===f?"all":f),Is();return}let p=t.target.closest("[data-tray-mode]");if(p){let h=p.dataset.trayMode==="items"?"items":"champions";h!==Te&&(Te=h,me="",Cs(),ut=!1,Q=null,pt=null,R());return}let d=t.target.closest("[data-tray-cost]");if(d){let h=d.dataset.trayCost==="all"?"all":Number(d.dataset.trayCost);it=String(it)===String(h)?"all":h,Q=null,R();return}let c=t.target.closest("[data-tray-hero],[data-tray-item]");if(c){c.dataset.trayHero?(Q=Q===c.dataset.trayHero?null:c.dataset.trayHero,pt=null,R(),Q&&k(`已选中 ${j(Q)?.name||"英雄"}，点击棋盘空位放置（也可直接拖动）`)):c.dataset.trayItem&&(pt=pt===c.dataset.trayItem?null:c.dataset.trayItem,Q=null,R(),pt&&k("已选中装备，点击已上阵英雄即可装备（也可直接拖动）"));return}let m=t.target.closest("[data-planner-from-comp],[data-planner-save],[data-planner-share],[data-planner-import],[data-planner-clear],[data-planner-cancel-move],[data-planner-reseed],[data-planner-orientation],[data-planner-suggest],[data-planner-load-match],[data-planner-load-saved],[data-planner-delete-saved]");if(m){if(m.hasAttribute("data-planner-orientation")){te(),D=!D,As(),gt=Ms(),ut=!1,C&&(clearTimeout(C.timer),C=null),ee=null,ca(D?"landscape":"portrait"),R(),requestAnimationFrame(()=>window.scrollTo({top:0,behavior:"smooth"})),k(D?"已切换横屏布局，向下滑动仍可查看羁绊、匹配与阵容板":"已切回竖屏布局");return}if(m.hasAttribute("data-planner-from-comp")){te(),sr();return}if(m.hasAttribute("data-planner-save")){Qi();return}if(m.hasAttribute("data-planner-share")){Xi();return}if(m.hasAttribute("data-planner-import")){te(),nr();return}if(m.hasAttribute("data-planner-clear")){Wi();return}if(m.hasAttribute("data-planner-reseed")){Zi();return}if(m.hasAttribute("data-planner-cancel-move")){A=null,R();return}if(m.dataset.plannerSuggest){let h=Je(w,m.dataset.plannerSuggest,mt());if(!h.added){k(h.reason==="full"?`最多 ${10} 人口`:"这位英雄已在阵容中",{tone:"warn"});return}w=h.board,A=null,Y(),R(),k(`已上阵 ${j(m.dataset.plannerSuggest)?.name||"英雄"}`);return}if(m.dataset.plannerLoadMatch){te(),Ds(m.dataset.plannerLoadMatch,{fromMatch:!0});return}if(m.dataset.plannerLoadSaved){let h=Xt().find($=>$.id===m.dataset.plannerLoadSaved);if(!h)return;let f=vt(h,mt());f.id=h.id,St(),w=f,A=null,J=null,Y(),R(),k(`已载入「${w.name}」`);return}if(m.dataset.plannerDeleteSaved){let h=m.dataset.plannerDeleteSaved,f=Xt().find(g=>g.id===h);if(!await Nt({title:"删除已保存的阵容？",message:`「${f?.name||"未命名阵容"}」将从本机永久删除；当前棋盘不会被清空。`,confirmLabel:"删除",danger:!0}))return;ps(h),w.id===h&&(w.id=null),Y(),R(),k("已删除已保存阵容");return}}}function Zs(t){let e=t.querySelector(".planner-view");if(!e)return;e.addEventListener("click",hr),e.addEventListener("keydown",Oi),window.removeEventListener("resize",Jt),window.removeEventListener("scroll",Jt,!0),window.addEventListener("resize",Jt),window.addEventListener("scroll",Jt,!0),e.addEventListener("pointerdown",lr),e.addEventListener("pointerdown",cr),e.addEventListener("pointerdown",dr);let a=e.querySelector("#planner-tray-search");a&&a.addEventListener("input",()=>{me=a.value,qs()});let s=e.querySelector("#planner-name");s&&(s.addEventListener("input",()=>{w.name=s.value.slice(0,30),Wt(w)}),s.addEventListener("blur",()=>{let i=s.value.trim().slice(0,30)||"我的阵容";w.name=i,s.value=i,Wt(w)}))}function Js(t){return Z=t,xs!==t.key&&(xs=t.key,Ui(t)),Hs()}function tn(t){K=t,Zs(t),D&&ca("landscape")}function en(){ut=!1,St(),C&&(clearTimeout(C.timer),C=null),qe(),ue(),pa(),D&&(D=!1,Q=null,pt=null,ue(),As(),ca("portrait"))}var an={home:{render:_a,mount:Ua},heroes:{render:Oa,mount:ja},hero:{render:Ya,mount:Ka},comps:{render:Va,mount:Ga},comp:{render:Qa,mount:Wa},items:{render:Za,mount:Ja},me:{render:$s,mount:ws},compare:{render:ks,mount:Ss},planner:{render:Js,mount:tn}},ln={days:[{id:1,label:"近 1 天",short:"1天"},{id:3,label:"近 3 天",short:"3天"},{id:7,label:"近 7 天",short:"7天"}],ranks:[{id:"all",label:"全段位",hint:"黑铁至王者"},{id:"platinum",label:"铂金+",hint:"铂金及以上 · 推荐"},{id:"diamond",label:"钻石+",hint:"钻石及以上"},{id:"master",label:"大师+",hint:"大师及以上 · 高分局"}]},br={IRON:"黑铁",BRONZE:"青铜",SILVER:"白银",GOLD:"黄金",PLATINUM:"铂金",EMERALD:"翡翠",DIAMOND:"钻石",MASTER:"大师",GRANDMASTER:"宗师",CHALLENGER:"王者"},vr=[{id:"home",href:"#/home",label:"首页",icon:"home"},{id:"heroes",href:"#/heroes",label:"英雄",icon:"heroes"},{id:"comps",href:"#/comps",label:"阵容",icon:"comps"},{id:"items",href:"#/items",label:"装备",icon:"items"},{id:"me",href:"#/me",label:"我的",icon:"me"}],Fe={home:"弈势 · 云顶之弈实时数据",heroes:"英雄强度榜 · 弈势",comps:"阵容雷达 · 弈势",items:"装备与羁绊 · 弈势",me:"我的 · 弈势",compare:"英雄对比 · 弈势",planner:"阵容工坊 · 弈势"},ae="",ma="",Lt=null,sn=null,tt=!0,ua=!1,De=!1,Dt=(t,e=document)=>e.querySelector(t);function _e(){let a=`/${(location.hash||"#/home").replace(/^#\/?/,"").split("?")[0].replace(/\/+$/,"")||"home"}`;return n.route.path=a,{...Sa(),path:a}}function cn(t){n.route={...t}}function $r(){window.history.length>1?window.history.back():location.hash="#/me"}function ha(t){let e=Dt("#tabbar");if(!e)return;let a=["hero","comp","compare","planner"].includes(t.name);e.hidden=a,document.body.classList.toggle("is-detail-route",a),document.body.classList.toggle("is-tab-route",!a);let s=t.name==="hero"?"heroes":t.name==="comp"?"comps":t.name==="compare"||t.name==="planner"?"":t.name;e.querySelectorAll(".tab-item").forEach(i=>{let r=i.dataset.tab===s;i.classList.toggle("is-active",r),r?i.setAttribute("aria-current","page"):i.removeAttribute("aria-current")})}function gr(){let t=Dt("#tabbar");t&&(t.innerHTML=vr.map(e=>`<a class="tab-item" href="${e.href}" data-tab="${e.id}"><span class="tab-ico">${u(e.icon,22)}</span><span class="tab-label">${e.label}</span></a>`).join(""))}function he(){return ln}function He(t){if(!t)return;n.status=t,t.filters?.days&&t.filters?.ranks&&(n.filters=t.filters),t.defaults&&(n.defaults=t.defaults);let e=n.filters?.days?.some(s=>s.id===n.filter.days),a=n.filters?.ranks?.some(s=>s.id===n.filter.rank);if(!e||!a){let s=n.defaults||{days:3,rank:"platinum"};wt({days:s.days,rank:s.rank}),n.filter={days:s.days,rank:s.rank},wt({})}}function Ue(t,e){let a=Dt("#view");if(!a)return;let s=Dt("#tabbar");s&&(s.hidden=!0),a.innerHTML=`
    <div class="boot-screen">
      <div class="boot-brand">${Kt(52)}<div><b>弈势</b><small>TFT LIVE</small></div></div>
      <div class="boot-error-card">
        <div class="boot-error-ico">${u("wifiOff",28)}</div>
        <h1>${o(t)}</h1>
        <p>${o(e||"请确认网络连接后重试。")}</p>
        <div class="boot-error-actions">
          <button class="btn btn-primary" type="button" data-action="retry-boot">${u("refresh",17)} 重新加载</button>
        </div>
        <small>如果是在手机上访问，请确认服务器正在运行、手机与电脑在同一网络；或稍后再试。</small>
      </div>
    </div>`,window.__YISHI_BOOTED__=!0}function dn(){let t=Dt("#view");if(!t)return;let e=zt(),a=!n.metaLoading&&n.metaError,s=n.metaError||"正在获取最新的英雄、阵容与装备数据…";t.innerHTML=`
    ${st({refresh:!0,search:!1})}
    <div class="view blocking-view">
      <div class="page-heading">
        <div class="page-heading-copy">
          <div class="eyebrow">${a?"CONNECTION ISSUE":"LOADING LIVE DATA"}</div>
          <h1>${a?"数据暂时没有赶上":"正在读取版本数据"}</h1>
          <p>${o(a?"实时源暂时不可用，已保留你的操作与网络设置。":`正在加载 ${e.rank} · ${e.days} 的快照。`)}</p>
        </div>
      </div>
      <div class="context-row">
        <button class="filter-trigger" type="button" data-action="open-filter">${u("sliders",16)}<span>${o(e.rank)} · ${o(e.days)}</span>${u("chevronDown",14)}</button>
        <span class="update-pill"><span class="live-indicator is-stale"><i class="live-dot"></i><span>${a?"暂不可用":"加载中"}</span></span></span>
      </div>
      ${a?`<div class="notice notice-warn">${u("wifiOff",16)}<div><b>无法获取该范围的数据</b><span>${o(s)}</span></div></div><div class="blocking-actions"><button class="btn btn-primary" type="button" data-action="retry-meta">${u("refresh",17)} 再试一次</button><button class="btn btn-soft" type="button" data-action="open-filter">换个数据范围</button></div>`:`<div class="loading-line"><span class="spinner"></span>${o(s)}</div>${qa(5,"hero")}`}
    </div>`,ha(n.route)}async function yr(){let t=_(),e=jt(t);e?(n.snapshot=e,n.metaLoading=!1):(n.metaLoading=!0,n.snapshot=null),e&&T({preserveScroll:!1,animation:!1,initial:!0});try{let a=await re(n.filter.days,n.filter.rank);if(_()!==t)return;At(a),n.snapshot=a,n.metaLoading=!1,n.metaError=null,e?(a.updatedAt!==e.updatedAt||a.stale!==e.stale||a.fetchedAt!==e.fetchedAt)&&T({preserveScroll:!0,animation:!1}):T({preserveScroll:!1,animation:!0,initial:!0})}catch(a){if(_()!==t)return;n.metaLoading=!1,n.metaError=a?.message||"加载失败",e?(T({preserveScroll:!0,animation:!1}),n.online&&k("实时更新失败，当前展示最近一次缓存",{tone:"warn"})):T({preserveScroll:!1,animation:!1})}}async function se(t,e=null){if(De)return;let a=_();if(!(e?.key&&e.key!==a)&&!(t==="sse"&&e?.updatedAt&&n.snapshot?.filter?.key===a&&e.updatedAt===n.snapshot.updatedAt)){De=!0;try{let s=await re(n.filter.days,n.filter.rank);if(_()!==a)return;let i=!n.snapshot||n.snapshot.filter?.key!==a||s.updatedAt!==n.snapshot.updatedAt||s.fetchedAt!==n.snapshot.fetchedAt||s.stale!==n.snapshot.stale;At(s),n.snapshot=s,n.pendingUpdate=!1,ba(),i&&(T({preserveScroll:!0,animation:!1}),t!=="poll"&&k(`已同步最新数据 · ${z(s.updatedAt)}`,{iconName:"refresh",duration:2200})),n.sseConnected=!!(Lt&&Lt.readyState===1)}catch{}finally{De=!1}}}async function fe(){if(n.online&&!(De||n.metaLoading))try{let t=await Ye();n.status=t,t.filters?.days&&t.filters?.ranks&&(n.filters=t.filters);let e=_(),a=t.snapshots?.find(s=>s.key===e);a&&n.snapshot&&(Number(a.fetchedAt)>Number(n.snapshot.fetchedAt||0)||a.updatedAt!==n.snapshot.updatedAt||a.stale===!1&&n.snapshot.stale===!0)&&(n.prefs.autoRefresh?await se("poll"):fa())}catch{}}async function wr(){if(!ua){ua=!0,document.querySelectorAll(".refresh-btn").forEach(t=>t.classList.add("is-spinning")),n.prefs.haptics&&N(8);try{let t=await Ca(n.filter.days,n.filter.rank);At(t),(n.snapshot?.filter?.key===t.filter?.key||!n.snapshot)&&(n.snapshot=t,n.metaError=null,n.metaLoading=!1),n.pendingUpdate=!1,ba(),T({preserveScroll:!0,animation:!1}),t.throttled?k("刚刚已同步过，稍后再试"):t.refreshFailed?k("上游暂时繁忙，继续展示最近一次快照",{tone:"warn"}):k(`已同步最新数据 · ${z(t.updatedAt)}`,{iconName:"refresh"})}catch(t){k(t?.message||"刷新失败，请稍后重试",{tone:"error",iconName:"info"})}finally{ua=!1,document.querySelectorAll(".refresh-btn").forEach(t=>t.classList.remove("is-spinning"))}}}function fa(){n.pendingUpdate=!0,document.querySelectorAll(".refresh-btn").forEach(t=>t.classList.add("has-update"))}function ba(){document.querySelectorAll(".refresh-btn").forEach(t=>t.classList.remove("has-update"))}async function kr(t,e){if(t===n.filter.days&&e===n.filter.rank){V();return}wt({days:t,rank:e}),n.filter={days:t,rank:e},n.ui.heroLimit=15,n.ui.compLimit=10,n.ui.itemLimit=12,n.ui.traitLimit=12,n.pendingUpdate=!1,ba();let a=_(),s=jt(a);n.metaError=null,n.metaLoading=!0,n.snapshot=s||null,T({preserveScroll:!1,animation:!1,scrollTop:!0});try{let i=await re(t,e);if(_()!==a)return;At(i),n.snapshot=i,n.metaLoading=!1,n.metaError=null,T({preserveScroll:!!s,animation:!1})}catch(i){if(_()!==a)return;n.metaLoading=!1,n.metaError=i?.message||"加载失败",T({preserveScroll:!!s,animation:!1}),s&&k("实时更新失败，当前展示本地缓存",{tone:"warn"})}}function nn(t){if(t.name==="hero"){let e=n.championById.get(t.params.id);return e?`${e.name} · 英雄数据 · 弈势`:Fe.heroes}if(t.name==="comp"){let e=n.snapshot?.comps?.find(a=>a.id===t.params.id);return e?`${e.title} · 阵容详情 · 弈势`:Fe.comps}return Fe[t.name]||Fe.home}function T({preserveScroll:t=!1,animation:e=!0,scrollTop:a=!1,initial:s=!1,route:i=null}={}){i?cn(i):n.route=_e();let r=n.route,l=Dt("#view");if(!l)return;let p=r.key!==ae;p&&(ae=r.key);let d=window.scrollY||0;if(l.classList.toggle("no-enter",!e),!n.catalog){Ue("基础数据还没有准备好","无法加载本地或线上的游戏目录数据。");return}if(!n.snapshot){dn(),ha(r),document.title=nn(r),(a||p||s)&&requestAnimationFrame(()=>window.scrollTo(0,0));return}let c=an[r.name]||an.home;if(ma==="planner"&&r.name!=="planner")try{en?.()}catch{}let m;try{m=c.render(r)}catch(f){console.error("[render]",f),m=`<div class="view"><div class="empty-state">${u("info",30)}<h3>页面渲染遇到问题</h3><p>${o(f?.message||"未知错误")}</p><button class="btn btn-primary" type="button" data-action="reload-page">重新加载</button></div></div>`}let h=d;l.innerHTML=m;try{c.mount?.(l,r)}catch(f){console.error("[mount]",f)}ha(r),document.title=nn(r),ma=r.name,document.body.classList.toggle("is-home",r.name==="home"),document.body.classList.toggle("is-planner",r.name==="planner"),e||requestAnimationFrame(()=>l.classList.remove("no-enter")),a||p&&!t||s?requestAnimationFrame(()=>window.scrollTo(0,0)):t&&requestAnimationFrame(()=>window.scrollTo(0,h))}async function Sr(t){let e=t.dataset.sharePath||"/home",a=t.dataset.shareTitle||"弈势 · 云顶之弈实时数据",s=t.dataset.shareText||"实时查看云顶之弈英雄胜率、阵容与装备数据。",i=!!window.__YISHI_LOCAL_MODE__,r=`${location.origin}${location.pathname}#${e}`;if(navigator.share)try{await navigator.share(i?{title:a,text:s}:{title:a,text:s,url:r});return}catch(p){if(p?.name==="AbortError")return}await Vt(i?s:`${s}
${r}`)?k(i?"数据文案已复制，去粘贴分享吧":"链接与文案已复制，去粘贴分享吧"):k("复制失败，请手动复制地址栏链接",{tone:"warn"})}function Lr(t){let e=t.target.closest("[data-action]");if(!e)return;switch(e.dataset.action){case"open-search":t.preventDefault(),pn();break;case"refresh":t.preventDefault(),wr();break;case"retry-boot":t.preventDefault(),location.reload();break;case"open-filter":t.preventDefault(),Cr();break;case"open-info":t.preventDefault(),gs();break;case"open-item":t.preventDefault(),ts(e.dataset.itemId);break;case"open-trait":t.preventDefault(),es(e.dataset.traitId);break;case"open-compare-picker":t.preventDefault(),Ls();break;case"toggle-fav":{t.preventDefault();let s=e.dataset.favType,i=e.dataset.favId;if(s!=="units"&&s!=="comps")break;let r=ge(s,i);n.prefs.haptics&&N(6),k(r?s==="units"?"已收藏英雄":"已收藏阵容":"已取消收藏"),T({preserveScroll:!0,animation:!1});break}case"toggle-compare":{t.preventDefault();let s=e.dataset.unitId,i=ie(s);if(i.reason==="full"){k("最多同时对比 3 位英雄，先移除一位再添加",{tone:"warn"});break}n.prefs.haptics&&N(6),i.added?k(`已加入对比（${i.count}/3）${i.count>=2?" · 点击按钮进入对比":""}`):k("已从对比中移除"),T({preserveScroll:!0,animation:!1});break}case"share":t.preventDefault(),Sr(e);break;case"go-back":t.preventDefault(),$r();break;case"skip-main":t.preventDefault(),Dt("#view")?.focus();break;case"retry-meta":t.preventDefault(),n.filter&&xr();break;case"reload-page":location.reload();break;default:break}}async function xr(){let{days:t,rank:e}=n.filter;n.metaLoading=!0,n.metaError=null,T({preserveScroll:!1,animation:!1});try{let a=await re(t,e);if(_()!==_(t,e))return;At(a),n.snapshot=a,n.metaLoading=!1,T({preserveScroll:!1,animation:!1})}catch(a){n.metaLoading=!1,n.metaError=a?.message||"加载失败",T({preserveScroll:!1,animation:!1})}}function rn(t){let e=(n.filters?.ranks||ln.ranks).find(a=>a.id===t);return e?Array.isArray(e.tiers)&&e.tiers.length?`${e.hint||""}（${e.tiers.map(a=>br[a]||a).join(" / ")}）`.trim():e.hint||"":""}function Cr(){let t=n.filters||he(),e={days:n.filter.days,rank:n.filter.rank},a=_(e.days,e.rank),s=n.snapshot?.filter?.key===a?n.snapshot:null,i=`
    <div class="filter-sheet">
      <p class="filter-intro">${u("info",15)}<span>数据范围同时作用于首页、英雄、阵容、装备与对比。切换后会读取对应快照，通常只需几秒。</span></p>
      <section class="filter-group" aria-labelledby="filter-rank-label">
        <h3 id="filter-rank-label">段位范围</h3>
        <div class="filter-options filter-ranks" role="radiogroup" aria-labelledby="filter-rank-label">
          ${t.ranks.map(r=>`<button class="filter-option ${e.rank===r.id?"is-selected":""}" type="button" role="radio" aria-checked="${e.rank===r.id}" data-filter-rank="${o(r.id)}">
              <span class="filter-radio" aria-hidden="true"><i></i></span>
              <span class="filter-option-text"><b>${o(r.label)}</b><small>${o(r.hint||"")}</small></span>
            </button>`).join("")}
        </div>
        <p class="filter-help" id="filter-rank-help">${o(rn(e.rank))}</p>
      </section>
      <section class="filter-group" aria-labelledby="filter-days-label">
        <h3 id="filter-days-label">统计时间窗口</h3>
        <div class="filter-options filter-days" role="radiogroup" aria-labelledby="filter-days-label">
          ${t.days.map(r=>`<button class="filter-day ${e.days===r.id?"is-selected":""}" type="button" role="radio" aria-checked="${e.days===r.id}" data-filter-days="${r.id}"><b>${o(r.label)}</b><small>${r.id===1?"最新手感":r.id===3?"版本主流":"更长周期"}</small></button>`).join("")}
        </div>
        <p class="filter-help">时间窗口越短越贴近当下手感，越长样本越稳；榜单默认使用近 3 天。</p>
      </section>
      <div class="filter-sample" id="filter-sample"></div>
      <div class="filter-actions">
        <button class="btn btn-ghost" type="button" data-filter-cancel>取消</button>
        <button class="btn btn-primary" type="button" data-filter-apply>${u("check",17)} 应用并刷新</button>
      </div>
    </div>`;P({title:"选择数据范围",subtitle:"段位 × 时间窗口",html:i,className:"filter-sheet-wrap",onMount({body:r,close:l}){let p=r.querySelector("#filter-rank-help"),d=r.querySelector("#filter-sample"),c=()=>{r.querySelectorAll("[data-filter-rank]").forEach(f=>{let $=f.dataset.filterRank===e.rank;f.classList.toggle("is-selected",$),f.setAttribute("aria-checked",String($))}),r.querySelectorAll("[data-filter-days]").forEach(f=>{let $=Number(f.dataset.filterDays)===Number(e.days);f.classList.toggle("is-selected",$),f.setAttribute("aria-checked",String($))}),p.textContent=rn(e.rank);let m=_(e.days,e.rank),h=m===a?s:jt(m);if(h){let f=t.days.find(g=>g.id===e.days)?.label||`近 ${e.days} 天`,$=t.ranks.find(g=>g.id===e.rank)?.label||e.rank;d.innerHTML=`<span class="sample-dot"></span><span>${o($)} · ${o(f)} 约有 <b class="num">${X(h.sample)}</b> 场样本${m===a?"（当前）":"（已缓存，切换更快）"}</span>`}else d.innerHTML='<span class="sample-dot"></span><span>该范围尚未缓存，应用后将从实时数据源抓取。</span>'};r.addEventListener("click",m=>{let h=m.target.closest("[data-filter-rank]"),f=m.target.closest("[data-filter-days]");h?(e.rank=h.dataset.filterRank,n.prefs.haptics&&N(5),c()):f?(e.days=Number(f.dataset.filterDays),n.prefs.haptics&&N(5),c()):m.target.closest("[data-filter-cancel]")?l():m.target.closest("[data-filter-apply]")&&(l(),kr(e.days,e.rank))}),c()}})}function Ir(t){let e=t.trim().toLowerCase();if(!e)return null;let a=e.split(/\s+/).filter(Boolean),s=n.snapshot,i=m=>a.every(h=>m.toLowerCase().includes(h)),r=new Map((s?.units||[]).map(m=>[m.id,m])),l=n.catalog.champions.filter(m=>i(`${m.name} ${m.traits.join(" ")} ${m.roleLabel} ${m.id}`)).sort((m,h)=>(r.get(h.id)?.rank||99)-(r.get(m.id)?.rank||99)).slice(0,4),p=(s?.comps||[]).filter(m=>i(`${m.title} ${m.featured.join(" ")} ${m.units.map(h=>n.championById.get(h)?.name||"").join(" ")} ${m.traits.map(h=>h.name).join(" ")}`)).slice(0,3),d=(s?.items||[]).filter(m=>i(`${n.itemById.get(m.id)?.name||""} ${at[m.category]||""}`)).slice(0,4),c=(s?.traitSummary||[]).filter(m=>i(`${n.traitById.get(m.id)?.name||""}`)).slice(0,3);return{heroes:l,comps:p,items:d,traits:c,unitMap:r,total:l.length+p.length+d.length+c.length}}function Rr(t){if(!t)return"";if(!t.total)return`<div class="search-empty">${u("search",28)}<h3>没有找到“${o(t.query||"")}”</h3><p>试试英雄名、羁绊名或装备名，例如“洛”“法师”“水银”。</p></div>`;let{heroes:e,comps:a,items:s,traits:i,unitMap:r}=t,l=[];return e.length&&l.push(`<section class="search-group"><h4>英雄 <small>${e.length}</small></h4>${e.map(p=>{let d=r.get(p.id);return`<a class="search-result-row" href="#/hero/${encodeURIComponent(p.id)}"><img src="${o(p.asset)}" width="40" height="40" alt="" loading="lazy" decoding="async"><span><b>${o(p.name)}</b><small>${p.cost} 费 · ${p.traits.slice(0,2).map(o).join(" · ")}</small></span><em>${d?`登顶 ${v(d.winRate,1)}`:""}</em>${u("chevronRight",14)}</a>`}).join("")}</section>`),a.length&&l.push(`<section class="search-group"><h4>阵容 <small>${a.length}</small></h4>${a.map(p=>`<a class="search-result-row" href="#/comp/${encodeURIComponent(p.id)}"><img src="${o(n.championById.get(p.units[0])?.asset||"")}" width="40" height="40" alt="" loading="lazy" decoding="async"><span><b>${o(p.title)}</b><small>${o(p.leveling)} · ${p.units.length} 人成型</small></span><em>前四 ${v(p.top4Rate,1)}</em>${u("chevronRight",14)}</a>`).join("")}</section>`),s.length&&l.push(`<section class="search-group"><h4>装备 <small>${s.length}</small></h4>${s.map(p=>`<button class="search-result-row" type="button" data-action="open-item" data-item-id="${o(p.id)}"><span class="search-item-ico">${(()=>{let d=n.itemById.get(p.id);return d?`<img src="${o(d.icon)}" width="40" height="40" alt="" loading="lazy" decoding="async">`:""})()}</span><span><b>${o(n.itemById.get(p.id)?.name||"")}</b><small>${o(at[p.category]||"装备")}</small></span><em>前四 ${v(p.top4Rate,1)}</em>${u("chevronRight",14)}</button>`).join("")}</section>`),i.length&&l.push(`<section class="search-group"><h4>羁绊 <small>${i.length}</small></h4>${i.map(p=>{let d=n.traitById.get(p.id);return`<button class="search-result-row" type="button" data-action="open-trait" data-trait-id="${o(p.id)}"><span class="search-item-ico"><img src="${o(d?.icon||"")}" width="40" height="40" alt="" loading="lazy" decoding="async"></span><span><b>${o(d?.name||"")}</b><small>${p.isUnique?"独特羁绊":`最佳 ${p.units||"—"} 人档位`}</small></span><em>前四 ${v(p.top4Rate,1)}</em>${u("chevronRight",14)}</button>`}).join("")}</section>`),l.join("")}function pn(){let t=n.snapshot,e=t?.units?.[0]?n.championById.get(t.units[0].id):null,a=t?.comps?.[0],s=t?.items?.find(p=>p.category==="completed"),i=[e?.name,a?.featured?.[0]||a?.title?.split("·")[1]?.trim(),n.itemById.get(s?.id)?.name,"法师","护卫"].filter(Boolean).slice(0,5),r=null,l=`
    <div class="search-overlay">
      <label class="search-box search-sheet-box" for="global-search">${u("search",19)}<input id="global-search" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="搜索英雄、阵容、装备、羁绊…" aria-label="全局搜索"><button class="search-clear" type="button" data-global-clear aria-label="清空搜索" hidden>${u("close",15)}</button></label>
      <div class="search-suggest" id="global-suggest"><span>试试搜索</span>${i.map(p=>`<button type="button" class="search-chip" data-search-suggest="${o(p)}">${o(p)}</button>`).join("")}</div>
      <div class="search-results" id="global-results" aria-live="polite">
        <div class="search-start">
          <div class="search-start-art">${u("search",28)}</div>
          <h3>搜点什么？</h3>
          <p>输入英雄、羁绊或装备名称；当前快照中的 ${t?.units?.length||0} 位英雄、${t?.comps?.length||0} 套阵容都能查到。</p>
        </div>
      </div>
    </div>`;P({title:"全局搜索",subtitle:`SET ${n.catalog.setNumber} · ${t?.patch?.label||""} · 当前数据范围`,html:l,className:"search-sheet",onMount({body:p,close:d}){let c=p.querySelector("#global-search"),m=p.querySelector("#global-results"),h=p.querySelector("[data-global-clear]"),f=()=>{let $=c.value;if(h&&(h.hidden=!$),!$.trim()){r=null,m.innerHTML=`<div class="search-start"><div class="search-start-art">${u("search",28)}</div><h3>搜点什么？</h3><p>输入英雄、羁绊或装备名称；当前快照中的 ${t?.units?.length||0} 位英雄、${t?.comps?.length||0} 套阵容都能查到。</p></div>`;return}r=Ir($),r.query=$,m.innerHTML=Rr(r)};c?.addEventListener("input",f),c?.addEventListener("search",f),h?.addEventListener("click",()=>{c.value="",c.focus({preventScroll:!0}),f()}),p.addEventListener("click",$=>{let g=$.target.closest("[data-search-suggest]");if(g){c.value=g.dataset.searchSuggest,c.focus({preventScroll:!0}),f();return}$.target.closest("a[href]")&&d()}),requestAnimationFrame(()=>c?.focus({preventScroll:!0}))}})}function Er(){if(!window.__YISHI_LOCAL_MODE__&&!(!("EventSource"in window)||Lt)){try{Lt=new EventSource("/api/events")}catch{Lt=null;return}Lt.onopen=()=>{n.sseConnected=!0,n.pendingUpdate&&n.prefs.autoRefresh&&se("reconnect"),document.querySelectorAll(".live-indicator.is-offline").forEach(t=>t.classList.remove("is-offline"))},Lt.addEventListener("hello",()=>{n.sseConnected=!0}),Lt.addEventListener("meta",t=>{let e=null;try{e=JSON.parse(t.data||"{}")}catch{return}if(e.key===_()){if(!n.prefs.autoRefresh){fa();return}if(document.visibilityState==="hidden"){n.pendingUpdate=!0;return}se("sse",e)}}),Lt.onerror=()=>{n.sseConnected=!1}}}function Mr(){clearInterval(sn),sn=setInterval(()=>{document.visibilityState==="visible"&&n.online&&fe()},60*1e3)}function Tr(){document.visibilityState==="visible"&&(n.pendingUpdate&&n.prefs.autoRefresh?se("visibility"):fe())}function Ar(){window.__YISHI_LOCAL_MODE__||"serviceWorker"in navigator&&window.isSecureContext&&navigator.serviceWorker.register("/sw.js",{scope:"/"}).then(t=>{n.swReady=!0,t.waiting&&t.waiting.postMessage({type:"SKIP_WAITING"}),t.addEventListener("updatefound",()=>{let e=t.installing;e&&e.addEventListener("statechange",()=>{e.state==="installed"&&navigator.serviceWorker.controller&&k("新版本已就绪，重新打开应用后生效",{iconName:"refresh",duration:3200})})}),(location.hostname==="localhost"||location.hostname==="127.0.0.1")&&navigator.serviceWorker.ready.then(e=>{setTimeout(()=>e.active?.postMessage({type:"PRECACHE_ART"}),6e3)}).catch(()=>{})}).catch(()=>{n.swReady=!1})}var on=!1;function Br(){on||(on=!0,document.addEventListener("click",Lr),window.addEventListener("hashchange",()=>{let t=_e();if(tt){n.catalog&&n.snapshot?(V(),T({route:t,preserveScroll:!1,animation:!0,scrollTop:!0})):(cn(t),ae=t.key);return}V();let e=t.key!==ae;T({route:t,preserveScroll:!1,animation:!0,scrollTop:e})}),window.addEventListener("yishi:rerender",t=>{tt||T({preserveScroll:t.detail?.preserveScroll!==!1,animation:!1})}),window.addEventListener("yishi:check-updates",()=>fe()),window.addEventListener("yishi-local-updated",t=>{if(tt)return;let e=t.detail?.key;if(!(!e||e!==_())){if(!n.prefs.autoRefresh){fa();return}document.visibilityState==="visible"?se("local",{key:e}):n.pendingUpdate=!0}}),window.addEventListener("online",()=>{n.online=!0,tt||T({preserveScroll:!0,animation:!1}),n.pendingUpdate&&n.prefs.autoRefresh?se("online"):fe()}),window.addEventListener("offline",()=>{n.online=!1,tt||T({preserveScroll:!0,animation:!1})}),document.addEventListener("visibilitychange",()=>{tt||Tr()}),window.addEventListener("beforeinstallprompt",t=>{t.preventDefault(),n.installPrompt=t,!tt&&n.route.name==="me"&&T({preserveScroll:!0,animation:!1})}),window.addEventListener("appinstalled",()=>{n.installPrompt=null,n.standalone=!0,k("弈势已安装到你的设备"),!tt&&n.route.name==="me"&&T({preserveScroll:!0,animation:!1})}),window.addEventListener("keydown",t=>{(t.ctrlKey||t.metaKey)&&t.key.toLowerCase()==="k"&&(t.preventDefault(),pn())}))}async function Nr(){tt=!0,gr(),Br(),n.standalone=!!window.__YISHI_LOCAL_MODE__||window.matchMedia?.("(display-mode: standalone)")?.matches||window.navigator.standalone===!0,n.online=navigator.onLine!==!1,wa();let t=ga();t&&($e(t),n.catalogSource="cache"),n.route=_e(),ae=n.route.key,window.scrollTo(0,0);let e=!1,a=n.catalog?jt(_()):null;n.catalog&&a&&(n.filters=he(),He({filters:n.filters,defaults:{days:3,rank:"platinum"}}),n.snapshot=a,n.metaLoading=!1,e=!0,T({route:n.route,preserveScroll:!1,animation:!0,initial:!0}));let s=!1;if(n.online)try{let i=await xa(n.prefs.days,n.prefs.rank);if(i?.catalog&&i?.meta&&($e(i.catalog),ze(i.catalog),n.catalogSource="network",n.filters=i.status?.filters||he(),n.status=i.status||null,He(i.status||{filters:n.filters,defaults:n.defaults}),i.meta.filter?.key===_())){let r=n.snapshot,l=!r||r.filter?.key!==i.meta.filter.key||r.updatedAt!==i.meta.updatedAt||r.fetchedAt!==i.meta.fetchedAt||r.stale!==i.meta.stale;At(i.meta),n.snapshot=i.meta,n.metaLoading=!1,n.metaError=null,s=!0,e?l&&T({route:n.route,preserveScroll:!0,animation:!1}):T({route:n.route,preserveScroll:!1,animation:!0,initial:!0})}}catch(i){console.info("[boot] bootstrap fast path unavailable:",i?.message||i)}if(!s&&!e){let i=null;try{let[r,l]=await Promise.all([La(),Ye().catch(()=>null)]);$e(r),ze(r),n.catalogSource="network",i=l,i&&He(i)}catch(r){if(!n.catalog){tt=!1,Ue("暂时连不上弈势服务",r?.message||"无法加载基础目录数据");return}n.filters=he()}if(!n.catalog){tt=!1,Ue("暂时连不上弈势服务","无法加载基础目录数据");return}n.filters||(n.filters=he()),He(i||{filters:n.filters,defaults:{days:3,rank:"platinum"}}),n.route=_e(),ae=n.route.key,jt(_())||dn(),await yr(),(!ma||!n.snapshot)&&T({route:n.route,preserveScroll:!0,animation:!1,initial:!0})}tt=!1,Er(),Mr(),Ar(),fe(),window.__YISHI_BOOTED__=!0,setTimeout(()=>{ys?.().catch(i=>console.info("[startup-update]",i?.message||i))},350)}Nr().catch(t=>{console.error("[boot]",t),tt=!1,Ue("弈势启动时遇到问题",t?.message||"请刷新页面重试"),window.__YISHI_BOOTED__=!0});})();
