"use client";
import React from 'react';

export default function NutritionPlan(){
  return (
    <div className="space-y-4">
      <div className="card">
        <div className="title">Lean-Bulk Nutrition Guide</div>
        <ul style={{marginTop:8, lineHeight:1.6}}>
          <li>Calories: aim for +300–400 kcal over maintenance.</li>
          <li>Protein: 1.8–2.2 g/kg BW (≈ 110–130 g/day for you).</li>
          <li>Fats: 0.8 g/kg BW baseline.</li>
          <li>Carbs: fill the rest; center carbs around training.</li>
          <li>Hydration: 3 L/day baseline (+ activity & heat).</li>
        </ul>
      </div>
    </div>
  );
}
