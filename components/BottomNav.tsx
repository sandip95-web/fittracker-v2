"use client";
import React from 'react';

export type TabKey = 'home'|'workout'|'program'|'plan'|'settings';

const icons: Record<TabKey, JSX.Element> = {
  home: (<svg className="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-10.5Z" stroke="currentColor" strokeWidth="1.5"/></svg>),
  workout: (<svg className="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M6 10v4M18 10v4M3 12h18M9 9v6M15 9v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>),
  program: (<svg className="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M5 5h14v14H5z" stroke="currentColor" strokeWidth="1.5"/><path d="M8 8h8M8 12h8M8 16h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>),
  plan: (<svg className="nav-icon" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5"/><path d="M8 12h8M12 8v8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>),
  settings: (<svg className="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8Zm7.5 4.5a7.5 7.5 0 0 0-.1-1l2-.8-1.8-3.1-2 .8a7.5 7.5 0 0 0-1.7-1l.2-2.1h-3.6l.2 2.1a7.5 7.5 0 0 0-1.7 1l-2-.8L2.6 11l2 .8a7.5 7.5 0 0 0 0 2l-2 .8 1.8 3.1 2-.8a7.5 7.5 0 0 0 1.7 1l-.2 2.1h3.6l-.2-2.1a7.5 7.5 0 0 0 1.7-1l2 .8L21.4 13l-2-.8Z" stroke="currentColor" strokeWidth="1.2"/></svg>)
};

export function BottomNav({ tab, setTab }:{ tab:TabKey; setTab:(t:TabKey)=>void; }){
  const items: { key:TabKey; label:string }[] = [
    { key:'home', label:'Home' },
    { key:'workout', label:'Workout' },
    { key:'program', label:'Program' },
    { key:'plan', label:'Plan' },
    { key:'settings', label:'Settings' },
  ];
  return (
    <footer className="nav">
      <div className="nav-grid">
        {items.map(it => (
          <button key={it.key} className={`nav-btn ${tab===it.key?'active':''}`} onClick={()=>setTab(it.key)}>
            {icons[it.key]} <span style={{fontSize:11}}>{it.label}</span>
          </button>
        ))}
      </div>
    </footer>
  );
}
