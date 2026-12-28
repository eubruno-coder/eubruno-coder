/* Immersive motion system — progressive enhancement, no dependencies. */
(() => {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const coarsePointer = window.matchMedia("(pointer: coarse)");
  const savedTheme = localStorage.getItem("portfolio-theme");
  function syncThemeControl(theme) {
    const icon = document.querySelector("#theme-icon"), label = document.querySelector("#theme-label");
    if (icon) icon.textContent = theme === "light" ? "☀" : "☾";
    if (label) label.textContent = theme === "light" ? "Tema claro" : "Tema escuro";
    const button = document.querySelector("#theme-toggle");
    if (button) button.setAttribute("aria-label", theme === "light" ? "Alternar para tema escuro" : "Alternar para tema claro");
  }
  if (!savedTheme) {
    const preferred = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    root.dataset.theme = preferred; syncThemeControl(preferred);
  }
  document.querySelector("#theme-toggle")?.addEventListener("click", () => {
    window.setTimeout(() => syncThemeControl(root.dataset.theme || "dark"), 0);
  });
  const progress = document.createElement("div");
  progress.className = "scroll-progress"; progress.setAttribute("aria-hidden", "true");
  progress.innerHTML = "<span></span>"; document.body.append(progress);
  const progressBar = progress.firstElementChild;
  let scrollTick = false;
  window.addEventListener("scroll", () => {
    if (scrollTick) return; scrollTick = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0) + ")";
      scrollTick = false;
    });
  }, { passive: true });
  const revealTargets = ".section-heading,.metrics-grid,.module-card,.project-card,.repo-card,.info-card,.catalog-toolbar";
  let revealObserver;
  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add("is-visible"); revealObserver.unobserve(entry.target); }
    }), { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
  }
  function startParticles(hero) {
    const canvas = document.createElement("canvas"); canvas.id = "ambient-canvas";
    canvas.setAttribute("aria-hidden", "true"); hero.prepend(canvas);
    const ctx = canvas.getContext("2d", { alpha: true }); if (!ctx) return;
    let width = 0, height = 0, frame = 0, particles = [];
    const count = Math.min(68, Math.max(28, Math.floor(hero.clientWidth / 13)));
    const resize = () => {
      const rect = hero.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 1.6);
      width = rect.width; height = rect.height; canvas.width = Math.round(width*dpr); canvas.height = Math.round(height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      particles = Array.from({length:count},()=>({x:Math.random()*width,y:Math.random()*height,r:.5+Math.random()*1.25,vx:(Math.random()-.5)*.19,vy:-.08-Math.random()*.16,a:.16+Math.random()*.5}));
    };
    const draw = () => {
      ctx.clearRect(0,0,width,height);
      particles.forEach((p,i)=>{
        p.x+=p.vx;p.y+=p.vy;if(p.y < -5){p.y=height+5;p.x=Math.random()*width}
        if(p.x < -5)p.x=width+5;if(p.x > width+5)p.x=-5;
        ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle="rgba(167,177,255,"+p.a+")";ctx.fill();
        for(let j=i+1;j<particles.length;j++){const q=particles[j],dx=p.x-q.x,dy=p.y-q.y,d=Math.hypot(dx,dy);if(d<94){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.strokeStyle="rgba(123,153,255,"+((1-d/94)*.105)+")";ctx.lineWidth=.7;ctx.stroke()}}
      });
      frame=requestAnimationFrame(draw);
    };
    resize();draw();new ResizeObserver(resize).observe(hero);
    document.addEventListener("visibilitychange",()=>{if(document.hidden)cancelAnimationFrame(frame);else if(!reduceMotion.matches)draw()});
  }
  function decoratePage() {
    const page=document.querySelector("#app");if(!page)return;
    if(revealObserver){page.classList.add("reveal-ready");page.querySelectorAll(revealTargets).forEach((el,index)=>{
      if(el.dataset.revealBound)return;el.dataset.revealBound="true";el.classList.add("reveal-item");
      el.style.transitionDelay=(Math.min(index%5,4)*65)+"ms";revealObserver.observe(el);
    })}
    const hero=page.querySelector(".platform-hero");
    if(hero&&!hero.querySelector("#ambient-canvas")&&!reduceMotion.matches)startParticles(hero);
    page.querySelectorAll(".module-card,.project-card,.repo-card,.info-card,.metric-card").forEach(card=>{
      if(card.dataset.glowBound)return;card.dataset.glowBound="true";
      card.addEventListener("pointermove",event=>{const rect=card.getBoundingClientRect();card.style.setProperty("--card-x",(event.clientX-rect.left)+"px");card.style.setProperty("--card-y",(event.clientY-rect.top)+"px")},{passive:true});
    });
  }
  if(!coarsePointer.matches){let pointerFrame=false;window.addEventListener("pointermove",event=>{
    if(pointerFrame)return;pointerFrame=true;requestAnimationFrame(()=>{root.style.setProperty("--ambient-x",event.clientX+"px");root.style.setProperty("--ambient-y",event.clientY+"px");pointerFrame=false});
  },{passive:true})}
  const page=document.querySelector("#app");
  if(page){new MutationObserver(decoratePage).observe(page,{childList:true,subtree:true});decoratePage()}
})();