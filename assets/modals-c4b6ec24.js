const w="https://rickandmortyapi.com/api",_=new Map,v=(t,e={})=>{const s=new URL(`${w}${t}`);return Object.entries(e).forEach(([n,a])=>{if(a==null)return;const o=String(a).trim();o!==""&&o.toLowerCase()!=="all"&&s.searchParams.set(n,o)}),s.toString()},L=t=>new Promise(e=>setTimeout(e,t)),u=async(t,{emptyOn404:e=!1,retries:s=2,timeout:n=8e3,signal:a}={})=>{if(_.has(t))return _.get(t);for(let o=0;o<=s;o++){const c=new AbortController,i=setTimeout(()=>c.abort(),n),p=()=>c.abort();if(a){if(a.aborted)throw clearTimeout(i),new DOMException("Aborted","AbortError");a.addEventListener("abort",p,{once:!0})}try{const r=await fetch(t,{signal:c.signal});if(r.status===404&&e){const h={results:[],info:{count:0,pages:0,next:null,prev:null}};return _.set(t,h),h}if((r.status===429||r.status>=500)&&o<s){await L(600*(o+1));continue}if(!r.ok)throw new Error(`HTTP ${r.status} for ${t}`);const f=await r.json();return _.set(t,f),f}catch(r){if(a!=null&&a.aborted)throw r;if(o<s){await L(600*(o+1));continue}throw r}finally{clearTimeout(i),a==null||a.removeEventListener("abort",p)}}},j=(t={},e={})=>u(v("/character",t),{emptyOn404:!0,...e}),O=(t={},e={})=>u(v("/episode",t),{emptyOn404:!0,...e}),M=t=>u(`${w}/character/${t}`),U=t=>u(`${w}/episode/${t}`),b=async(t=[],e=20)=>{const s=t.slice(0,e);if(!s.length)return[];const a=s[0].includes("/episode/")?"episode":"character",o=s.map(c=>c.split("/").pop()).filter(Boolean);if(!o.length)return[];try{const c=await u(`${w}/${a}/${o.join(",")}`);return Array.isArray(c)?c:[c]}catch(c){return console.error("[API fetchByUrls]",c),[]}},q={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},l=(t="")=>String(t).replace(/[&<>"']/g,e=>q[e]),N=(t=[])=>t.map(e=>{var s,n;return`
      <li data-character-id="${e.id}">
        <div class="character-card__thumb is-loading">
          <img
            class="character-card__img"
            data-src="${l(e.image)}"
            alt="${l(e.name)}"
            width="300"
            height="300"
            decoding="async"
          />
        </div>
        <h3 class="character-card__name">${l(e.name)}</h3>
        <p class="character-card__meta"><span>Origin:</span> ${l(((s=e.origin)==null?void 0:s.name)||"Unknown")}</p>
        <p class="character-card__meta"><span>Location:</span> ${l(((n=e.location)==null?void 0:n.name)||"Unknown")}</p>
      </li>
    `}).join(""),x=(t=[])=>t.map(e=>`
      <li class="modal-episodes__item" data-episode-id="${e.id}" style="cursor: pointer;">
        <h4 class="modal-episodes__name">${l(e.name)}</h4>
        <div class="modal-episodes__meta">
          <div>
            <span class="modal-info__label">Air date</span>
            <span class="modal-info__value">${l(e.air_date)}</span>
          </div>
          <div>
            <span class="modal-info__label">Episode</span>
            <span class="modal-info__value">${l(e.episode)}</span>
          </div>
        </div>
      </li>
    `).join(""),$={1:new URL("/Rick-and-Morty/assets/season1-56be9eaa.png",self.location).href,2:new URL("/Rick-and-Morty/assets/season2-d89bfb43.png",self.location).href,3:new URL("/Rick-and-Morty/assets/season3-4b14a565.png",self.location).href,4:new URL("/Rick-and-Morty/assets/season4-014eee75.png",self.location).href,5:new URL("/Rick-and-Morty/assets/season5-e55854d5.png",self.location).href,6:new URL("/Rick-and-Morty/assets/season6-f6026f50.png",self.location).href},m=(t="")=>String(t).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;"),A=(t="")=>{const e=String(t).match(/S0?([1-6])/i);return e?Number(e[1]):1},P=(t=[])=>t.map(e=>{const s=A(e.episode),n=$[s]||$[1];return`
        <li data-episode-id="${e.id}">
          <article class="episode-card" style="--episode-bg: url('${m(n)}');">
            <h3 class="episode-card__title">${m(e.name)}</h3>
            <div class="episode-card__meta">
              <div class="episode-card__info">
                <span class="episode-card__label">Season</span>
                <span class="episode-card__value">${s}</span>
              </div>
              <div class="episode-card__info">
                <span class="episode-card__label">Air date</span>
                <span class="episode-card__value">${m(e.air_date)}</span>
              </div>
            </div>
          </article>
        </li>
      `}).join(""),R=(t=[])=>t.map(e=>`
      <li class="modal-characters__item" data-character-id="${e.id}" style="cursor: pointer;">
        <img
          src="${m(e.image)}"
          alt="${m(e.name)}"
          class="modal-characters__avatar"
          loading="lazy"
        />
        <span class="modal-characters__name">${m(e.name)}</span>
      </li>
    `).join(""),y=()=>({charBackdrop:document.querySelector("[data-character-modal]"),epBackdrop:document.querySelector("[data-episode-modal]")});let g=null;const T=()=>{document.body.style.overflow="hidden"},H=()=>{const{charBackdrop:t,epBackdrop:e}=y(),s=!t||t.classList.contains("is-hidden"),n=!e||e.classList.contains("is-hidden");s&&n&&(document.body.style.overflow="")},S=()=>{const{charBackdrop:t,epBackdrop:e}=y();t==null||t.classList.add("is-hidden"),e==null||e.classList.add("is-hidden"),H()},k=t=>{t&&(t.classList.remove("is-hidden"),T())},B=async t=>{var h,E;const{charBackdrop:e,epBackdrop:s}=y();if(!e)return;s==null||s.classList.add("is-hidden"),k(e);const n=e.querySelector("[data-character-img]"),a=e.querySelector("[data-character-status]"),o=e.querySelector("[data-character-species]"),c=e.querySelector("[data-character-gender]"),i=e.querySelector("[data-character-origin]"),p=e.querySelector("[data-character-location]"),r=e.querySelector("[data-character-type]"),f=e.querySelector("[data-character-episodes]");a&&(a.textContent="Loading..."),f&&(f.innerHTML="");try{const d=await M(t);n&&(n.src=d.image,n.alt=d.name),a&&(a.textContent=d.status||"Unknown"),o&&(o.textContent=d.species||"Unknown"),c&&(c.textContent=d.gender||"Unknown"),i&&(i.textContent=((h=d.origin)==null?void 0:h.name)||"Unknown"),p&&(p.textContent=((E=d.location)==null?void 0:E.name)||"Unknown"),r&&(r.textContent=d.type||"—");const C=await b(d.episode||[],15);f&&(f.innerHTML=x(C))}catch{a&&(a.textContent="Error")}},I=async t=>{const{charBackdrop:e,epBackdrop:s}=y();if(!s)return;e==null||e.classList.add("is-hidden"),k(s);const n=s.querySelector("[data-episode-title]"),a=s.querySelector("[data-episode-id]"),o=s.querySelector("[data-episode-date]"),c=s.querySelector("[data-episode-characters]");n&&(n.textContent="Loading..."),c&&(c.innerHTML="");try{const i=await U(t);n&&(n.textContent=i.name),a&&(a.textContent=`${i.episode} (#${i.id})`),o&&(o.textContent=i.air_date);const p=await b(i.characters||[],24);c&&(c.innerHTML=R(p))}catch{n&&(n.textContent="Failed to load episode")}},z=()=>{var s,n;const{charBackdrop:t,epBackdrop:e}=y();[t,e].forEach(a=>{a&&a.addEventListener("click",o=>{(o.target===a||o.target.closest("[data-modal-close]"))&&S()})}),(s=t==null?void 0:t.querySelector("[data-character-episodes]"))==null||s.addEventListener("click",a=>{const o=a.target.closest("[data-episode-id]");o&&I(o.dataset.episodeId)}),(n=e==null?void 0:e.querySelector("[data-episode-characters]"))==null||n.addEventListener("click",a=>{const o=a.target.closest("[data-character-id]");o&&B(o.dataset.characterId)}),g||(g=a=>{a.key==="Escape"&&S()},document.addEventListener("keydown",g))};export{I as a,P as b,N as c,O as d,j as f,z as i,B as o};
