import * as e from "react";
import * as t from "react/jsx-runtime";
import { motion as a, AnimatePresence as n } from "framer-motion";
import { CloudRain as r, CloudDrizzle as s, Sun as o, Wind as i, Sparkles as l } from "lucide-react";function d(){
  const d=e.useRef(null),c=e.useRef([]),m=e.useRef([]),x=e.useRef([]),h=e.useRef(void 0),p=e.useRef({
    x:-1e3,y:-1e3,vx:0,vy:0,lastX:-1e3,lastY:-1e3
  }),[u,b]=e.useState(!0),[f,g]=e.useState("normal"),[y,v]=e.useState(!1),[w,j]=e.useState(!0),M=e.useCallback(e=>{
    const t=p.current,a=e.clientX-t.lastX,n=e.clientY-t.lastY;
    t.vx=.15*a,t.vy=.15*n,t.lastX=e.clientX,t.lastY=e.clientY,t.x=e.clientX,t.y=e.clientY
  },[]);
  return e.useEffect(()=>(window.addEventListener("mousemove",M,{
    passive:!0
  }),()=>window.removeEventListener("mousemove",M)),[M]),e.useEffect(()=>{
    if(!u)return;
    const e=d.current;
    if(!e)return;
    const t=e.getContext("2d",{
      alpha:!0
    });
    if(!t)return;
    let a=e.width=window.innerWidth,n=e.height=window.innerHeight;
    const r=()=>{
      e&&(a=e.width=window.innerWidth,n=e.height=window.innerHeight,o())
    };
    window.addEventListener("resize",r);
    const s="heavy"===f?1.5:"light"===f?.6:1,o=()=>{
      const e=[],t=Math.floor(a*n/9e3*s);
      for(let r=0;
      r<t;
      r++){
        const t=Math.random(),r=t<.5?0:t<.85?1:2;
        let s=0,o=0,i=0,l=0;
        0===r?(s=10*Math.random()+10,o=5*Math.random()+10,i=.2*Math.random()+.12,l=.3*Math.random()+.5):1===r?(s=18*Math.random()+18,o=7*Math.random()+15,i=.3*Math.random()+.3,l=.5*Math.random()+.7):(s=22*Math.random()+28,o=8*Math.random()+20,i=.25*Math.random()+.45,l=.6*Math.random()+.9),e.push({
          x:Math.random()*(a+200)-100,y:Math.random()*(n+200)-200,length:s,speed:o,opacity:i,width:l,layer:r,windOffset:.25*(Math.random()-.5)
        })
      }c.current=e
    };
    o();
    const i=(e,t,a)=>{
      if(0===a)return;
      const n=2===a?Math.floor(3*Math.random())+2:1;
      for(let r=0;
      r<n;
      r++){
        const n=Math.random()*Math.PI+Math.PI,r=2.2*Math.random()+1;
        m.current.push({
          x:e+4*(Math.random()-.5),y:t-2,vx:Math.cos(n)*r+.4,vy:Math.sin(n)*r,size:1.2*Math.random()+.5,opacity:.65,color:2===a?"rgba(215, 235, 255,":"rgba(180, 210, 245,"
        })
      }Math.random()>(2===a?.35:.75)&&x.current.length<25&&x.current.push({
        x:e,y:t-4*Math.random(),radiusX:1,radiusY:.38,maxRadius:8*Math.random()+5,opacity:.45,lineWidth:.5*Math.random()+.5
      })
    };
    let l=performance.now();
    const b=e=>{
      const r=Math.min((e-l)/16.67,2);
      l=e,t.clearRect(0,0,a,n);
      const s=.001*e,o=.7+(.35*Math.sin(1.2*s)+.25*Math.sin(.5*s)),d=p.current;
      d.vx*=.92,d.vy*=.92;
      const u=c.current;
      for(let l=0;
      l<u.length;
      l++){
        const e=u[l];
        let s=o+e.windOffset;
        if(d.x>0&&d.y>0){
          const t=Math.hypot(e.x-d.x,e.y-d.y);
          if(t<100){
            const a=(1-t/100)*(e.layer+1)*.35;
            s+=d.vx*a
          }
        }const c=e.x+s*(.15*e.length),m=e.y+e.length,x=t.createLinearGradient(e.x,e.y,c,m);
        x.addColorStop(0,"rgba(195, 220, 255, 0)"),x.addColorStop(.3,`rgba(205, 225, 255, ${
          .5*e.opacity
        })`),x.addColorStop(.8,`rgba(225, 240, 255, ${
          e.opacity
        })`),x.addColorStop(1,`rgba(255, 255, 255, ${
          Math.min(1,1.15*e.opacity)
        })`),t.beginPath(),t.strokeStyle=x,t.lineWidth=e.width,t.lineCap="round",t.moveTo(e.x,e.y),t.lineTo(c,m),t.stroke(),e.y+=e.speed*r,e.x+=s*r,e.y+e.length>=n-8&&(i(c,n-4,e.layer),e.y=-e.length-30*Math.random(),e.x=Math.random()*(a+200)-100),e.x>a+100?e.x=-50:e.x<-100&&(e.x=a+50)
      }const f=m.current;
      for(let a=f.length-1;
      a>=0;
      a--){
        const e=f[a];
        e.vy+=.25*r,e.x+=e.vx*r,e.y+=e.vy*r,e.opacity-=.035*r,e.opacity<=0||e.y>n?f.splice(a,1):(t.beginPath(),t.fillStyle=`${
          e.color
        } ${
          e.opacity
        })`,t.arc(e.x,e.y,e.size,0,2*Math.PI),t.fill())
      }const g=x.current;
      for(let a=g.length-1;
      a>=0;
      a--){
        const e=g[a];
        e.radiusX+=.7*r,e.radiusY=.38*e.radiusX,e.opacity-=.025*r,e.opacity<=0||e.radiusX>e.maxRadius?g.splice(a,1):(t.beginPath(),t.strokeStyle=`rgba(195, 225, 255, ${
          e.opacity
        })`,t.lineWidth=e.lineWidth,t.ellipse(e.x,e.y,e.radiusX,e.radiusY,0,0,2*Math.PI),t.stroke())
      }h.current=requestAnimationFrame(b)
    };
    return h.current=requestAnimationFrame(b),()=>{
      window.removeEventListener("resize",r),h.current&&cancelAnimationFrame(h.current)
    }
  },[u,f]),t.jsxs("div",{
    className:"fixed inset-0 pointer-events-none z-[80] overflow-hidden",children:[w&&t.jsxs("div",{
      className:"absolute inset-0 pointer-events-none overflow-hidden select-none hidden md:block",children:[t.jsx(a.div,{
        className:"absolute top-4 sm:top-7 select-none pointer-events-none",initial:{
          x:"-20vw"
        },animate:{
          x:"110vw"
        },transition:{
          duration:65,repeat:1/0,ease:"linear"
        },children:t.jsxs("div",{
          className:"flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/75 backdrop-blur-md border border-amber-300/40 text-amber-700/80 font-mono text-[11px] font-semibold shadow-sm hover:shadow-md transition-shadow",children:[t.jsx("span",{
            className:"w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"
          }),t.jsx("span",{
            children:"<developer />"
          })]
        })
      }),t.jsx(a.div,{
        className:"absolute top-10 sm:top-14 select-none pointer-events-none hidden sm:block",initial:{
          x:"110vw"
        },animate:{
          x:"-25vw"
        },transition:{
          duration:75,repeat:1/0,ease:"linear",delay:5
        },children:t.jsxs("div",{
          className:"flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/75 backdrop-blur-md border border-yellow-300/40 text-yellow-700/80 font-mono text-[11px] font-semibold shadow-sm",children:[t.jsx("span",{
            className:"w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"
          }),t.jsx("span",{
            children:"{ AI / ML }"
          })]
        })
      }),t.jsx(a.div,{
        className:"absolute top-2 sm:top-4 select-none pointer-events-none",initial:{
          x:"25vw"
        },animate:{
          x:"115vw"
        },transition:{
          duration:80,repeat:1/0,ease:"linear"
        },children:t.jsx("div",{
          className:"flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/70 backdrop-blur-md border border-orange-300/30 text-orange-700/75 font-mono text-[10px] font-medium shadow-xs",children:t.jsx("span",{
            children:"() => deploy()"
          })
        })
      }),t.jsx(a.div,{
        className:"absolute top-16 sm:top-24 select-none pointer-events-none hidden sm:block",initial:{
          x:"80vw"
        },animate:{
          x:"-20vw"
        },transition:{
          duration:90,repeat:1/0,ease:"linear"
        },children:t.jsxs("div",{
          className:"flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/70 backdrop-blur-md border border-cyan-300/35 text-cyan-800/75 font-mono text-[10px] font-medium shadow-xs",children:[t.jsx("span",{
            className:"text-cyan-500",children:"⚛"
          }),t.jsx("span",{
            children:"React 19"
          })]
        })
      }),t.jsx(a.div,{
        className:"absolute top-6 sm:top-10 select-none pointer-events-none",initial:{
          x:"50vw"
        },animate:{
          x:"110vw"
        },transition:{
          duration:85,repeat:1/0,ease:"linear"
        },children:t.jsx("div",{
          className:"px-2 py-0.5 rounded-md bg-amber-50/60 backdrop-blur-xs border border-amber-200/30 text-amber-600/60 font-mono text-[9px] tracking-wider",children:"// 01001001"
        })
      }),t.jsx(a.div,{
        className:"absolute top-8 sm:top-12 select-none pointer-events-none",initial:{
          x:"95vw"
        },animate:{
          x:"-25vw"
        },transition:{
          duration:88,repeat:1/0,ease:"linear"
        },children:t.jsxs("div",{
          className:"flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/70 backdrop-blur-md border border-amber-300/30 text-amber-700/70 font-mono text-[10px]",children:[t.jsx("span",{
            className:"text-amber-500 font-bold",children:"λ"
          }),t.jsx("span",{
            children:"full-stack"
          })]
        })
      }),t.jsx("div",{
        className:"absolute top-1/6 left-1/5 w-2 h-2 rounded-full bg-amber-400/40 blur-[1px] animate-pulse"
      }),t.jsx("div",{
        className:"absolute top-1/4 right-1/4 w-1.5 h-1.5 rounded-full bg-yellow-400/50 blur-[1px] animate-ping"
      }),t.jsx("div",{
        className:"absolute top-1/8 right-1/3 w-1 h-1 rounded-full bg-orange-400/45 blur-[0.5px] animate-pulse"
      })]
    }),u&&t.jsx("canvas",{
      ref:d,className:"w-full h-full pointer-events-none",style:{
        mixBlendMode:"normal"
      }
    }),t.jsx("div",{
      className:"absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-blue-900/4 via-sky-800/2 to-transparent pointer-events-none"
    }),t.jsx("div",{
      className:"fixed bottom-20 left-4 sm:top-20 sm:right-4 sm:bottom-auto sm:left-auto pointer-events-auto z-40",children:t.jsxs("div",{
        className:"relative",children:[t.jsx(a.button,{
          onClick:()=>v(!y),whileHover:{
            scale:1.05
          },whileTap:{
            scale:.95
          },className:"p-2 rounded-full backdrop-blur-md shadow-lg border transition-all duration-300 flex items-center justify-center "+(u?"bg-white/90 text-amber-600 border-amber-200/80 shadow-amber-500/10 hover:bg-white":"bg-gray-900/80 text-gray-400 border-gray-700 hover:text-white"),title:u?"Rain Active - Click for settings":"Rain Off - Click to enable","aria-label":"Toggle weather & rain settings",children:u?t.jsx(r,{
            className:"w-4 h-4 animate-pulse text-amber-500"
          }):t.jsx(s,{
            className:"w-4 h-4"
          })
        }),t.jsx(n,{
          children:y&&t.jsxs(a.div,{
            initial:{
              opacity:0,y:10,scale:.95
            },animate:{
              opacity:1,y:0,scale:1
            },exit:{
              opacity:0,y:10,scale:.95
            },transition:{
              duration:.2
            },className:"absolute left-0 sm:left-auto sm:right-0 bottom-full mb-3 sm:bottom-auto sm:top-full sm:mt-3 w-56 p-3 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-amber-100/80 text-gray-800 space-y-3",children:[t.jsxs("div",{
              className:"flex items-center justify-between border-b border-gray-100 pb-2",children:[t.jsxs("span",{
                className:"text-xs font-bold text-gray-700 flex items-center gap-1.5",children:[t.jsx(o,{
                  className:"w-3.5 h-3.5 text-amber-500"
                }),"Atmospheric FX"]
              }),t.jsx("button",{
                onClick:()=>b(!u),className:"text-[11px] px-2 py-0.5 rounded-full font-medium transition-colors "+(u?"bg-amber-100 text-amber-700 hover:bg-amber-200":"bg-gray-100 text-gray-600 hover:bg-gray-200"),children:u?"Disable":"Enable"
              })]
            }),t.jsxs("div",{
              className:"space-y-1.5",children:[t.jsxs("div",{
                className:"text-[11px] font-medium text-gray-500 flex items-center gap-1",children:[t.jsx(i,{
                  className:"w-3 h-3 text-sky-500"
                }),"Rain Density"]
              }),t.jsx("div",{
                className:"grid grid-cols-3 gap-1 bg-gray-100/80 p-1 rounded-xl",children:["light","normal","heavy"].map(e=>t.jsx("button",{
                  onClick:()=>{
                    g(e),u||b(!0)
                  },className:"text-[10px] py-1 rounded-lg font-semibold capitalize transition-all "+(f===e&&u?"bg-white text-amber-600 shadow-sm":"text-gray-500 hover:text-gray-800"),children:e
                },e))
              })]
            }),t.jsxs("div",{
              className:"flex items-center justify-between pt-1 border-t border-gray-100",children:[t.jsxs("span",{
                className:"text-[11px] text-gray-600 flex items-center gap-1",children:[t.jsx(l,{
                  className:"w-3 h-3 text-amber-500"
                }),"Tech Atmosphere"]
              }),t.jsx("button",{
                onClick:()=>j(!w),className:"text-[10px] px-2 py-0.5 rounded-full font-semibold transition-colors "+(w?"bg-amber-100 text-amber-700":"bg-gray-100 text-gray-500"),children:w?"Visible":"Hidden"
              })]
            })]
          })
        })]
      })
    })]
  })
}export{
  d as default
};
