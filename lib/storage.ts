"use client";
import { useEffect, useState } from "react";
import { AppData } from "./types";
import { DEFAULT_PROGRAM } from "./defaultProgram";

export const STORAGE_KEY = "fittrack_tracking_v1";
const defaultData=():AppData=>({
  program: DEFAULT_PROGRAM,
  settings:{ darkMode:true, accentColor:'#0ea5e9', bodyWeightKg:59, intensity:'moderate', waterTargetMl:3000, hydrationReminderTimes:['10:30','13:30','16:30','20:30'] },
  sessions: [], hydrationByDate: {}
});
export function useLocalData(){
  const [data,setData]=useState<AppData>(()=>{ try{ const raw=localStorage.getItem(STORAGE_KEY); return raw? JSON.parse(raw) : defaultData(); } catch { return defaultData(); } });
  useEffect(()=>{ localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); document.documentElement.style.setProperty('--accent', data.settings.accentColor); },[data]);
  return [data,setData] as const;
}
