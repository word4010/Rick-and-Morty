const w="https://rickandmortyapi.com/api",_=new Map,b=(t,e={})=>{const s=new URL(`${w}${t}`);return Object.entries(e).forEach(([o,a])=>{if(a==null)return;const n=String(a).trim();n!==""&&n.toLowerCase()!=="all"&&s.searchParams.set(o,n)}),s.toString()},S=t=>new Promise(e=>setTimeout(e,t)),h=async(t,{emptyOn404:e=!1,retries:s=2,timeout:o=8e3,signal:a}={})=>{if(_.has(t))return _.get(t);for(let n=0;n<=s;n++){const c=new AbortController,r=setTimeout(()=>c.abort(),o),i=()=>c.abort();if(a){if(a.aborted)throw clearTimeout(r),new DOMException("Aborted","AbortError");a.addEventListener("abort",i,{once:!0})}try{const d=await fetch(t,{signal:c.signal});if(d.status===404&&e){const m={results:[],info:{count:0,pages:0,next:null,prev:null}};return _.set(t,m),m}if((d.status===429||d.status>=500)&&n<s){await S(600*(n+1));continue}if(!d.ok)throw new Error(`HTTP ${d.status} for ${t}`);const u=await d.json();return _.set(t,u),u}catch(d){if(a!=null&&a.aborted)throw d;if(n<s){await S(600*(n+1));continue}throw d}finally{clearTimeout(r),a==null||a.removeEventListener("abort",i)}}},P=(t={},e={})=>h(b("/character",t),{emptyOn404:!0,...e}),z=(t={},e={})=>h(b("/episode",t),{emptyOn404:!0,...e}),U=t=>h(`${w}/character/${t}`),q=t=>h(`${w}/episode/${t}`),$=async(t=[],e=20)=>{const s=t.slice(0,e);if(!s.length)return[];const a=s[0].includes("/episode/")?"episode":"character",n=s.map(c=>c.split("/").pop()).filter(Boolean);if(!n.length)return[];try{const c=await h(`${w}/${a}/${n.join(",")}`);return Array.isArray(c)?c:[c]}catch(c){return console.error("[API fetchByUrls]",c),[]}},A={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},p=(t="")=>String(t).replace(/[&<>"']/g,e=>A[e]),D=(t=[])=>t.map(e=>{var s,o;return`
      <li data-character-id="${e.id}">
        <div class="character-card__thumb is-loading">
          <img
            class="character-card__img"
            data-src="${p(e.image)}"
            alt="${p(e.name)}"
            width="300"
            height="300"
            decoding="async"
          />
        </div>
        <h3 class="character-card__name">${p(e.name)}</h3>
        <p class="character-card__meta"><span>Origin:</span> ${p(((s=e.origin)==null?void 0:s.name)||"Unknown")}</p>
        <p class="character-card__meta"><span>Location:</span> ${p(((o=e.location)==null?void 0:o.name)||"Unknown")}</p>
      </li>
    `}).join(""),R=(t=[])=>t.map(e=>`
      <li class="modal-episodes__item" data-episode-id="${e.id}" style="cursor: pointer;">
        <h4 class="modal-episodes__name">${p(e.name)}</h4>
        <div class="modal-episodes__meta">
          <div>
            <span class="modal-info__label">Air date</span>
            <span class="modal-info__value">${p(e.air_date)}</span>
          </div>
          <div>
            <span class="modal-info__label">Episode</span>
            <span class="modal-info__value">${p(e.episode)}</span>
          </div>
        </div>
      </li>
    `).join(""),L={1:new URL("/Rick-and-Morty/assets/season1-56be9eaa.png",self.location).href,2:new URL("/Rick-and-Morty/assets/season2-d89bfb43.png",self.location).href,3:new URL("/Rick-and-Morty/assets/season3-4b14a565.png",self.location).href,4:new URL("/Rick-and-Morty/assets/season4-014eee75.png",self.location).href,5:new URL("/Rick-and-Morty/assets/season5-e55854d5.png",self.location).href,6:new URL("/Rick-and-Morty/assets/season6-f6026f50.png",self.location).href},f=(t="")=>String(t).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;"),x=(t="")=>{const e=String(t).match(/S0?([1-6])/i);return e?Number(e[1]):1},Y=(t=[])=>t.map(e=>{const s=x(e.episode),o=L[s]||L[1];return`
        <li data-episode-id="${e.id}">
          <article class="episode-card" style="--episode-bg: url('${f(o)}');">
            <h3 class="episode-card__title">${f(e.name)}</h3>
            <div class="episode-card__meta">
              <div class="episode-card__info">
                <span class="episode-card__label">Season</span>
                <span class="episode-card__value">${s}</span>
              </div>
              <div class="episode-card__info">
                <span class="episode-card__label">Air date</span>
                <span class="episode-card__value">${f(e.air_date)}</span>
              </div>
            </div>
          </article>
        </li>
      `}).join(""),H=(t=[])=>t.map(e=>`
      <li class="modal-characters__item" data-character-id="${e.id}" style="cursor: pointer;">
        <img
          src="${f(e.image)}"
          alt="${f(e.name)}"
          class="modal-characters__avatar"
          loading="lazy"
        />
        <span class="modal-characters__name">${f(e.name)}</span>
      </li>
    `).join(""),y=()=>({charBackdrop:document.querySelector("[data-character-modal]"),epBackdrop:document.querySelector("[data-episode-modal]")});let g=null;const O=()=>{document.body.style.overflow="hidden"},B=()=>{const{charBackdrop:t,epBackdrop:e}=y(),s=!t||t.classList.contains("is-hidden"),o=!e||e.classList.contains("is-hidden");s&&o&&(document.body.style.overflow="")},v=()=>{const{charBackdrop:t,epBackdrop:e}=y();t==null||t.classList.add("is-hidden"),e==null||e.classList.add("is-hidden"),B()},M=t=>{t&&(t.classList.remove("is-hidden"),O())},I=async t=>{var m,E;const{charBackdrop:e,epBackdrop:s}=y();if(!e)return;s==null||s.classList.add("is-hidden"),M(e);const o=e.querySelector("[data-character-img]"),a=e.querySelector("[data-character-status]"),n=e.querySelector("[data-character-species]"),c=e.querySelector("[data-character-gender]"),r=e.querySelector("[data-character-origin]"),i=e.querySelector("[data-character-location]"),d=e.querySelector("[data-character-type]"),u=e.querySelector("[data-character-episodes]");a&&(a.textContent="Loading..."),u&&(u.innerHTML="");try{const l=await U(t);o&&(o.src=l.image,o.alt=l.name),a&&(a.textContent=l.status||"Unknown"),n&&(n.textContent=l.species||"Unknown"),c&&(c.textContent=l.gender||"Unknown"),r&&(r.textContent=((m=l.origin)==null?void 0:m.name)||"Unknown"),i&&(i.textContent=((E=l.location)==null?void 0:E.name)||"Unknown"),d&&(d.textContent=l.type||"—");const C=await $(l.episode||[],15);u&&(u.innerHTML=R(C))}catch{a&&(a.textContent="Error")}},j=async t=>{const{charBackdrop:e,epBackdrop:s}=y();if(!s)return;e==null||e.classList.add("is-hidden"),M(s);const o=s.querySelector("[data-episode-title]"),a=s.querySelector("[data-episode-id]"),n=s.querySelector("[data-episode-date]"),c=s.querySelector("[data-episode-characters]");o&&(o.textContent="Loading..."),c&&(c.innerHTML="");try{const r=await q(t);o&&(o.textContent=r.name),a&&(a.textContent=`${r.episode} (#${r.id})`),n&&(n.textContent=r.air_date);const i=await $(r.characters||[],24);c&&(c.innerHTML=H(i))}catch{o&&(o.textContent="Failed to load episode")}},G=()=>{var s,o;const{charBackdrop:t,epBackdrop:e}=y();[t,e].forEach(a=>{a&&a.addEventListener("click",n=>{(n.target===a||n.target.closest("[data-modal-close]"))&&v()})}),(s=t==null?void 0:t.querySelector("[data-character-episodes]"))==null||s.addEventListener("click",a=>{const n=a.target.closest("[data-episode-id]");n&&j(n.dataset.episodeId)}),(o=e==null?void 0:e.querySelector("[data-episode-characters]"))==null||o.addEventListener("click",a=>{const n=a.target.closest("[data-character-id]");n&&I(n.dataset.characterId)}),g||(g=a=>{a.key==="Escape"&&v()},document.addEventListener("keydown",g))},T=40,F=100,k=()=>window.scrollY||document.documentElement.scrollTop||0,N=(t=".catalog",{topOffset:e=T,onlyIfBelow:s=!1}={})=>{const o=typeof t=="string"?document.querySelector(t):t,n=window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",c=k();if(!o){(!s||c>0)&&window.scrollTo({top:0,behavior:n});return}const r=Math.max(0,o.getBoundingClientRect().top+c-e);if(s&&c<=r)return;const i=c>r?r:0;window.scrollTo({top:i,behavior:n})},J=(t=".catalog",{topOffset:e=T,showAt:s=F}={})=>{const o=document.querySelector("[data-scroll-top]"),a=document.querySelector(t);if(!o)return;let n=!1;const c=()=>{n=!1;const i=k()>=s;o.classList.toggle("is-visible",i),o.setAttribute("aria-hidden",String(!i)),o.tabIndex=i?0:-1},r=()=>{n||(n=!0,window.requestAnimationFrame(c))};o.addEventListener("click",()=>{o.blur(),N(a,{topOffset:e})}),window.addEventListener("scroll",r,{passive:!0}),window.addEventListener("resize",r,{passive:!0}),c()};export{J as a,j as b,D as c,Y as d,z as e,P as f,G as i,I as o,N as s};
