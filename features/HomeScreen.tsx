"use client";
import React, { useMemo, useState } from "react";
import { AppData } from "../lib/types";

function todayStr(){ return new Date().toISOString().slice(0,10); }

type Metric = 'minutes'|'calories'|'sessions';
type Palette = 'accent'|'blue'|'viridis';

function computeWeek(data:AppData){
  const end=new Date(); const start=new Date(); start.setDate(end.getDate()-6);
  const inRange=(iso:string)=>{ const d=new Date(iso); d.setHours(0,0,0,0); return d>=new Date(start) && d<=new Date(end); };
  const sessions=data.sessions.filter(s=>inRange(s.date));
  const minutes=sessions.reduce((a,s)=>a+s.minutes,0);
  const calories=sessions.reduce((a,s)=>a+s.calories,0);
  const exercises=sessions.reduce((a,s)=>a+s.completed.length,0);
  let prCount=0; sessions.forEach(s=>s.logs.forEach(l=>l.sets.forEach(x=>{ if(x.pr) prCount++; })));
  return {minutes,calories,exercises,prCount,sessions};
}

function startOfWeek(d:Date){ const x=new Date(d); const day=x.getDay(); x.setDate(x.getDate()-day); x.setHours(0,0,0,0); return x; }
function hexToRgb(hex:string){ const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || "#0ea5e9"); if(!m) return {r:14,g:165,b:233}; return { r: parseInt(m[1],16), g: parseInt(m[2],16), b: parseInt(m[3],16) }; }

function buildDailyMap(data:AppData){
  const map: Record<string, { minutes:number; calories:number; sessions:number }> = {};
  for(const s of data.sessions){
    if(!map[s.date]) map[s.date] = { minutes:0, calories:0, sessions:0 };
    map[s.date].minutes += s.minutes;
    map[s.date].calories += s.calories;
    map[s.date].sessions += 1;
  }
  return map;
}
function buildHeatmap(data:AppData, weeks:number){
  const today = new Date();
  const endWeekStart = startOfWeek(today);
  const start = new Date(endWeekStart); start.setDate(start.getDate() - (weeks*7 - 1));
  const cells: { date:string; dow:number; weekIdx:number }[] = [];
  let idx = 0;
  for(let d=new Date(start); d<=today; d.setDate(d.getDate()+1)){
    const iso = d.toISOString().slice(0,10);
    const dow = d.getDay();
    const weekIdx = Math.floor(idx/7);
    cells.push({ date: iso, dow, weekIdx });
    idx++;
  }
  return cells;
}

export default function HomeScreen({data,setData}:{data:AppData; setData:React.SetStateAction<any>}){
  const [metric,setMetric]=useState<Metric>('minutes');
  const [weeks,setWeeks]=useState<number>(12);
  const [palette,setPalette]=useState<Palette>('accent');
  const W=useMemo(()=>computeWeek(data),[data]);
  const daily=useMemo(()=>buildDailyMap(data),[data]);
  const cells=useMemo(()=>buildHeatmap(data,weeks),[data,weeks]);

  const values = cells.map(c => (daily[c.date]?.[metric] || 0));
  const sorted = [...values].sort((a,b)=>a-b);
  const p75 = sorted[Math.floor(sorted.length*0.75)] || 1;
  const accent = data.settings.accentColor || '#0ea5e9';
  const rgb = hexToRgb(accent);
  function colorFor(v:number){
    if(v<=0) return { bg:'rgba(255,255,255,0.05)', border:'rgba(255,255,255,0.10)' };
    const q = Math.min(1, v / p75);
    let level = 1;
    if(q<0.25) level = 1; else if(q<0.5) level = 2; else if(q<0.75) level = 3; else level = 4;
    if(palette==='accent'){
      const a = [0.25,0.45,0.65,0.9][level-1];
      return { bg: `rgba(${rgb.r},${rgb.g},${rgb.b},${a})`, border: 'rgba(255,255,255,0.20)' };
    } else if(palette==='blue'){
      const a=[0.25,0.45,0.65,0.9][level-1];
      return { bg:`rgba(59,130,246,${a})`, border:'rgba(255,255,255,0.20)' };
    } else {
      const colors=['#440154','#3b528b','#21918c','#5ec962'];
      return { bg: colors[level-1], border:'rgba(255,255,255,0.12)' };
    }
  }

  const today=todayStr();
  const todayWater = data.hydrationByDate?.[today] || 0;

  return (<div className="space-y-4">
    <div className="card">
      <div style={{fontSize:12, color:'var(--muted)'}}>This week</div>
      <div className="grid" style={{gridTemplateColumns:'1fr 1fr', gap:8, marginTop:8, fontSize:14}}>
        <div className="badge">Minutes <b style={{marginLeft:4, color:'#fff'}}>{W.minutes}</b></div>
        <div className="badge">Calories <b style={{marginLeft:4, color:'#fff'}}>{W.calories}</b></div>
        <div className="badge">Exercises <b style={{marginLeft:4, color:'#fff'}}>{W.exercises}</b></div>
        <div className="badge">PRs <b style={{marginLeft:4, color:'#fff'}}>{W.prCount}</b></div>
      </div>
    </div>

    <div className="card">
      <div className="hstack" style={{justifyContent:'space-between', marginBottom:8}}>
        <div className="title">Activity Heatmap</div>
        <div className="hstack" style={{gap:8, fontSize:12}}>
          <label>Metric
            <select className="select" style={{marginLeft:6}} value={metric} onChange={e=>setMetric(e.target.value as Metric)}>
              <option value="minutes">Minutes</option><option value="calories">Calories</option><option value="sessions">Sessions</option>
            </select>
          </label>
          <label>Weeks
            <select className="select" style={{marginLeft:6}} value={weeks} onChange={e=>setWeeks(parseInt(e.target.value))}>
              <option value={4}>4</option><option value={8}>8</option><option value={12}>12</option>
            </select>
          </label>
          <label>Palette
            <select className="select" style={{marginLeft:6}} value={palette} onChange={e=>setPalette(e.target.value as Palette)}>
              <option value="accent">Accent</option><option value="blue">Blue</option><option value="viridis">Viridis</option>
            </select>
          </label>
        </div>
      </div>
      <div className="grid" style={{ gridTemplateColumns: `repeat(${weeks}, 1fr)`, gap: '6px' }}>
        {Array.from({length: weeks}).map((_, col)=>{
          const slice = cells.slice(col*7, col*7+7);
          return <div key={col} className="grid" style={{ gridTemplateRows: 'repeat(7, 12px)', gap:'6px' }}>
            {slice.map((c,i)=>{
              const val = daily[c.date]?.[metric] || 0;
              const style = colorFor(val);
              return <div key={i} title={`${c.date}: ${val} ${metric}`} style={{ backgroundColor: style.bg, border: `1px solid ${style.border}` }} className="rounded"></div>;
            })}
          </div>;
        })}
      </div>
      <div className="hstack" style={{gap:6, marginTop:8, fontSize:12}}>
        <span style={{color:'var(--muted)'}}>Low</span>
        {[0.2,0.4,0.6,0.9].map((a,i)=>{
          const style = palette==='accent' ? { backgroundColor: `rgba(${rgb.r},${rgb.g},${rgb.b},${a})` } :
                        palette==='blue' ? { backgroundColor: `rgba(59,130,246,${a})` } :
                        { backgroundColor: ['#440154','#3b528b','#21918c','#5ec962'][i] };
          return <span key={i} style={{height:10, width:24, borderRadius:4, display:'inline-block', ...style}}></span>;
        })}
        <span style={{color:'var(--muted)'}}>High</span>
      </div>
      <div style={{fontSize:12, color:'var(--muted)', marginTop:4}}>Auto-scales to the 75th percentile.</div>
    </div>

    <div className="card">
      <div className="title" style={{marginBottom:8}}>Hydration</div>
      <div className="grid" style={{gridTemplateColumns:'1fr auto', gap:8, alignItems:'center'}}>
        <div style={{fontSize:14, color:'var(--muted)'}}>Today: <b style={{color:'#fff'}}>{Math.round(todayWater/250)}</b> × 250ml ({todayWater} ml) • Target: {Math.round((data.settings.waterTargetMl||3000)/1000)} L</div>
        <div className="hstack">
          <button className="btn" onClick={()=>setData((d:any)=>({ ...d, hydrationByDate: { ...d.hydrationByDate, [today]: Math.max(0, (d.hydrationByDate[today]||0) - 250) } }))}>-250</button>
          <button className="btn btn-primary" onClick={()=>setData((d:any)=>({ ...d, hydrationByDate: { ...d.hydrationByDate, [today]: (d.hydrationByDate[today]||0) + 250 } }))}>+250</button>
        </div>
      </div>
    </div>
  </div>);
}
