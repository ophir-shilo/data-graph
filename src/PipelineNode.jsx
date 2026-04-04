import React from 'react';
import { Handle, Position } from 'react-flow-renderer';

// --- THEME & STATUS MAPPING ---
const statusTheme = {
  success: { neon: '#10b981', glow: 'rgba(16, 185, 129, 0.4)', icon: '🟢', bg: 'rgba(16, 185, 129, 0.1)' },
  failure: { neon: '#ef4444', glow: 'rgba(239, 68, 68, 0.4)', icon: '🔴', bg: 'rgba(239, 68, 68, 0.1)' },
  default: { neon: '#94a3b8', glow: 'rgba(148, 163, 184, 0.4)', icon: '⚪', bg: 'rgba(148, 163, 184, 0.1)' }
};

// --- GROUP ICON MAPPING ---
const groupIcons = {
  sources: ( // Database cylinder
    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      <ellipse cx="12" cy="5" rx="9" ry="3"></ellipse>
      <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path>
      <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path>
    </svg>
  ),
  extracts: ( // Filter funnel
    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
    </svg>
  ),
  processes: ( // Gear/Settings
    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="3"></circle>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
    </svg>
  ),
  distributions: ( // Cloud upload/Network
    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
      <polyline points="17 8 12 3 7 8"></polyline>
      <line x1="12" y1="3" x2="12" y2="15"></line>
    </svg>
  ),
  default: ( // Generic Box
    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
    </svg>
  )
};

const PipelineNode = ({ data }) => {
  const theme = statusTheme[data.status] || statusTheme.default;
  const GroupIcon = groupIcons[data.group] || groupIcons.default;

  return (
    <div style={{
      background: 'rgba(30, 41, 59, 0.7)', 
      backdropFilter: 'blur(12px)',        
      borderRadius: '16px',
      border: `1px solid rgba(255,255,255,0.1)`,
      borderTop: `4px solid ${theme.neon}`,
      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)',
      width: '260px', // slightly wider to accommodate the icon
      fontFamily: 'system-ui, -apple-system, sans-serif',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      cursor: 'crosshair', 
      color: '#f8fafc' 
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.boxShadow = `0 0 20px ${theme.glow}`;
      e.currentTarget.style.transform = 'translateY(-4px)';
      e.currentTarget.style.borderColor = theme.neon;
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.5)';
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
    }}>
      
      <Handle type="target" position={Position.Left} style={{ opacity: 0 }} />
      
      <div style={{ padding: '16px' }}>
        
        {/* --- TOP ROW: ICON, TITLE, & STATUS --- */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {/* Soft background box for the icon */}
            <div style={{ 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center', 
              width: '32px', 
              height: '32px', 
              borderRadius: '8px', 
              background: 'rgba(255, 255, 255, 0.05)',
              color: theme.neon // Icon matches the status color for a cohesive look
            }}>
              {GroupIcon}
            </div>
            <span style={{ fontSize: '15px', fontWeight: '600', letterSpacing: '0.5px' }}>
              {data.title}
            </span>
          </div>

          <span style={{
            fontSize: '11px',
            fontWeight: '700',
            color: theme.neon,
            background: theme.bg,
            padding: '4px 8px',
            borderRadius: '8px',
            textTransform: 'uppercase',
            letterSpacing: '1px'
          }}>
            {data.status}
          </span>
        </div>
        
        {/* --- BOTTOM ROW: METRICS --- */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between',
          alignItems: 'center', 
          fontSize: '13px', 
          color: '#cbd5e1', 
          background: 'rgba(0,0,0,0.2)',
          padding: '10px',
          borderRadius: '8px',
          border: '1px solid rgba(255,255,255,0.05)'
        }}>
          <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', color: '#94a3b8' }}>Latency</span>
          <span style={{ fontWeight: '600', color: '#38bdf8' }}>{data.duration} ms</span>
        </div>
      </div>

      <Handle type="source" position={Position.Right} style={{ opacity: 0 }} />
    </div>
  );
};

export default PipelineNode;