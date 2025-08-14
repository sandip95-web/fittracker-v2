export function minutesBetween(aIso:string, bIso:string){
  const a=new Date(aIso).getTime(); const b=new Date(bIso).getTime(); return Math.max(0, Math.round((b-a)/60000));
}
export function metForIntensity(intensity:'light'|'moderate'|'hard'){
  return intensity==='light'? 3.5 : intensity==='moderate'? 5.0 : 6.5;
}
export function kcalFromMET(minutes:number, MET:number, bodyKg:number){ return Math.round((MET * 3.5 * bodyKg / 200) * minutes); }
export function epley1RM(w:number, reps:number){ if(reps<=1) return w; return w*(1+reps/30); }
