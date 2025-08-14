"use client";
import React from 'react';

export default function Modal({ open, onClose, title, children }:{ open:boolean; onClose:()=>void; title:string; children: React.ReactNode; }){
  if(!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={e=>e.stopPropagation()}>
        <div className="modal-header">
          <div className="title">{title}</div>
          <button className="btn btn-outline" onClick={onClose}>Close</button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
}
