"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { AppData, WorkoutSession, ExerciseSetLog, SetEntry } from "../lib/types";
import { minutesBetween, metForIntensity, kcalFromMET, epley1RM } from "../lib/metrics";
import Modal from "../components/Modal";

function nowISO(){ return new Date().toISOString(); }
function todayStr(){ return new Date().toISOString().slice(0,10); }

export default function WorkoutScreen({ data, setData }:{ data:AppData; setData:React.Dispatch<React.SetStateAction<AppData>> }){
  const dayKeys=Object.keys(data.program);
  const [dayKey,setDayKey]=useState<string>(dayKeys[0]||"");
  const day=data.program[dayKey];
  const [session,setSession]=useState<WorkoutSession|null>(null);
  const [modalEx,setModalEx]=useState<{name:string;url?:string}|null>(null);

  const [presets,setPresets]=useState<Record<number,number>>({});
  const [timers,setTimers]=useState<Record<number,number>>({});
  const tickRef=useRef<number|null>(null);
  useEffect(()=>{
    tickRef.current = window.setInterval(()=>{
      setTimers(prev => {
        const next:Record<number,number> = {};
        let changed=false;
        for(const k in prev){
          const v = prev[+k];
          if(v>0){ next[+k] = v-1; changed=true; } else { next[+k]=0; }
        }
        return changed? next : prev;
      });
    },1000);
    return ()=>{ if(tickRef.current) window.clearInterval(tickRef.current); };
  },[]);

  useEffect(()=>{ if(!dayKey && dayKeys[0]) setDayKey(dayKeys[0]); },[data.program]);

  const prevBest = useMemo(()=>{
    const map = new Map<string, number>();
    data.sessions.forEach(s => s.logs.forEach(l => l.sets.forEach(set => {
      const est = epley1RM(set.weight, set.reps);
      map.set(l.name, Math.max(map.get(l.name)||0, est));
    })));
    return map;
  }, [data.sessions]);

  function startSession(){
    if(!day) return;
    const logs:ExerciseSetLog[] = day.exercises.map(e => ({ name: e.name, sets: [] }));
    const s:WorkoutSession={ id: Math.random().toString(36).slice(2), date: todayStr(), dayKey, start: nowISO(), minutes:0, calories:0, completed: [], logs };
    setSession(s);
  }
  function endSession(){
    if(!session) return;
    const endIso = nowISO();
    const minutes = minutesBetween(session.start, endIso);
    const met = metForIntensity(data.settings.intensity);
    const kcals = kcalFromMET(minutes, met, data.settings.bodyWeightKg);
    const saved = { ...session, end: endIso, minutes, calories: kcals };
    setData(d => ({ ...d, sessions: [...d.sessions, saved] }));
    setSession(null);
    alert(`Saved: ${minutes} min • ~${kcals} kcal`);
  }

  function addSet(exIdx:number){
    if(!session) return;
    const updated = { ...session };
    updated.logs[exIdx].sets = [...updated.logs[exIdx].sets, { weight: 0, reps: 0, rir: 2 }];
    setSession(updated);
  }
  function updateSet(exIdx:number,setIdx:number,field:keyof SetEntry,val:number){
    if(!session) return;
    const updated = { ...session };
    updated.logs = updated.logs.map((l,i)=> i===exIdx ? { ...l, sets: l.sets.map((s,si)=> si===setIdx? { ...s, [field]: val }: s) } : l);
    setSession(updated);
  }
  function startRestFor(exIdx:number, seconds:number){
    setPresets(p => ({ ...p, [exIdx]: seconds }));
    setTimers(t => ({ ...t, [exIdx]: seconds }));
    try{ (navigator as any).vibrate?.(10); }catch{}
  }
  function completeSet(exIdx:number,setIdx:number){
    if(!session) return;
    const l = session.logs[exIdx]; const set = l.sets[setIdx];
    const est = epley1RM(set.weight, set.reps);
    const best = prevBest.get(l.name)||0;
    const isPR = est > best;
    const updated = { ...session };
    updated.logs = updated.logs.map((ll,i)=> i===exIdx ? { ...ll, sets: ll.sets.map((s,si)=> si===setIdx? { ...s, pr: isPR }: s) } : ll);
    const allDone = updated.logs[exIdx].sets.every(s=>s.reps>0);
    updated.completed = Array.from(new Set(allDone ? [...updated.completed, l.name] : updated.completed));
    setSession(updated);
    const sec = presets[exIdx] ?? 90;
    startRestFor(exIdx, sec);
  }

  const elapsed = session ? minutesBetween(session.start, nowISO()) : 0;

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="grid" style={{gridTemplateColumns:'1fr auto', gap:8, alignItems:'center'}}>
          <select className="select" value={dayKey} onChange={e=>setDayKey(e.target.value)}>{dayKeys.map(k=>(<option value={k} key={k}>{data.program[k].title}</option>))}</select>
          {!session? <button className="btn btn-primary" onClick={startSession}>Start Session</button> : <button className="btn" onClick={endSession}>End & Save</button>}
        </div>
        {session && <div style={{marginTop:8, fontSize:14, color:'var(--muted)'}}><b style={{color:'#fff'}}>Session timer:</b> <span className="tabular">{elapsed} min</span></div>}
      </div>

      {day && (<div className="card">
        <div className="title" style={{marginBottom:8}}>Exercises</div>
        <div className="vstack">
          {day.exercises.map((ex,i)=>(
            <div key={i} className="glass" style={{padding:10}}>
              <div className="hstack" style={{justifyContent:'space-between', gap:10}}>
                <div style={{minWidth:0, flex:1}}>
                  <button className="btn" style={{width:'100%'}} onClick={()=>setModalEx({name:ex.name,url:(ex as any).gif})}>{ex.name}</button>
                  <div style={{fontSize:12, color:'var(--muted)', marginTop:4}}>{ex.prescription}{ex.note?` • ${ex.note}`:''}</div>
                </div>
                {session && (<span className="badge">{session.completed.includes(ex.name)?'Completed':'In progress'}</span>)}
              </div>

              <div className="grid" style={{gridTemplateColumns:'auto 1fr auto', alignItems:'center', gap:8, marginTop:10}}>
                <div style={{fontSize:14}}>Rest</div>
                <div className="hstack">
                  <div className="tabular" style={{fontSize:20, width:56}}>{timers[i]||0}s</div>
                  <div style={{height:8, flex:1, borderRadius:8, background:'rgba(255,255,255,.08)', overflow:'hidden'}}>
                    <div style={{height:'100%', width:`${Math.min(100, ((timers[i]||0)/(presets[i]||90))*100)}%`, background:'var(--accent)'}}></div>
                  </div>
                </div>
                <div className="hstack">
                  <button className="btn" onClick={()=>startRestFor(i,60)}>60</button>
                  <button className="btn" onClick={()=>startRestFor(i,90)}>90</button>
                  <button className="btn" onClick={()=>startRestFor(i,120)}>120</button>
                  <button className="btn" onClick={()=>startRestFor(i,0)}>Stop</button>
                </div>
              </div>

              {session && (
                <div className="vstack" style={{marginTop:10}}>
                  {(session.logs[i]?.sets || []).map((s,si)=>(
                    <div key={si} className="grid" style={{gridTemplateColumns:'1fr 1fr 1fr auto', gap:8, alignItems:'center'}}>
                      <input className="input" placeholder="kg" inputMode="decimal" value={String(s.weight)} onChange={e=>updateSet(i,si,'weight', Number(e.target.value)||0)} />
                      <input className="input" placeholder="reps" inputMode="numeric" value={String(s.reps)} onChange={e=>updateSet(i,si,'reps', Number(e.target.value)||0)} />
                      <input className="input" placeholder="RIR" inputMode="numeric" value={String(s.rir)} onChange={e=>updateSet(i,si,'rir', Number(e.target.value)||0)} />
                      <button className={"btn " + (s.pr?'btn-primary':'')} onClick={()=>completeSet(i,si)}>{s.pr? 'PR! ✔' : 'Done'}</button>
                    </div>
                  ))}
                  <button className="btn" onClick={()=>addSet(i)}>Add Set</button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>)}

      <Modal open={!!modalEx} onClose={()=>setModalEx(null)} title={modalEx?.name || 'Preview'}>
        {modalEx?.url ? (
          <div className="vstack">
            <img src={modalEx.url} alt={modalEx.name} style={{width:'100%', maxHeight:'60vh', objectFit:'contain', borderRadius:12}} />
            <div style={{fontSize:12, color:'var(--muted)'}}>GIFs you open get cached for offline until the cache rotates.</div>
          </div>
        ) : (
          <div>
            <div>No GIF saved yet for <b>{modalEx?.name}</b>.</div>
            <a className="btn" target="_blank" rel="noreferrer" href={modalEx?.name? `https://www.google.com/search?tbm=isch&q=${encodeURIComponent((modalEx?.name||'') + ' exercise gif')}` : '#'}>Find GIF</a>
          </div>
        )}
      </Modal>
    </div>
  );
}
