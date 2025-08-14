"use client";
import React, { useState } from 'react';
import { AppData } from '../lib/types';

export default function SettingsScreen({ data, setData }:{ data:AppData; setData:React.Dispatch<React.SetStateAction<AppData>> }){
  const [weight,setWeight]=useState(String(data.settings.bodyWeightKg));
  const [intensity,setIntensity]=useState(data.settings.intensity);
  const [accent,setAccent]=useState(data.settings.accentColor);
  const [times,setTimes]=useState<string[]>(data.settings.hydrationReminderTimes||[]);

  function save(){
    setData(d=>({ ...d, settings:{ ...d.settings, bodyWeightKg: Number(weight)||59, intensity, accentColor: accent, hydrationReminderTimes: times } }));
    alert('Saved!');
  }
  function addTime(){
    const v = prompt('Add time (HH:MM)', '20:30'); if(!v) return; setTimes(t=>Array.from(new Set([...t, v])));
  }
  function removeTime(t:string){ setTimes(x=>x.filter(i=>i!==t)); }

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="title">Appearance</div>
        <div className="hstack" style={{marginTop:8}}>
          <label>Accent <input type="color" className="input" style={{width:80}} value={accent} onChange={e=>setAccent(e.target.value)} /></label>
        </div>
      </div>

      <div className="card">
        <div className="title">Training Defaults</div>
        <div className="grid" style={{gridTemplateColumns:'1fr 1fr', gap:8, marginTop:8}}>
          <label>Body weight (kg)<input className="input" value={weight} onChange={e=>setWeight(e.target.value)} /></label>
          <label>Session intensity<select className="select" value={intensity} onChange={e=>setIntensity(e.target.value as any)}><option value="light">Light</option><option value="moderate">Moderate</option><option value="hard">Hard</option></select></label>
        </div>
      </div>

      <div className="card">
        <div className="title">Hydration Reminders</div>
        <div className="hstack" style={{flexWrap:'wrap', gap:6, marginTop:8}}>
          {times.map(t=>(<span key={t} className="badge">{t} <button className="btn" onClick={()=>removeTime(t)}>×</button></span>))}
          <button className="btn" onClick={addTime}>+ Add Time</button>
        </div>
        <div style={{fontSize:12, color:'var(--muted)', marginTop:6}}>Foreground alerts only (when the app is open).</div>
      </div>

      <button className="btn btn-primary" onClick={save}>Save Settings</button>
    </div>
  );
}
