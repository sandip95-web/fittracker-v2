"use client";
import React, { useEffect, useState } from 'react';
import { AppData, ExerciseTemplate } from '../lib/types';

export default function ProgramEditor({ data, setData }:{ data:AppData; setData:React.Dispatch<React.SetStateAction<AppData>> }){
  const keys=Object.keys(data.program);
  const [key,setKey]=useState<string>(keys[0]||'');
  useEffect(()=>{ if(!key && keys[0]) setKey(keys[0]); },[data.program]);
  const day=data.program[key];

  function addDay(){ let base='New Day'; let n=1; let k=`${base} ${n}`; while(data.program[k]){ n++; k=`${base} ${n}`; } setData(d=>({ ...d, program:{ ...d.program, [k]: { title:k, exercises:[] } } })); setKey(k); }
  function removeDay(k:string){ const entries=Object.entries(data.program).filter(([kk])=>kk!==k); setData(d=>({ ...d, program:Object.fromEntries(entries) })); setKey(Object.keys(Object.fromEntries(entries))[0]||''); }
  function renameDay(k:string, t:string){ if(!t.trim()) return; const { [k]:old, ...rest } = data.program; setData(d=>({ ...d, program:{ ...rest, [t]: { ...old, title:t } } })); setKey(t); }
  function addEx(){ const ex:ExerciseTemplate={ name:'', prescription:'3×10', note:'' }; setData(d=>({ ...d, program:{ ...d.program, [key]: { ...d.program[key], exercises:[...d.program[key].exercises, ex] } } })); }
  function updateEx(i:number, f:keyof ExerciseTemplate, v:string){ setData(d=>({ ...d, program:{ ...d.program, [key]: { ...d.program[key], exercises: d.program[key].exercises.map((e,ii)=> ii===i? { ...e, [f]: v }: e) } } })); }
  function removeEx(i:number){ setData(d=>({ ...d, program:{ ...d.program, [key]: { ...d.program[key], exercises: d.program[key].exercises.filter((_,ii)=>ii!==i) } } })); }

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="hstack">
          <select className="select" value={key} onChange={e=>setKey(e.target.value)}>{keys.map(k=>(<option key={k} value={k}>{data.program[k].title}</option>))}</select>
          <button className="btn" onClick={addDay}>Add Day</button>
          <button className="btn" onClick={()=>removeDay(key)}>Delete</button>
        </div>
        {day && <div className="hstack" style={{marginTop:8}}>
          <input className="input" value={day.title} onChange={e=>renameDay(key, e.target.value)} />
        </div>}
      </div>
      {day && <div className="card">
        <div className="hstack" style={{justifyContent:'space-between'}}>
          <div className="title">Exercises</div>
          <button className="btn btn-primary" onClick={addEx}>Add Exercise</button>
        </div>
        <div className="vstack" style={{marginTop:8}}>
          {day.exercises.map((ex,i)=>(
            <div key={i} className="glass" style={{padding:10}}>
              <div className="grid" style={{gridTemplateColumns:'1fr 1fr', gap:8}}>
                <input className="input" placeholder="Name" value={ex.name} onChange={e=>updateEx(i,'name',e.target.value)} />
                <input className="input" placeholder="Sets×Reps / time" value={ex.prescription} onChange={e=>updateEx(i,'prescription',e.target.value)} />
              </div>
              <div className="grid" style={{gridTemplateColumns:'1fr 1fr', gap:8, marginTop:8}}>
                <input className="input" placeholder="Note (optional)" value={ex.note||''} onChange={e=>updateEx(i,'note',e.target.value)} />
                <input className="input" placeholder="GIF url (optional)" value={(ex as any).gif||''} onChange={e=>updateEx(i,'gif',e.target.value)} />
              </div>
              <div className="hstack" style={{justifyContent:'flex-end', marginTop:8}}>
                <button className="btn" onClick={()=>removeEx(i)}>Remove</button>
              </div>
            </div>
          ))}
          {!day.exercises.length && <div style={{color:'var(--muted)'}}>No exercises yet. Add one.</div>}
        </div>
      </div>}
    </div>
  );
}
