import React,{useState,useEffect,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {Artwork,library,names,Asset} from './assets';
import lines from './arabic.json';

function Catalog(){
  const [name,select]=useState<Asset>('blood');
  const [playing,play]=useState(true);
  const [seconds,setSeconds]=useState(6);
  const [t,set]=useState(0);
  const progress=useRef(0);
  function seek(value:number){progress.current=value;set(value)}
  useEffect(()=>{
    if(!playing)return;
    let last=performance.now(),handle=0;
    const draw=(now:number)=>{
      const v=progress.current+Math.max(0,now-last)/(seconds*1000);
      last=now;
      seek(Math.min(1,v));
      if(v>=1)play(false);
      else handle=requestAnimationFrame(draw);
    };
    handle=requestAnimationFrame(draw);
    return ()=>cancelAnimationFrame(handle);
  },[playing,seconds,name]);
  return <>
    <header><strong>العلم في حكاية</strong><span>مكتبة الحركة</span></header>
    <main><section>
      <div className="stage"><Artwork name={name} t={t}/></div>
      <div className="controls" dir="ltr">
        <button onClick={()=>{if(t>=1)seek(0);play(!playing)}}>{playing?'Pause':t>=1?'Replay':'Play'}</button>
        <input aria-label="Position" type="range" min="0" max="1" step=".001" value={t} onChange={e=>{play(false);seek(+e.target.value)}}/>
        <output>{(t*seconds).toFixed(1)}s</output>
        <select aria-label="Duration" value={seconds} onChange={e=>setSeconds(+e.target.value)}>
          {[4,6,8,12,16].map(n=><option key={n} value={n}>{n}s</option>)}
        </select>
      </div>
      <h2>{library[name][1]}</h2>
      <p>{lines[name]}</p>
      <pre dir="ltr">{JSON.stringify({animation:name,from:0,to:seconds})}</pre>
      <a href="library-ar.mp4">شاهد المجموعة بالتعليق الصوتي</a>
    </section>
    <nav>{names.map(n=><button key={n} aria-pressed={n===name} onClick={()=>{select(n);seek(0);play(true)}}>
      <div className="thumb"><Artwork name={n} t={.69}/></div>
      <span>{library[n][1]}<small>{library[n][2]}</small></span>
    </button>)}</nav></main>
  </>;
}
createRoot(document.getElementById('root')!).render(<Catalog/>);
