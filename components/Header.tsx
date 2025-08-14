"use client";
import React from 'react';

export function Header({ title, onStartWorkout }:{ title:string; onStartWorkout?: ()=>void; }){
  return (
    <header className="sticky">
      <div className="container header-flex">
        <div className="logo">
          <img src="/logo.png" alt="logo" onError={(e)=>{ (e.currentTarget as HTMLImageElement).style.display='none'; }} />
        </div>
        <div style={{flex:1}}>
          <div style={{fontSize:12, color:'var(--muted)'}}>FitTrack Mobile</div>
          <div style={{fontSize:16, fontWeight:600}}>{title}</div>
        </div>
        {onStartWorkout && <button className="btn btn-primary" onClick={onStartWorkout}>Start</button>}
      </div>
    </header>
  );
}
