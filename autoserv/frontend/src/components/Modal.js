import React, { useEffect } from 'react';

export default function Modal({ open, onClose, title, maxWidth = 560, children, headerExtra }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    if (open) document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-box" style={{ maxWidth }}>
        <div className="modal-head">
          <h3>{title}</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {headerExtra}
            <button className="btn-close" onClick={onClose}>✕</button>
          </div>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}
