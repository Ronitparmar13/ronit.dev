import{L as K,u as Q,M as ee,N as O,O as te,d as g,P as ne,K as x,Q as re,r as f,o as P,g as S,S as q,a as M,c as b,b as u,i as v,t as B,m as _,p as j,E as oe,_ as N,R as se,U as H,V as ae,F as ie,j as le,x as k,h as I,W as ce,X as ue,y as pe,v as U,l as W,Y as L,k as m,Z as de,z as A,T as me,$ as ge,a0 as fe,a1 as ye,a2 as z,D as F,H as ve,a3 as he,J as Se,q as Y,a4 as _e,f as be,a5 as je,s as xe,w as we}from"#entry";
import{PROJECT_DETAILS as PD}from"./project-details.js?v=2";
import{mountAgentRelay as AR}from"./agent-relay.js";

function Pe(e){const t=e||Q();return t.ssrContext?.head||t.runWithContext(()=>{if(ee()){const n=O(te);if(!n)throw new Error("[nuxt] [unhead] Missing Unhead instance.");return n}})}
function ke(e,t={}){const n=t.head||Pe(t.nuxt);return K(e,{head:n,...t})}
const R=Symbol("head-component"),V={body:{type:Boolean,default:void 0},tagPosition:{type:String}},E=e=>{const t=Object.fromEntries(Object.entries(e).filter(([n,r])=>r!==void 0));return typeof t.body<"u"&&(t.tagPosition=t.body?"bodyClose":"head"),typeof t.renderPriority<"u"&&(t.tagPriority=t.renderPriority),t};
function w(){return O(R,X,!0)}
function X(){const e=O(R,null);if(e)return e;const t=ne({}),n=ke(t),r={input:t,entry:n};return re(R,r),r}
const C={accesskey:String,autocapitalize:String,autofocus:{type:Boolean,default:void 0},class:{type:[String,Object,Array],default:void 0},contenteditable:{type:Boolean,default:void 0},contextmenu:String,dir:String,draggable:{type:Boolean,default:void 0},enterkeyhint:String,exportparts:String,hidden:{type:Boolean,default:void 0},id:String,inputmode:String,is:String,itemid:String,itemprop:String,itemref:String,itemscope:String,itemtype:String,lang:String,nonce:String,part:String,slot:String,spellcheck:{type:Boolean,default:void 0},style:{type:[String,Object,Array],default:void 0},tabindex:String,title:String,translate:String,renderPriority:[String,Number],tagPriority:{type:[String,Number]}};
g({name:"NoScript",inheritAttrs:!1,props:{...C,...V,title:String},setup(e,{slots:t}){const{input:n}=w();n.noscript||=[];const r=n.noscript.push({})-1;return x(()=>n.noscript[r]=null),()=>{const o=E(e),s=t.default?.(),a=[];if(s)for(const l of s)l.children&&a.push(l.children);return a.length>0&&(o.innerHTML=a.join("")),n.noscript[r]=o,null}}});
g({name:"Link",inheritAttrs:!1,props:{...C,...V,as:String,crossorigin:String,disabled:Boolean,fetchpriority:String,href:String,hreflang:String,imagesizes:String,imagesrcset:String,integrity:String,media:String,prefetch:{type:Boolean,default:void 0},referrerpolicy:String,rel:String,sizes:String,title:String,type:String,methods:String,target:String},setup(e){const{input:t}=w();t.link||=[];const n=t.link.push({})-1;return x(()=>t.link[n]=null),()=>(t.link[n]=E(e),null)}});
g({name:"Base",inheritAttrs:!1,props:{...C,href:String,target:String},setup(e){const{input:t}=w();return x(()=>t.base=null),()=>(t.base=E(e),null)}});
const Ne=g({name:"Title",inheritAttrs:!1,setup(e,{slots:t}){const{input:n}=w();return x(()=>n.title=null),()=>{const r=t.default?.();return n.title=r?.[0]?.children?String(r?.[0]?.children):void 0,null}}});
const Ce=g({name:"Meta",inheritAttrs:!1,props:{...C,charset:String,content:String,httpEquiv:String,name:String,property:String},setup(e){const{input:t}=w();t.meta||=[];const n=t.meta.push({})-1;return x(()=>t.meta[n]=null),()=>{const r={"http-equiv":e.httpEquiv,...E(e)};return"httpEquiv"in r&&delete r.httpEquiv,t.meta[n]=r,null}}});
g({name:"Style",inheritAttrs:!1,props:{...C,...V,type:String,media:String,nonce:String,title:String,scoped:{type:Boolean,default:void 0}},setup(e,{slots:t}){const{input:n}=w();n.style||=[];const r=n.style.push({})-1;return x(()=>n.style[r]=null),()=>{const o=E(e),s=t.default?.()?.[0]?.children;return s&&(n.style[r]=o,o.textContent=s),null}}});
const Te=g({name:"Head",inheritAttrs:!1,setup:(e,t)=>(X(),()=>t.slots.default?.())});
g({name:"Html",inheritAttrs:!1,props:{...C,manifest:String,version:String,xmlns:String},setup(e,t){const{input:n}=w();return x(()=>n.htmlAttrs=null),()=>(n.htmlAttrs={...e,...t.attrs},t.slots.default?.())}});

const $e={class:"infos"};
const Ee={class:"right"};
const Be=g({
  __name:"ProjectInfos",
  props:{project:{},detail:{}},
  setup(e){
    const t=f(null),n=f(null);
    let r=null;
    const scrollToArch=()=>{
      const el=document.getElementById("case-architecture");
      el&&el.scrollIntoView({behavior:"smooth",block:"start"});
    };
    return P(()=>{
      r=S.context(()=>{
        if(!t.value||!n.value)return;
        const o=new q(t.value,{type:"lines",linesClass:"line"});
        const s=new q(n.value,{type:"lines",linesClass:"line"});
        const a=[...o.lines,...s.lines];
        S.set(a,{yPercent:100,opacity:0});
        S.to(a,{yPercent:0,opacity:1,duration:.8,ease:"power3.out",stagger:.06,scrollTrigger:{trigger:t.value,start:"top 96%",once:!0}});
      });
    }),M(()=>{r?.revert()}),(o,s)=>{
      const d=e.detail;
      return u(),b("div",$e,[
        v("div",{class:"infos-left-col"},[
          d?(u(),b("div",{key:0,class:"infos-eyebrow"},[
            v("span",{class:"infos-eyebrow-dot"}),
            Y(B(d.index)+" / 10 · "+B(d.category),1)
          ])):j("",!0),
          v("h2",{ref_key:"titleRef",ref:t},B(e.project.title),513),
          d?.tagline?(u(),b("p",{key:1,class:"infos-tagline"},B(d.tagline),1)):j("",!0),
        ]),
        v("div",Ee,[
          v("p",{ref_key:"descRef",ref:n},B(e.project.shortDescription),513),
          v("div",{class:"infos-actions"},[
            e.project.behanceUrl?(u(),_(oe,{key:0,link:e.project.behanceUrl,label:"view on github",class:"dark"},null,8,["link"])):j("",!0),
            d?(u(),b("button",{key:1,type:"button",class:"ghost-pill-btn",onClick:scrollToArch},"architecture ↓")):j("",!0),
          ]),
          d?.stack?.length?(u(),b("div",{key:0,class:"stack-chips"},[
            (u(!0),b(ie,null,le(d.stack,item=>(u(),b("span",{key:item,class:"stack-chip"},B(item),1))),128))
          ])):j("",!0),
        ])
      ]);
    };
  }
});
const Ae=Object.assign(N(Be,[["__scopeId","data-v-77d01240"]]),{__name:"ProjectInfos"});

const Re={class:"styleframes"};
const Oe=g({
  __name:"ProjectStyleframes",
  props:{plates:{}},
  setup(e){
    const t=f([]);
    let n=null;
    return P(()=>{
      n=S.context(()=>{
        t.value.forEach(r=>{
          const o=r.querySelector("img");
          if(!o)return;
          S.timeline({scrollTrigger:{trigger:r,start:"top 88%",once:!0}})
            .to(r,{scale:1,opacity:1,duration:.85,ease:"power3.out"},0)
            .to(o,{scale:1,duration:1.1,ease:"power3.out"},0);
        });
      });
    }),M(()=>{n?.revert()}),(r,o)=>(
      u(),b("div",Re,[
        (u(!0),b(ie,null,le(e.plates,(a,l)=>(
          u(),b("figure",{key:`plate-${l}`,ref_for:!0,ref_key:"frameRefs",ref:t,class:"styleframe",style:"margin:0"},[
            v("img",{src:a.src,alt:a.caption||a.tag,loading:"lazy"},null,8,["src","alt"]),
            v("figcaption",{class:"styleframe-caption"},[
              v("span",{class:"styleframe-caption-tag"},B(a.tag),1),
              v("span",null,B(a.caption),1),
            ])
          ])
        )),128))
      ])
    );
  }
});
const Me=Object.assign(N(Oe,[["__scopeId","data-v-5bad823a"]]),{__name:"ProjectStyleframes"});

const Ve=["poster"];
const qe=g({
  __name:"VideoPreview",
  props:{video:{}},
  setup(e){
    const t=e,n=I(),r=f(null),o=f(null),s=f(null),a=ce(t.video.asset.playbackId),l=f(!1),d=ue(t.video.asset.playbackId),h=f(!1),i=pe(),{enabled:c}=U(i),{tabletPortrait:y,touch:p}=W();
    const T=()=>{l.value=!0},Z=()=>{h.value=!0,c.value&&n.animateGlobalVolume(0,500)},J=()=>{h.value=!1,c.value&&setTimeout(()=>{n.animateGlobalVolume(1,500)},500)};
    return P(()=>{
      if(o.value)if(o.value.addEventListener("play",T),L.isSupported()&&window.navigator.vendor.indexOf("Apple")===-1){
        const $=new L({startLevel:-1,abrEwmaDefaultEstimate:5e6,maxBufferLength:30,lowLatencyMode:!1});
        $.loadSource(a),$.attachMedia(o.value),$.on(L.Events.MANIFEST_PARSED,()=>{o.value&&(o.value.muted=!0,o.value.play().catch(console.error))}),s.value=$;
      }else o.value.canPlayType("application/vnd.apple.mpegurl")&&(o.value.src=a,o.value.play().catch(console.error));
    }),M(()=>{s.value&&s.value.destroy(),o.value&&o.value.removeEventListener("play",T)}),($,tt)=>(
      u(),b("div",{ref_key:"wrapperRef",ref:r,class:"preview-wrapper"},[
        v("video",{ref_key:"videoRef",ref:o,playsinline:"",autoplay:"",muted:"",loop:"","disable-picture-in-picture":"",class:"preview-video",poster:m(d),onClick:Z},null,8,Ve),
        !m(p)&&!m(y)?(u(),_(de,{key:0,wrapper:r.value,label:"play !"},null,8,["wrapper"])):j("",!0),
        k(me,{name:"video-fade"},{default:A(()=>[h.value?(u(),_(ge,{key:0,video:e.video,thumbnail:m(d),onClose:J},null,8,["video","thumbnail"])):j("",!0)]),_:1})
      ],512)
    );
  }
});
const Fe=Object.assign(N(qe,[["__scopeId","data-v-6e5fbaa7"]]),{__name:"VideoPreview"});

const De={id:"project-infos",class:"wrapper"};
const AgentRelayView=g({
  __name:"AgentRelayView",
  props:{pipeline:{},accent:{},accent2:{},hubLabel:{}},
  setup(e){
    const hostRef=f(null),idx=f(0);
    let relay=null;
    const palette=H(()=>[e.accent||"#46bfa6",e.accent2||"#a689ff","#fc995c","#72e8ed","#f39ac7"]);
    const currentStep=H(()=>e.pipeline?.[idx.value]||e.pipeline?.[0]||null);
    const currentColor=H(()=>palette.value[idx.value%palette.value.length]||"#72e8ed");
    const setupRelay=()=>{
      relay?.destroy(),relay=null,idx.value=0;
      const list=e.pipeline||[];
      if(!hostRef.value||!list.length)return;
      relay=AR(hostRef.value,{
        label:e.hubLabel||"Router",
        spacing:12,
        duration:720,
        showTasks:!0,
        colored:!0,
        initialIndex:0,
        agents:list.map((st,i)=>({
          id:st.num||String(i),
          name:st.title,
          task:`STAGE ${st.num}`,
          color:palette.value[i%palette.value.length]
        })),
        onChange:i=>{idx.value=i}
      });
    };
    const jump=delta=>{
      const len=(e.pipeline||[]).length;
      if(!len)return;
      const next=(idx.value+delta+len)%len;
      relay?relay.select(next):idx.value=next;
    };
    return P(setupRelay),we(()=>e.pipeline,setupRelay),M(()=>{relay?.destroy(),relay=null}),(r,o)=>{
      const st=m(currentStep),len=(e.pipeline||[]).length;
      return u(),b("div",{class:"agent-relay-stage",style:F({"--ar-active-tint":m(currentColor)})},[
        v("div",{ref_key:"hostRef",ref:hostRef,class:"agent-relay-host"},null,512),
        st?(u(),b("div",{key:0,class:"agent-relay-inspector"},[
          v("div",{class:"ar-insp-top"},[
            v("span",{class:"ar-insp-step"},[v("span",{class:"ar-insp-dot"}),Y("STAGE "+B(st.num),1)]),
            v("span",{class:"ar-insp-count"},B(String(idx.value+1).padStart(2,"0"))+" / "+B(String(len).padStart(2,"0")),1),
          ]),
          v("div",{class:"ar-insp-body"},[
            v("h4",{class:"ar-insp-title"},B(st.title),1),
            v("p",{class:"ar-insp-desc"},B(st.desc),1),
          ]),
          v("div",{class:"ar-insp-nav"},[
            v("div",{class:"ar-insp-dots"},[
              (u(!0),b(ie,null,le(e.pipeline,(_,pi)=>(
                u(),b("span",{key:`pip-${pi}`,class:`ar-insp-pip${pi===idx.value?" active":""}`},null,2)
              )),128))
            ]),
            v("div",{class:"ar-insp-arrows"},[
              v("button",{type:"button",class:"ar-insp-btn","aria-label":"Previous stage",onClick:()=>jump(-1)},"←"),
              v("button",{type:"button",class:"ar-insp-btn","aria-label":"Next stage",onClick:()=>jump(1)},"→"),
            ]),
          ]),
        ])):j("",!0),
      ],4);
    };
  }
});
const We=g({
  __name:"ProjectCard",
  props:{project:{}},
  setup(e){
    const t=I();
    const n=r=>{r.stopPropagation(),r.preventDefault(),t.play("close"),ye("/")};
    const detail=H(()=>PD[e.project?.slug?.current]||null);
    const themeStyle=H(()=>{
      const d=detail.value;
      return d?{
        "--proj-accent":d.accent,
        "--proj-accent-2":d.accent2,
        "--proj-dark":d.dark,
      }:{};
    });
    return(r,o)=>{
      const s=Ae,a=Me,d=m(detail);
      return u(),b("div",{...De,style:F(m(themeStyle))},[
        v("button",{class:"close","aria-label":"Close the panel",onClick:n},[k(fe)]),
        v("div",{class:"case-hero"},[
          v("img",{src:d?.hero||r.$urlFor(e.project.thumbnail).width(2048).url(),alt:e.project.title},null,8,["src","alt"]),
          v("div",{class:"case-hero-scrim"}),
          d?(u(),b("div",{key:0,class:"case-hero-pills"},[
            v("div",{class:"case-hero-pills-left"},[
              v("span",{class:"hero-pill accent"},[Y(B(d.index)+" / 10",1)]),
              v("span",{class:"hero-pill"},[v("span",{class:"hero-pill-dot"}),Y(B(d.category),1)]),
              v("span",{class:"hero-pill"},B(e.project.year),1),
            ]),
            v("span",{class:"hero-pill"},B(d.status),1),
          ])):j("",!0),
        ]),
        k(s,{project:e.project,detail:d},null,8,["project","detail"]),
        d?.specs?.length?(u(),b("section",{key:0,class:"case-specs"},[
          (u(!0),b(ie,null,le(d.specs,sp=>(
            u(),b("div",{key:sp.label,class:"spec-cell"},[
              v("span",{class:"spec-label"},B(sp.label),1),
              v("span",{class:"spec-value"},B(sp.value),1),
            ])
          )),128))
        ])):j("",!0),
        d?.pipeline?.length?(u(),b("section",{key:1,id:"case-architecture",class:"case-pipeline-band"},[
          v("div",{class:"pipeline-header"},[
            v("div",null,[
              v("div",{class:"pipeline-kicker"},[v("span",{class:"hero-pill-dot"}),Y("SYSTEM ARCHITECTURE",1)]),
              v("h3",{class:"pipeline-title"},B(d.pipelineTitle),1),
            ]),
            v("span",{class:"pipeline-badge"},B(d.pipelineBadge),1),
          ]),
          k(AgentRelayView,{key:e.project?.slug?.current||d.pipelineTitle,pipeline:d.pipeline,accent:d.accent,accent2:d.accent2,hubLabel:d.category?.toLowerCase().includes("agent")?"Router":"Flow"},null,8,["pipeline","accent","accent2","hubLabel"])
        ])):j("",!0),
        d?(u(),b("section",{key:2,class:"case-narrative"},[
          v("div",{class:"narrative-col"},[
            v("span",{class:"narrative-kicker"},"01 — Context & Goal"),
            v("h3",{class:"narrative-heading"},B(d.goalHeading),1),
            v("p",{class:"narrative-body"},B(d.goalBody),1),
          ]),
          v("div",{class:"narrative-col"},[
            v("span",{class:"narrative-kicker"},"02 — Engineering Highlights"),
            v("div",{class:"highlights-list"},[
              (u(!0),b(ie,null,le(d.highlights,(hl,hi)=>(
                u(),b("div",{key:`hl-${hi}`,class:"highlight-item"},[
                  v("span",{class:"highlight-dot"}),
                  v("span",null,B(hl),1),
                ])
              )),128))
            ])
          ])
        ])):j("",!0),
        d?.plates?.length?(u(),_(a,{key:3,plates:d.plates},null,8,["plates"])):j("",!0),
        d?(u(),b("section",{key:4,class:"case-modules-band"},[
          v("div",{class:"modules-header"},[
            v("h3",{class:"modules-heading"},"Key Repository Modules"),
            v("span",{class:"spec-label"},B(d.modules.length)+" core paths",1),
          ]),
          v("div",{class:"modules-grid"},[
            (u(!0),b(ie,null,le(d.modules,mod=>(
              u(),b("span",{key:mod,class:"module-pill"},B(mod),1)
            )),128))
          ]),
          e.project.behanceUrl?(u(),b("div",{key:0,class:"case-cta-bar"},[
            v("div",null,[
              v("div",{class:"case-cta-title"},"Inspect the full source code"),
              v("div",{class:"case-cta-sub"},"Open "+B(e.project.title)+" on GitHub to explore the files, setup, and docs.",1),
            ]),
            v("a",{href:e.project.behanceUrl,target:"_blank",rel:"noopener noreferrer",class:"case-cta-btn"},"Open GitHub Repository ↗",8,["href"]),
          ])):j("",!0),
        ])):j("",!0),
      ],4);
    };
  }
});
const ze=Object.assign(N(We,[["__scopeId","data-v-3c3615de"]]),{__name:"ProjectCard"});

const Ye={class:"progress-bar-wrapper"},D=700;
const Xe=g({
  __name:"NextProjectProgressBar",
  props:{path:{},title:{},height:{}},
  setup(e){
    const t=e,n=z(),r=I(),rootRef=f(null),o=f(0),pct=f(0),armed=f(!1),opening=f(!1);
    let s=0,d=0,lastWheel=0,lastFrame=performance.now(),rafId=0,navTimer=0,touchY=null,navigated=!1,host=null;
    const isAtBottom=()=>{
      const maxScroll=Math.max(document.documentElement.scrollHeight,document.body.scrollHeight)-window.innerHeight;
      return maxScroll>0&&window.scrollY>=maxScroll-40;
    };
    const setHostProgress=val=>{
      if(!host&&rootRef.value)host=rootRef.value.closest(".next-project");
      host?.style.setProperty("--next-scroll-p",val.toFixed(4));
    };
    const reset=()=>{
      s=0,d=0,navigated=!1,opening.value=!1;
    };
    const triggerNext=()=>{
      if(navigated)return;
      navigated=!0,opening.value=!0,s=1,d=D,pct.value=100;
      r.play("longclick");
      navTimer=setTimeout(()=>{n.push(t.path)},220);
    };
    const addProgress=delta=>{
      if(navigated)return;
      lastWheel=performance.now();
      if(delta>0){
        d=Math.min(D,d+Math.min(delta,160));
        s=d/D;
        if(s>=1)triggerNext();
      }else if(delta<0&&d>0){
        d=Math.max(0,d+delta*1.15);
        s=d/D;
      }
    };
    const tick=now=>{
      const dt=Math.min(.05,Math.max(.001,(now-lastFrame)/1000));
      lastFrame=now;
      if(!navigated&&now-lastWheel>650&&d>0){
        d=Math.max(0,d-D*dt*.9);
        s=d/D;
      }
      o.value=ve(o.value,s,s===0?.12:.18);
      if(Math.abs(o.value-s)<.001)o.value=s;
      pct.value=Math.round(Math.min(1,Math.max(0,o.value))*100);
      setHostProgress(o.value);
      rafId=requestAnimationFrame(tick);
    };
    const onScroll=()=>{
      const at=isAtBottom();
      armed.value=at;
      if(!at&&!navigated&&d>0){
        d=0,s=0;
      }
    };
    const onWheel=ev=>{
      if(navigated)return;
      if(isAtBottom()){
        armed.value=!0;
        if(ev.deltaY>0){
          ev.preventDefault();
          addProgress(ev.deltaY);
        }else if(ev.deltaY<0&&d>0){
          addProgress(ev.deltaY);
        }
      }else if(d>0){
        d=0,s=0,armed.value=!1;
      }
    };
    const onTouchStart=ev=>{
      touchY=ev.touches?.[0]?.clientY??null;
    };
    const onTouchMove=ev=>{
      if(navigated||touchY===null)return;
      const y=ev.touches?.[0]?.clientY;
      if(typeof y!=="number")return;
      const dy=touchY-y;
      touchY=y;
      if(isAtBottom()&&dy>0){
        armed.value=!0;
        addProgress(dy*3.2);
      }
    };
    const onTouchEnd=()=>{touchY=null};
    we(()=>t.path,()=>{reset(),o.value=0,pct.value=0,setHostProgress(0),armed.value=isAtBottom()});
    return P(()=>{
      host=rootRef.value?.closest(".next-project")||null;
      lastFrame=performance.now();
      armed.value=isAtBottom();
      rafId=requestAnimationFrame(tick);
      window.addEventListener("scroll",onScroll,{passive:!0});
      window.addEventListener("wheel",onWheel,{passive:!1});
      window.addEventListener("touchstart",onTouchStart,{passive:!0});
      window.addEventListener("touchmove",onTouchMove,{passive:!0});
      window.addEventListener("touchend",onTouchEnd,{passive:!0});
    }),x(()=>{
      cancelAnimationFrame(rafId);
      clearTimeout(navTimer);
      setHostProgress(0);
      document.body.style.overflow="";
      window.removeEventListener("scroll",onScroll);
      window.removeEventListener("wheel",onWheel);
      window.removeEventListener("touchstart",onTouchStart);
      window.removeEventListener("touchmove",onTouchMove);
      window.removeEventListener("touchend",onTouchEnd);
    }),(p,T)=>(
      u(),b(ie,null,[
        v("div",{ref_key:"rootRef",ref:rootRef,class:"progress-bar-wrapper"},[
          v("div",{class:"progress-bar"},[
            v("div",{class:"progress-fill",style:F({transform:`scaleY(${m(o)})`})},null,4)
          ])
        ],512),
        v("div",{class:`next-scroll-meter${m(armed)||m(pct)>0?" is-armed":""}${m(opening)?" is-opening":""}`},[
          v("div",{class:"next-scroll-track"},[
            v("div",{class:"next-scroll-fill",style:F({transform:`scaleX(${m(o)})`})},null,4)
          ]),
          v("span",{class:"next-scroll-label"},B(m(opening)?`Opening ${t.title}…`:m(pct)>0?`Keep scrolling · ${m(pct)}%`:"Long scroll or click to open next"),1)
        ],2)
      ],64)
    );
  }
});
const Ge=Object.assign(N(Xe,[["__scopeId","data-v-c5a11e6e"]]),{__name:"ProjectNextProjectProgressBar"});

const Ze={class:"next-project"},Je={class:"image-container"},Ke=["src","alt"];
const Qe=g({
  __name:"NextProject",
  props:{project:{}},
  setup(e){
    const t=f(null),n=f(null),r=f(null),o=z(),s=I();
    const d=(i,c,y)=>{if(!i)return;S.set(i,{scale:.8,opacity:0});const p=S.to(i,{scale:1,opacity:1,duration:.7,ease:"elastic.out(1, 0.4)",paused:!0}),T=S.to(i,{scale:.8,opacity:0,duration:.25,ease:"power2.inOut",paused:!0});he.create({trigger:c,start:y,onEnter:()=>p.restart(),onLeaveBack:()=>T.restart()})};
    const h=i=>{s.play("longclick"),o.push(i)};
    return P(()=>{
      const i=document.getElementById("project-infos");if(!i)return;
      const c=S.context(()=>{
        S.fromTo(t.value,{scale:.9,opacity:.5},{scale:1,opacity:1,ease:"none",scrollTrigger:{trigger:i,start:"bottom 75%",end:"bottom top",scrub:!0}});
        d(r.value,i,"bottom 50%");d(n.value,i,"bottom 32%");
      });
      x(()=>c.revert());
    }),(i,c)=>{
      const y=Se;
      return u(),b("div",Ze,[
        k(y,{to:"/",class:"back-link"},{default:A(()=>[...c[1]||(c[1]=[Y("back to home",-1)])]),_:1}),
        v("div",Je,[
          v("img",{ref_key:"imageElement",ref:t,src:i.$urlFor(e.project.thumbnail).width(1024).url(),alt:e.project.title,onClick:c[0]||(c[0]=p=>h(`/projects/${e.project.slug.current}`))},null,8,Ke),
          v("div",{ref_key:"topTag",ref:n,class:"tag green top-right"},"keep scrolling !",512),
          v("div",{ref_key:"bottomTag",ref:r,class:"tag bottom-left"},"next up...",512),
          v("h4",{ref:"projectTitle"},B(e.project.title),513)
        ]),
        k(Ge,{key:e.project.slug.current,height:m(t)?.offsetHeight||0,path:`/projects/${e.project.slug.current}`,title:e.project.title},null,8,["height","path","title"])
      ]);
    };
  }
});
const et=Object.assign(N(Qe,[["__scopeId","data-v-a36db5e5"]]),{__name:"ProjectNextProject"});

const rt=g({
  __name:"[slug]",
  setup(e){
    const t=_e(),n=be(),r=H(()=>n.getProjectBySlug(t.params.slug));
    if(!r.value)throw je({status:404,statusText:"Page Not Found"});
    const o=H(()=>n.getNextProject(t.params.slug)),s=xe(),{isReady:a,hasEntered:l}=U(s);
    return we(a,d=>{d&&l.value===!1&&s.setHasEntered()}),(d,h)=>{
      const i=Ne,c=Ce,y=Te,p=ze;
      return u(),b("main",null,[
        k(y,null,{default:A(()=>[
          m(r)?(u(),_(i,{key:0},{default:A(()=>[Y(B(m(r).title)+" ✲ Ronit Parmar",1)]),_:1})):j("",!0),
          m(r)?(u(),_(c,{key:1,name:"description",content:m(r).shortDescription},null,8,["content"])):j("",!0),
        ]),_:1}),
        m(r)?(u(),_(p,{key:0,project:m(r)},null,8,["project"])):j("",!0),
        m(o)?(u(),_(et,{key:1,project:m(o)},null,8,["project"])):j("",!0),
      ]);
    };
  }
});
export{rt as default};
