import{g as gsap,d as defineComponent,r as ref,o as onMounted,a as onBeforeUnmount,c as createElementBlock,b as openBlock,i as createBaseVNode,_ as _export_sfc,u as useNuxtApp,f as useContentStore,h as useAudio,F as Fragment,j as renderList,n as normalizeClass,k as unref,t as toDisplayString,q as createTextVNode,s as useExperienceStore,v as storeToRefs,w as watch,x as createVNode,I as useHomeViewStore,a2 as useRouter,D as normalizeStyle}from"#entry";
import{mountHoloMosaic}from"./holo-mosaic.js";
import{mountLiquidDrag}from"./liquid-drag.js";
import{mountTextPressure}from"./text-pressure.js";
import{mountAgentRelay}from"./agent-relay.js";
import{mountSwarmCursor}from"./swarm-cursor.js";
import{mountLogoLoop}from"./logo-loop.js";
import{mountFallingText}from"./falling-text.js";

const GITHUB_URL="https://github.com/Ronitparmar13";
const LINKEDIN_URL="https://www.linkedin.com/in/ronit-parmar-b490b1315";
const RESUME_URL="/Resources/Ronit_Parmar_Resume.pdf";

const STACK_LOGOS=[
  {title:"Python",hoverColor:"#3776AB",svg:'<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M11.9 2C6.8 2 7.1 4.2 7.1 4.2v2.3h4.9v.7H5.2S2 6.8 2 11.9s2.8 4.9 2.8 4.9h1.7v-2.4s-.1-2.8 2.7-2.8h4.7s2.6 0 2.6-2.5V4.8S16.9 2 11.9 2Zm-2.6 1.6a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8ZM12.1 22c5.1 0 4.8-2.2 4.8-2.2v-2.3H12v-.7h6.8s3.2.4 3.2-4.7-2.8-4.9-2.8-4.9h-1.7v2.4s.1 2.8-2.7 2.8H10s-2.6 0-2.6 2.5v4.3S7.1 22 12.1 22Zm2.6-1.6a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8Z"/></svg>'},
  {title:"PyTorch",hoverColor:"#EE4C2C",svg:'<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M17.3 7.3 15.8 8.8a5.4 5.4 0 1 1-7.6 0l4.3-4.3V1.5L6.7 7.3a7.5 7.5 0 1 0 10.6 0Zm-2.7-.8a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4Z"/></svg>'},
  {title:"TensorFlow",hoverColor:"#FF6F00",svg:'<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M11.6 2 3 7v3.6l5.6-3.2v12.8l3 1.8V2Zm.8 0v20l3-1.8v-6.1l2.8 1.6v-3.5l-2.8-1.6V7.4L21 10.6V7l-8.6-5Z"/></svg>'},
  {title:"LangChain",hoverColor:"#34D399",svg:'<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l2.92-2.92a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-2.92 2.92a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>'},
  {title:"LangGraph",hoverColor:"#72E8ED",svg:'<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="6" r="2.6"/><circle cx="18" cy="18" r="2.6"/><path d="M8.4 10.9 15.6 7.1M8.4 13.1l7.2 3.8M18 8.6v6.8"/></svg>'},
  {title:"FastAPI",hoverColor:"#05998B",svg:'<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm-.8 14.8v-4.2H8.4l4.4-6.4v4.2h2.8l-4.4 6.4Z"/></svg>'},
  {title:"Flask",hoverColor:"#E5E7EB",svg:'<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6M10 3v6l-5.2 9A2 2 0 0 0 6.5 21h11a2 2 0 0 0 1.7-3L14 9V3"/><path d="M7.5 15.5h9"/></svg>'},
  {title:"React",hoverColor:"#61DAFB",svg:'<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="2.1" fill="currentColor" stroke="none"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/></svg>'},
  {title:"TypeScript",hoverColor:"#3178C6",svg:'<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M3 3h18v18H3V3Zm9.6 8.3H10v1.6h1.6v5.2h1.8v-5.2H15v-1.6h-2.4Zm3.2 4.9c.3.6 1 1.1 2 1.1 1 0 1.7-.5 1.7-1.3 0-.8-.5-1.1-1.5-1.5l-.6-.2c-.8-.3-1.4-.8-1.4-1.7 0-1.1.9-1.9 2.3-1.9.9 0 1.7.4 2.1 1.1l-1.1.7c-.2-.4-.6-.6-1-.6s-.8.3-.8.6c0 .4.2.6.9.9l.6.2c1.2.5 1.8 1 1.8 2 0 1.3-1 2.1-2.6 2.1-1.4 0-2.4-.7-2.8-1.6l1.2-.7Z"/></svg>'},
  {title:"JavaScript",hoverColor:"#F7DF1E",svg:'<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M3 3h18v18H3V3Zm8.5 12.6c0 .9-.4 1.3-1.1 1.3-.5 0-.8-.2-1-.6l-1.3.8c.4.8 1.2 1.3 2.4 1.3 1.6 0 2.7-.9 2.7-2.6V10.6h-1.7v5Zm4.7 2.8c1.7 0 2.8-.9 2.8-2.2 0-1.1-.6-1.7-2-2.2l-.5-.2c-.7-.3-1-.5-1-.9 0-.4.3-.7.8-.7s.8.2 1 .7l1.3-.8c-.5-.8-1.2-1.2-2.3-1.2-1.5 0-2.4.9-2.4 2.1 0 1.1.6 1.6 1.8 2.1l.5.2c.8.3 1.2.6 1.2 1s-.4.8-1.1.8c-.7 0-1.2-.3-1.5-.9l-1.3.8c.5.9 1.4 1.4 2.7 1.4Z"/></svg>'},
  {title:"MongoDB",hoverColor:"#47A248",svg:'<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M12.6 2.3a.8.8 0 0 0-1.2 0S6.5 7.4 6.5 12.9c0 3.7 2.3 6.2 4.8 7.2l.3 2h.8l.3-2c2.5-1 4.8-3.5 4.8-7.2 0-5.5-4.9-10.6-4.9-10.6ZM12 18.6c-.4-.3-.6-.6-.6-1.1V8.6s.5-1 .6-1.2c.1.2.6 1.2.6 1.2v8.9c0 .5-.2.8-.6 1.1Z"/></svg>'},
  {title:"Docker",hoverColor:"#2496ED",svg:'<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M13 6h2.2v2.2H13V6Zm-2.8 0h2.2v2.2h-2.2V6ZM7.4 6h2.2v2.2H7.4V6Zm5.6 2.8h2.2V11H13V8.8Zm-2.8 0h2.2V11h-2.2V8.8Zm-2.8 0h2.2V11H7.4V8.8Zm-2.8 0h2.2V11H4.6V8.8Zm16.9 1.7c-.5-.4-1.4-.5-2.2-.3-.2-.9-.7-1.6-1.4-2.1l-.4-.3-.3.4c-.4.7-.5 1.7-.2 2.5-.3.2-.7.3-1.2.3H2.6c-.3 1.8.1 3.7 1.1 5 1.1 1.4 2.8 2.1 5.1 2.1 4.8 0 8.3-2.2 9.9-6.2.7 0 2.1 0 2.9-1.4l.1-.2-.2-.2Z"/></svg>'},
  {title:"AWS",hoverColor:"#FF9900",svg:'<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 14.8c4.6 3.1 10.4 3.1 15 0"/><path d="M17.8 14.4 20 14.8l-.6 2.2"/><path d="M6.8 11.2 8.8 6l2 5.2M7.5 9.6h2.6M12.2 6l1.1 5.2 1.2-4.2 1.2 4.2L16.8 6"/></svg>'},
  {title:"Firebase",hoverColor:"#FFCA28",svg:'<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M5.4 16.4 8.2 3.2a.5.5 0 0 1 .9-.2l3 5.5-6.7 7.9Zm13.2.2L16.4 7a.5.5 0 0 0-.8-.3l-10.3 10 6.2 3.5a1 1 0 0 0 1 0l6.1-3.6ZM12.8 8.3l-1.5-2.9a.5.5 0 0 0-.9 0L6.7 12.6l6.1-4.3Z"/></svg>'},
  {title:"Tailwind CSS",hoverColor:"#06B6D4",svg:'<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M12 6c-2.7 0-4.3 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.7 1.9 1.3 1 1 2.1 2.2 4.6 2.2 2.7 0 4.3-1.3 5-4-1 1.3-2.2 1.8-3.5 1.5-.8-.2-1.3-.7-1.9-1.3C15.6 7.2 14.5 6 12 6ZM7 12c-2.7 0-4.3 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.7 1.9 1.3 1 1 2.1 2.2 4.6 2.2 2.7 0 4.3-1.3 5-4-1 1.3-2.2 1.8-3.5 1.5-.8-.2-1.3-.7-1.9-1.3C10.6 13.2 9.5 12 7 12Z"/></svg>'},
  {title:"Git",hoverColor:"#F05032",svg:'<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M21.6 11.2 12.8 2.4a1.1 1.1 0 0 0-1.6 0L9.4 4.2l2.3 2.3a1.4 1.4 0 0 1 1.7 1.7l2.2 2.2a1.4 1.4 0 1 1-.8.8L12.7 9v5.5a1.4 1.4 0 1 1-1.1 0V9a1.4 1.4 0 0 1-.8-1.8L8.6 5 2.4 11.2a1.1 1.1 0 0 0 0 1.6l8.8 8.8a1.1 1.1 0 0 0 1.6 0l8.8-8.8a1.1 1.1 0 0 0 0-1.6Z"/></svg>'},
];

const PROCESS_STEPS=[
  {id:"01",name:"Find the real constraint",task:"STEP 01",color:"#72e8ed"},
  {id:"02",name:"Give the model context",task:"STEP 02",color:"#b4a0ff"},
  {id:"03",name:"Build the useful workflow",task:"STEP 03",color:"#46bfa6"},
  {id:"04",name:"Test what breaks",task:"STEP 04",color:"#fc995c"},
];

const PILLARS=[
  {label:"AGENTS",title:"Multi-agent systems",desc:"Clever prompts break the second real work shows up. I wire roles, state, guardrails, QA loops, and human handoffs so agents stay honest.",highlights:["guardrails,","QA","handoffs","agents"],tags:["LangGraph","AgentHQ","Hermes Agent","Guardrails"]},
  {label:"LANGUAGE",title:"NLP, LLMs & retrieval",desc:"An answer is only as sharp as the context behind it. I focus on grounded retrieval, strict JSON contracts, and models you can actually inspect.",highlights:["context","grounded","retrieval,","JSON"],tags:["LangChain","Groq API","FAISS","spaCy"]},
  {label:"VISION",title:"Machine learning & CV",desc:"From radiographs to raw-tensor sequence models, I like digging into what data genuinely reveals — and where a model shouldn’t guess.",highlights:["radiographs","sequence","models,"],tags:["PyTorch","TensorFlow","scikit-learn","Pandas"]},
  {label:"PRODUCT",title:"Full-stack software",desc:"Notebooks don’t solve problems by themselves. I ship the APIs, dashboards, and interfaces that turn an experiment into something people open daily.",highlights:["APIs,","dashboards,","interfaces"],tags:["FastAPI","Flask","React","Streamlit"]},
];

const STACK_GROUPS=[
  {label:"Languages",items:["Python","JavaScript","TypeScript","SQL","C++"]},
  {label:"AI / ML / LLMs",items:["PyTorch","TensorFlow","Keras","scikit-learn","NumPy","Pandas","LangChain","LangGraph","FAISS","spaCy","sentence-transformers","Groq API"]},
  {label:"Web / Data / Cloud",items:["FastAPI","Flask","Streamlit","Gradio","React","Vite","Angular","Tailwind CSS","MongoDB","Firebase","Docker","AWS","Git"]},
];

const AboutCarousel=Object.assign(
  _export_sfc(
    defineComponent({
      __name:"AboutCarousel",
      setup(){
        const nuxt=useNuxtApp();
        const {projects}=useContentStore();
        const audio=useAudio();
        const stage=ref(null);
        const canvas=ref(null);
        const count=ref(null);
        const active=ref(0);
        const ready=ref(false);
        let carousel=null;
        const go=slug=>{audio.play("longclick");nuxt.$router.push(`/projects/${slug}`);};
        const setActive=index=>{
          active.value=index;
          if(count.value)count.value.textContent=`${String(index+1).padStart(2,"0")} / ${String((unref(projects)||[]).length||10).padStart(2,"0")}`;
        };
        const step=delta=>{
          const length=(unref(projects)||[]).length;
          if(!carousel||!length)return;
          setActive((active.value+delta+length)%length);
          carousel.go(delta);
        };
        const start=()=>{
          const list=unref(projects)||[];
          if(!stage.value||!canvas.value||!list.length||carousel)return;
          carousel=mountLiquidDrag(stage.value,canvas.value,list.map(project=>({
            title:project.title,
            slug:project.slug.current,
            image:`/Resources/portfolio-cards/${project.slug.current}.jpg`,
            background:"#0a0a0a",
            color:"#f5f5f5",
            imageScale:1.12,
          })),{
            duration:.82,
            distortion:1,
            dispersion:.72,
            shine:.9,
            maxDpr:1.5,
            onIndexChange:setActive,
            onReady:value=>{ready.value=value;},
            onSelect:index=>{const project=list[index];project&&go(project.slug.current);},
          });
        };
        onMounted(start);
        watch(projects,()=>{if(stage.value&&!carousel)start();});
        onBeforeUnmount(()=>{carousel?.destroy();carousel=null;});
        return()=>{
          const list=unref(projects)||[];
          const project=list[active.value]||list[0];
          return(
            openBlock(),createElementBlock("div",{ref:stage,class:"about-liquid-stage",tabindex:"0",role:"group","aria-label":"Explore projects. Drag, use the arrow keys, or select a project."},[
              createBaseVNode("canvas",{ref:canvas,class:"about-liquid-canvas","aria-hidden":"true",style:normalizeStyle({opacity:ready.value?1:0})},null,4),
              createBaseVNode("div",{class:normalizeClass(["about-liquid-fallback",{ready:ready.value}]),"aria-hidden":"true"},[
                project?createBaseVNode("img",{src:`/Resources/portfolio-cards/${project.slug.current}.jpg`,alt:"",loading:"lazy"},null,8,["src"]):null,
                createBaseVNode("span",null,toDisplayString(project?.title||"Loading selected projects…"),1),
              ],2),
              createBaseVNode("div",{class:"about-liquid-hint", "aria-hidden":"true"},"DRAG TO EXPLORE · CLICK TO OPEN"),
              createBaseVNode("div",{class:"about-liquid-controls"},[
                createBaseVNode("span",{ref:count,class:"about-liquid-count","aria-live":"polite"},`${String(active.value+1).padStart(2,"0")} / ${String(list.length||10).padStart(2,"0")}`,512),
                createBaseVNode("div",{class:"about-liquid-arrows"},[
                  createBaseVNode("button",{type:"button","aria-label":"Previous project",onClick:()=>step(-1)},"←"),
                  createBaseVNode("button",{type:"button","aria-label":"Next project",onClick:()=>step(1)},"→"),
                ]),
              ]),
            ],512)
          );
        };
      }
    }),
    [["__scopeId","data-v-a2f5aa0a"]]
  ),
  {__name:"AboutCarousel"}
);

const AboutPage=defineComponent({
  __name:"about",
  setup(){
    const exp=useExperienceStore();
    const {isReady,hasEntered}=storeToRefs(exp);
    const homeView=useHomeViewStore();
    const router=useRouter();
    const audio=useAudio();
    const nuxt=useNuxtApp();
    const {projects}=useContentStore();
    const mosaicWrap=ref(null);
    const mosaicCanvas=ref(null);
    const nameStage=ref(null);
    const processHost=ref(null);
    const processIdx=ref(0);
    const connectCard=ref(null);
    const connectSwarmCanvas=ref(null);
    const logoLoopHost=ref(null);
    const pillarCardRefs=[];
    const pillarFallRefs=[];
    let destroyMosaic=null;
    let destroyPressure=null;
    let destroyProcess=null;
    let destroySwarm=null;
    let destroyLogoLoop=null;
    let destroyFallers=[];

    watch(isReady,v=>{v&&hasEntered.value===!1&&exp.setHasEntered();});

    onMounted(()=>{
      document.title="About ✲ Ronit Parmar";
      nuxt.$lenis.value?.resize();
      if(mosaicWrap.value&&mosaicCanvas.value){
        destroyMosaic=mountHoloMosaic(mosaicWrap.value,mosaicCanvas.value,{
          color:"#120f17",
          metalColor:"#e8ebf1",
          spectrum:"full",
          tileSize:1,
          gap:0.08,
          roundness:0.15,
          bevel:0.35,
          rotation:0,
          scatter:0.3,
          tilt:0.35,
          swirl:1,
          ripple:0.6,
          bands:1.3,
          softness:0.5,
          intensity:1.25,
          saturation:0.1,
          glitter:0.85,
          sheen:0.8,
          grain:0.08,
          speed:0.5,
          intro:true,
          mouseInteraction:true,
          mouseStrength:1,
          mouseRadius:0.25,
          flipOnClick:true,
        });
      }
      if(nameStage.value){
        destroyPressure=mountTextPressure(nameStage.value,{
          text:"RONIT\nPARMAR",
          fontFamily:"'Roboto Flex', sans-serif",
          width:true,
          weight:true,
          italic:true,
          alpha:false,
          flex:true,
          stroke:false,
          radius:0.52,
          smoothing:0.38,
          idle:"wave",
          idleSpeed:0.65,
          clickRipple:true,
          textColor:"#e4e7ec",
          pressureColor:"#ffffff",
          minFontSize:42,
        });
      }
      if(processHost.value){
        destroyProcess=mountAgentRelay(processHost.value,{
          label:"Flow",
          spacing:10,
          duration:720,
          showTasks:true,
          colored:true,
          initialIndex:0,
          agents:PROCESS_STEPS,
          onChange:i=>{processIdx.value=i;},
        });
      }
      if(connectCard.value&&connectSwarmCanvas.value){
        destroySwarm=mountSwarmCursor(connectCard.value,connectSwarmCanvas.value,{
          count:760,
          size:2.5,
          shape:"dot",
          color:"#181a1d",
          accentColor:"#000000",
          spread:92,
          speed:1,
          swirl:0.62,
          tail:0.52,
          trail:0.68,
          wander:0.52,
          depth:0.68,
          targets:"a, button, [data-swarm-target]",
          idle:"roam",
          clickEffect:"burst",
          hideCursor:false,
          intro:true,
          enabled:true,
          lightMode:true,
        });
      }
      if(logoLoopHost.value){
        destroyLogoLoop=mountLogoLoop(logoLoopHost.value,{
          logos:STACK_LOGOS,
          speed:58,
          direction:"left",
          width:"100%",
          logoHeight:28,
          gap:52,
          pauseOnHover:true,
          fadeOut:true,
          fadeOutWidth:0.14,
          scaleOnHover:true,
          layout:"line",
          magnify:0.28,
          muted:0.78,
          labels:"inline",
          draggable:true,
          scrollBoost:0.12,
          intro:true,
          ariaLabel:"Core engineering tools and technologies",
        });
      }
      destroyFallers=PILLARS.map((p,i)=>{
        const cardEl=pillarCardRefs[i];
        const fallEl=pillarFallRefs[i];
        if(!fallEl)return()=>{};
        return mountFallingText(fallEl,{
          triggerTarget:cardEl||null,
          text:p.desc,
          highlightWords:p.highlights,
          trigger:"hover",
          variant:"text",
          split:"words",
          gravity:1.05,
          bounciness:0.32,
          scatter:0.55,
          stagger:0.026,
          order:"random",
          draggable:true,
          mouseConstraintStiffness:0.22,
          cursorPush:0.65,
          restoreDelay:1.6,
          accentColor:"#f5f6f7",
          theme:"dark",
          backgroundColor:"transparent",
        });
      });
      gsap.from(".about-reveal",{y:24,opacity:0,duration:.65,ease:"power3.out",stagger:.08,clearProps:"transform,opacity"});
    });

    onBeforeUnmount(()=>{
      destroyFallers.forEach(fn=>fn?.());
      destroyFallers=[];
      destroyLogoLoop?.();
      destroyLogoLoop=null;
      destroySwarm?.();
      destroySwarm=null;
      destroyProcess?.destroy?.();
      destroyProcess=null;
      destroyPressure?.();
      destroyPressure=null;
      destroyMosaic?.();
      destroyMosaic=null;
    });

    const stepProcess=delta=>{
      if(!destroyProcess)return;
      const next=(processIdx.value+delta+PROCESS_STEPS.length)%PROCESS_STEPS.length;
      destroyProcess.select(next);
    };

    const goHome=mode=>{
      homeView.setMode(mode);
      audio.play(mode==="spiral"?"spiral":"list");
      router.push("/");
    };

    const scrollToWork=()=>{
      const el=document.getElementById("about-work");
      el&&el.scrollIntoView({behavior:"smooth",block:"start"});
    };

    const scrollToIntro=()=>{
      const el=document.getElementById("about-intro");
      el&&el.scrollIntoView({behavior:"smooth",block:"start"});
    };

    return()=>(
      openBlock(),createElementBlock("main",{class:"about-page"},[
        createBaseVNode("div",{ref:mosaicWrap,class:"holo-mosaic-container","aria-hidden":"true"},[
          createBaseVNode("canvas",{ref:mosaicCanvas,class:"holo-mosaic-canvas","aria-hidden":"true"}),
        ],512),

        createBaseVNode("div",{class:"about-shell"},[
          createBaseVNode("section",{class:"about-name-hero about-reveal","aria-label":"Ronit Parmar"},[
            createBaseVNode("div",{class:"about-name-top"},[
              createBaseVNode("span",{class:"about-kicker"},"PORTFOLIO / 2026"),
              createBaseVNode("span",{class:"about-kicker about-name-mid"},"AI / ML · AGENTS · FULL STACK"),
              createBaseVNode("span",{class:"about-kicker"},"AHMEDABAD, INDIA"),
            ]),
            createBaseVNode("div",{ref:nameStage,class:"about-name-stage"},null,512),
            createBaseVNode("div",{class:"about-name-bottom"},[
              createBaseVNode("span",{class:"about-kicker"},"MOVE ACROSS THE NAME · CLICK TO RIPPLE"),
              createBaseVNode("button",{type:"button",class:"about-name-scroll",onClick:scrollToIntro},"about ↓"),
            ]),
          ]),

          createBaseVNode("section",{id:"about-intro",class:"about-hero about-reveal"},[
            createBaseVNode("div",{class:"about-hero-top"},[
              createBaseVNode("span",{class:"about-kicker"},"ABOUT / RONIT PARMAR"),
              createBaseVNode("span",{class:"about-status"},[
                createBaseVNode("span",{class:"about-status-dot"}),
                createTextVNode("OPEN TO AI/ML & SOFTWARE INTERNSHIPS"),
              ]),
            ]),
            createBaseVNode("div",{class:"about-hero-grid"},[
              createBaseVNode("div",{class:"about-hero-copy"},[
                createBaseVNode("h1",{class:"about-hero-title"},[
                  createTextVNode("I take AI"),
                  createBaseVNode("span",{class:"about-hero-title-second"},"past the demo."),
                ]),
                createBaseVNode("p",{class:"about-hero-bio"},
                  "Hey — I’m Ronit, a CS student in Ahmedabad obsessed with turning messy ML experiments into software with a pulse. From multi-agent studios and grounded LLM tools to vision models, I build things meant to leave the notebook."
                ),
                createBaseVNode("div",{class:"about-actions"},[
                  createBaseVNode("a",{class:"about-btn primary",href:GITHUB_URL,target:"_blank",rel:"noopener noreferrer"},"GitHub ↗"),
                  createBaseVNode("a",{class:"about-btn",href:LINKEDIN_URL,target:"_blank",rel:"noopener noreferrer"},"LinkedIn ↗"),
                  createBaseVNode("a",{class:"about-btn",href:RESUME_URL,target:"_blank",rel:"noopener noreferrer"},"Resume ↗"),
                  createBaseVNode("button",{type:"button",class:"about-btn about-btn-quiet",onClick:scrollToWork},"Explore the work ↓"),
                ]),
              ]),
              createBaseVNode("aside",{
                class:"about-process",
                style:normalizeStyle({"--process-accent":PROCESS_STEPS[processIdx.value]?.color||"#72e8ed"}),
                "aria-label":"From idea to working software",
              },[
                createBaseVNode("div",{class:"about-process-head"},[
                  createBaseVNode("span",{class:"about-process-label"},[
                    createBaseVNode("span",{class:"about-process-dot","aria-hidden":"true"}),
                    createTextVNode("FROM IDEA TO WORKING SOFTWARE"),
                  ]),
                  createBaseVNode("span",{class:"about-process-count","aria-live":"polite"},
                    `${String(processIdx.value+1).padStart(2,"0")} / ${String(PROCESS_STEPS.length).padStart(2,"0")}`,1
                  ),
                ]),
                createBaseVNode("div",{ref:processHost,class:"about-process-relay"},null,512),
                createBaseVNode("div",{class:"about-process-foot"},[
                  createBaseVNode("div",{class:"ar-insp-dots","aria-hidden":"true"},[
                    (openBlock(),createElementBlock(Fragment,null,renderList(PROCESS_STEPS,(step,i)=>(
                      createBaseVNode("span",{key:step.id,class:normalizeClass(["ar-insp-pip",{active:i===processIdx.value}])},null,2)
                    )),64)),
                  ]),
                  createBaseVNode("div",{class:"ar-insp-arrows"},[
                    createBaseVNode("button",{type:"button",class:"ar-insp-btn","aria-label":"Previous step",onClick:()=>stepProcess(-1)},"←"),
                    createBaseVNode("button",{type:"button",class:"ar-insp-btn","aria-label":"Next step",onClick:()=>stepProcess(1)},"→"),
                  ]),
                ]),
              ],4),
            ]),
            createBaseVNode("div",{class:"about-hero-foot"},[
              createBaseVNode("span",null,"COMPUTER SCIENCE"),
              createBaseVNode("span",null,"AI / ML · AGENTS · FULL STACK"),
              createBaseVNode("span",null,"AHMEDABAD, INDIA"),
            ]),
          ]),

          createBaseVNode("section",{class:"about-stats about-reveal","aria-label":"At a glance"},[
            createBaseVNode("div",{class:"about-stat-card"},[
              createBaseVNode("span",{class:"about-stat-value"},toDisplayString(unref(projects).length||10),1),
              createBaseVNode("span",{class:"about-stat-label"},"SHIPPED CASE STUDIES"),
              createBaseVNode("span",{class:"about-stat-note"},"Ten builds, edge cases included."),
            ]),
            createBaseVNode("div",{class:"about-stat-card"},[
              createBaseVNode("span",{class:"about-stat-value"},"21"),
              createBaseVNode("span",{class:"about-stat-label"},"PUBLIC REPOSITORIES"),
              createBaseVNode("span",{class:"about-stat-note"},"Every experiment left in the open."),
            ]),
            createBaseVNode("div",{class:"about-stat-card"},[
              createBaseVNode("span",{class:"about-stat-value"},"04"),
              createBaseVNode("span",{class:"about-stat-label"},"CORE LANES"),
              createBaseVNode("span",{class:"about-stat-note"},"Agents, NLP, vision & product."),
            ]),
          ]),

          createBaseVNode("section",{class:"about-section about-build about-reveal"},[
            createBaseVNode("div",{class:"about-section-head"},[
              createBaseVNode("div",{class:"about-section-title"},[
                createBaseVNode("span",{class:"about-kicker"},"WHAT I WORK ON"),
                createBaseVNode("h2",{class:"about-h2"},"The interesting work starts after the model works."),
              ]),
              createBaseVNode("p",{class:"about-sub"},"Then comes context, orchestration, evaluation, and the interface that makes the result useful."),
            ]),
            createBaseVNode("div",{class:"pillars-grid"},[
              (openBlock(),createElementBlock(Fragment,null,renderList(PILLARS,(p,i)=>(
                createBaseVNode("article",{key:p.label,ref:el=>{pillarCardRefs[i]=el;},class:"pillar-card"},[
                  createBaseVNode("div",{class:"pillar-top"},[
                    createBaseVNode("span",{class:"pillar-domain"},toDisplayString(p.label),1),
                    createBaseVNode("span",{class:"pillar-signal","aria-hidden":"true"}),
                  ]),
                  createBaseVNode("h3",{class:"pillar-title"},toDisplayString(p.title),1),
                  createBaseVNode("div",{ref:el=>{pillarFallRefs[i]=el;},class:"pillar-fall-box"},null,512),
                  createBaseVNode("div",{class:"pillar-tags"},[
                    (openBlock(),createElementBlock(Fragment,null,renderList(p.tags,tg=>(
                      createBaseVNode("span",{key:tg,class:"pillar-tag"},toDisplayString(tg),1)
                    )),64))
                  ]),
                ])
              )),64))
            ]),
          ]),

          createBaseVNode("section",{class:"stack-sheet about-section about-reveal"},[
            createBaseVNode("div",{class:"about-section-head stack-heading"},[
              createBaseVNode("div",{class:"about-section-title"},[
                createBaseVNode("span",{class:"about-kicker"},"TOOLS I REACH FOR"),
                createBaseVNode("h2",{class:"about-h2"},"The stack changes with the question."),
              ]),
              createBaseVNode("p",{class:"about-sub"},"I move from Python and model tooling to APIs and interfaces, keeping each boundary clear."),
            ]),
            createBaseVNode("div",{class:"stack-rows"},[
              (openBlock(),createElementBlock(Fragment,null,renderList(STACK_GROUPS,grp=>(
                createBaseVNode("div",{key:grp.label,class:"stack-row"},[
                  createBaseVNode("div",{class:"stack-group-label"},toDisplayString(grp.label),1),
                  createBaseVNode("div",{class:"stack-pills"},[
                    (openBlock(),createElementBlock(Fragment,null,renderList(grp.items,item=>(
                      createBaseVNode("span",{key:item,class:"stack-pill-dark"},toDisplayString(item),1)
                    )),64))
                  ]),
                ])
              )),64))
            ]),
          ]),

          createBaseVNode("section",{class:"about-logo-loop about-reveal","aria-label":"Core engineering stack loop"},[
            createBaseVNode("div",{ref:logoLoopHost,class:"about-logo-loop-host"},null,512),
          ]),

          createBaseVNode("section",{id:"about-work",class:"about-section work-section about-reveal"},[
            createBaseVNode("div",{class:"about-section-head work-section-head"},[
              createBaseVNode("div",{class:"about-section-title"},[
                createBaseVNode("span",{class:"about-kicker"},"10 BUILDS / SELECTED WORK"),
                createBaseVNode("h2",{class:"about-h2"},"Inside ten projects, from first question to final interface."),
                createBaseVNode("p",{class:"about-sub work-note"},"Explore the tools, decisions, and results behind each build."),
              ]),
              createBaseVNode("div",{class:"work-section-aside"},[
                createBaseVNode("span",{class:"about-kicker"},"MORE ON GITHUB"),
                createBaseVNode("p",{class:"about-sub work-aside-copy"},"Explore more builds, experiments, and source code on GitHub."),
                createBaseVNode("div",{class:"work-section-actions"},[
                  createBaseVNode("a",{class:"about-btn primary",href:GITHUB_URL,target:"_blank",rel:"noopener noreferrer"},"GitHub ↗"),
                  createBaseVNode("button",{type:"button",class:"about-btn",onClick:()=>goHome("list")},"View list view →"),
                ]),
              ]),
            ]),
            createVNode(AboutCarousel),
          ]),

          createBaseVNode("section",{ref:connectCard,class:"about-connect swarm-cursor about-reveal"},[
            createBaseVNode("canvas",{ref:connectSwarmCanvas,class:"swarm-cursor-canvas","aria-hidden":"true"},null,512),
            createBaseVNode("div",{class:"about-connect-copy"},[
              createBaseVNode("span",{class:"about-kicker"},"NEXT UP"),
              createBaseVNode("h2",{class:"connect-title"},"Got something weird or worth building?"),
              createBaseVNode("p",{class:"connect-sub"},"Always down for AI/ML and software internships, late-night prototypes, or real problems where careful engineering beats hype."),
              createBaseVNode("div",{class:"connect-links"},[
                createBaseVNode("a",{class:"connect-big-link",href:GITHUB_URL,target:"_blank",rel:"noopener noreferrer"},"github"),
                createBaseVNode("a",{class:"connect-big-link",href:LINKEDIN_URL,target:"_blank",rel:"noopener noreferrer"},"linkedin"),
                createBaseVNode("a",{class:"connect-big-link",href:"mailto:ronitparmar01@gmail.com","aria-label":"Email Ronit"},"email"),
                createBaseVNode("a",{class:"connect-big-link",href:RESUME_URL,target:"_blank",rel:"noopener noreferrer","aria-label":"Open Ronit Parmar resume PDF"},"resume"),
              ]),
            ]),
            createBaseVNode("div",{class:"about-connect-aside"},[
              createBaseVNode("span",{class:"connect-aside-label"},"LOOKING FOR"),
              createBaseVNode("strong",null,"AI / ML"),
              createBaseVNode("strong",null,"Software engineering"),
              createBaseVNode("span",{class:"connect-aside-location"},"Ahmedabad · India"),
            ]),
          ]),

          createBaseVNode("footer",{class:"about-footer-bar"},[
            createBaseVNode("span",null,"© 2026 Ronit Parmar"),
            createBaseVNode("div",{class:"about-footer-nav"},[
              createBaseVNode("button",{type:"button",onClick:()=>goHome("spiral")},"spiral"),
              createBaseVNode("button",{type:"button",onClick:()=>goHome("list")},"list"),
              createBaseVNode("a",{href:GITHUB_URL,target:"_blank",rel:"noopener noreferrer"},"github"),
              createBaseVNode("a",{href:LINKEDIN_URL,target:"_blank",rel:"noopener noreferrer"},"linkedin"),
            ]),
          ]),
        ]),
      ])
    );
  }
});

const ce=_export_sfc(AboutPage,[["__scopeId","data-v-e0372376"]]);
export{ce as default};
