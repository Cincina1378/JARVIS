import React, { useEffect, useRef } from "react";

const TAU=Math.PI*2;
export default function NeuralCore({state="idle"}){
  const canvasRef=useRef(null);
  const stateRef=useRef(state);
  stateRef.current=state;
  useEffect(()=>{
    const canvas=canvasRef.current;
    if(!canvas)return;
    const ctx=canvas.getContext("2d",{alpha:true});
    if(!ctx)return;
    let raf=0,dead=false,w=0,h=0,dpr=1,t=0;
    const particles=Array.from({length:260},(_,i)=>{
      const y=1-(i/259)*2;
      const radius=Math.sqrt(Math.max(0,1-y*y));
      const angle=i*2.3999632297;
      return {x:Math.cos(angle)*radius,y,z:Math.sin(angle)*radius,size:0.5+(i%5)*0.22,phase:i*0.17};
    });
    const resize=()=>{
      const rect=canvas.getBoundingClientRect();
      dpr=Math.min(window.devicePixelRatio||1,1.5);
      w=Math.max(1,rect.width);h=Math.max(1,rect.height);
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
    };
    resize();
    const observer=typeof ResizeObserver!=="undefined"?new ResizeObserver(resize):null;
    observer?.observe(canvas);
    const draw=()=>{
      if(dead)return;
      t+=0.012;
      const mode=stateRef.current;
      const listening=mode==="listening",thinking=mode==="thinking",speaking=mode==="speaking";
      const pulse=listening?1.15:thinking?1.32:speaking?1.08:0.94;
      ctx.clearRect(0,0,w,h);
      const cx=w/2,cy=h/2,r=Math.min(w,h)*0.36;
      const glow=ctx.createRadialGradient(cx,cy,2,cx,cy,r*1.65);
      glow.addColorStop(0,"rgba(27,194,255,.17)");glow.addColorStop(.55,"rgba(12,103,170,.07)");glow.addColorStop(1,"rgba(0,0,0,0)");
      ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
      ctx.save();ctx.translate(cx,cy);
      for(let ring=0;ring<3;ring++){
        ctx.beginPath();ctx.ellipse(0,0,r*(.78+ring*.13),r*(.24+ring*.055),t*(ring%2?-.18:.14),0,TAU);
        ctx.strokeStyle=ring===1?"rgba(88,225,255,.38)":"rgba(65,162,216,.19)";
        ctx.lineWidth=ring===1?1.2:.7;ctx.stroke();
      }
      const rot=t*(thinking?1.8:.55);
      for(const p of particles){
        const x=p.x*Math.cos(rot)-p.z*Math.sin(rot);
        const z=p.x*Math.sin(rot)+p.z*Math.cos(rot);
        const wave=1+.045*Math.sin(t*2.4+p.phase)*(listening?2.3:1);
        const perspective=1/(1.5-z*.34);
        const px=x*r*pulse*wave*perspective,py=p.y*r*pulse*wave*perspective;
        const alpha=Math.max(.12,Math.min(.9,(z+1.25)/2.1));
        const size=p.size*(.65+perspective*.55);
        ctx.beginPath();ctx.arc(px,py,size,0,TAU);
        ctx.fillStyle=thinking?"rgba(255,107,87,"+alpha+")":speaking?"rgba(125,242,255,"+alpha+")":"rgba(67,211,255,"+alpha+")";
        ctx.fill();
      }
      ctx.beginPath();ctx.arc(0,0,r*.19*(1+.05*Math.sin(t*3)),0,TAU);
      const core=ctx.createRadialGradient(-r*.05,-r*.06,1,0,0,r*.23);
      core.addColorStop(0,"rgba(230,255,255,.95)");core.addColorStop(.25,"rgba(58,207,255,.8)");core.addColorStop(1,"rgba(5,58,100,.05)");
      ctx.fillStyle=core;ctx.fill();
      ctx.restore();
      raf=requestAnimationFrame(draw);
    };
    draw();
    return()=>{dead=true;cancelAnimationFrame(raf);observer?.disconnect()};
  },[]);
  return <div className={"neural-core neural-core-"+state}><canvas ref={canvasRef} aria-label="JARVIX hareketli sinir ağı çekirdeği"/><span>{state==="thinking"?"İŞLİYOR":state==="listening"?"DİNLİYOR":state==="speaking"?"KONUŞUYOR":"HAZIR"}</span></div>;
}
