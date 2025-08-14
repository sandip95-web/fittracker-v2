"use client";
import React, { useEffect, useState } from "react";
import HomeScreen from "../features/HomeScreen";
import ProgramEditor from "../features/ProgramEditor";
import SettingsScreen from "../features/SettingsScreen";
import WorkoutScreen from "../features/WorkoutScreen";
import NutritionPlan from "../features/NutritionPlan";
import { useLocalData } from "../lib/storage";
import { Header } from "../components/Header";
import { BottomNav, TabKey } from "../components/BottomNav";

function timeHM(d=new Date()){ return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`; }

export default function Page(){
  const [data,setData]=useLocalData();
  const [tab,setTab]=useState<TabKey>('home');

  // PWA: register service worker + update prompt
  const [updateReady, setUpdateReady] = useState<boolean>(false);
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/sw.js').then(reg => {
      if (reg.waiting) { setUpdateReady(true); setWaiting(reg.waiting); }
      reg.addEventListener('updatefound', () => {
        const sw = reg.installing;
        if (!sw) return;
        sw.addEventListener('statechange', () => {
          if (sw.state === 'installed' && navigator.serviceWorker.controller) {
            setUpdateReady(true);
            setWaiting(reg.waiting || (sw as any));
          }
        });
      });
      navigator.serviceWorker.addEventListener('controllerchange', () => { window.location.reload(); });
    }).catch(() => {});
  }, []);
  function updateNow(){ if (waiting) (waiting as any).postMessage({ type: 'SKIP_WAITING' }); }

  // Foreground hydration reminders
  useEffect(()=>{
    let last='';
    const id = window.setInterval(()=>{
      const key=timeHM(); if(key===last) return; last=key;
      if(!('Notification' in window) || Notification.permission!=='granted') return;
      const times=data.settings.hydrationReminderTimes||[];
      if(times.includes(key)){ new Notification('Hydration', { body: 'Drink water 💧' }); try{ (navigator as any).vibrate?.(30);}catch{} }
    },1000);
    return ()=>clearInterval(id);
  },[data.settings.hydrationReminderTimes]);

  return (
    <div className="max-w-md" style={{minHeight:'100vh', paddingBottom:76}}>
      <Header title={tab==='home'?'Overview':tab==='workout'?'Workout':tab==='program'?'Program Editor':tab==='plan'?'Nutrition Plan':'Settings'} onStartWorkout={tab!=='workout'? ()=>setTab('workout'): undefined} />
      <main className="container" style={{paddingBottom:120}}>
        {tab==='home' && <HomeScreen data={data} setData={setData} />}
        {tab==='workout' && <WorkoutScreen data={data} setData={setData} />}
        {tab==='program' && <ProgramEditor data={data} setData={setData} />}
        {tab==='plan' && <NutritionPlan />}
        {tab==='settings' && <SettingsScreen data={data} setData={setData} />}
      </main>
      {updateReady && (
        <div style={{position:'fixed', bottom:86, left:0, right:0, display:'grid', placeItems:'center'}}>
          <div style={{background:'rgba(0,0,0,.75)', color:'#fff', padding:'10px 12px', borderRadius:12, border:'1px solid rgba(255,255,255,.15)'}}>
            <span style={{marginRight:8}}>Update available</span>
            <button className="btn btn-primary" onClick={updateNow}>Refresh</button>
          </div>
        </div>
      )}
      <BottomNav tab={tab} setTab={setTab} />
    </div>
  );
}
