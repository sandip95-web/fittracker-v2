export type SetEntry = { weight:number; reps:number; rir:number; pr?:boolean };
export type ExerciseSetLog = { name:string; sets:SetEntry[] };
export type ExerciseTemplate = { name:string; prescription:string; note?:string; gif?:string; muscle?:'push'|'pull'|'legs'|'core' };
export type DayTemplate = { title:string; exercises:ExerciseTemplate[] };
export type SettingsShape = {
  darkMode:boolean; accentColor:string; bodyWeightKg:number; intensity:'light'|'moderate'|'hard';
  waterTargetMl:number; hydrationReminderTimes:string[];
};
export type WorkoutSession = { id:string; date:string; dayKey:string; start:string; end?:string; minutes:number; calories:number; completed:string[]; logs:ExerciseSetLog[] };
export type AppData = {
  program:Record<string,DayTemplate>; settings:SettingsShape; sessions:WorkoutSession[];
  hydrationByDate: Record<string, number>;
};
