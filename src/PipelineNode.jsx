import React from 'react';
import { Handle, Position } from 'react-flow-renderer';

const statusTheme = {
  success: { neon: '#10b981', glow: 'rgba(16, 185, 129, 0.4)', icon: '🟢', bg: 'rgba(16, 185, 129, 0.1)' },
  failure: { neon: '#ef4444', glow: 'rgba(239, 68, 68, 0.4)', icon: '🔴', bg: 'rgba(239, 68, 68, 0.1)' },
  default: { neon: '#94a3b8', glow: 'rgba(148, 163, 184, 0.4)', icon: '⚪', bg: 'rgba(148, 163, 184, 0.1)' }
};

const PipelineNode = ({ data, selected }) => {
  const theme = statusTheme[data.status] || statusTheme.default;

  return (
    <div style={{
      background: 'rgba(30, 41, 59, 0.7)', // Translucent Slate-800
      backdropFilter: 'blur(12px)',        // Glass effect
      borderRadius: '16px',
      border: `1px solid ${selected ? theme.neon : 'rgba(255,255,255,0.1)'}`,
      borderTop: `4px solid ${theme.neon}`,
      boxShadow: selected ? `0 0 20px ${theme.glow}` : '0 10px 15px -3px rgba(0, 0, 0, 0.5)',
      width: '240px',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      cursor: 'pointer',
      color: '#f8fafc' // Slate-50 text
    }}
    onMouseEnter={(e) => {
      if (!selected) e.currentTarget.style.boxShadow = `0 0 15px ${theme.glow}`;
      e.currentTarget.style.transform = 'translateY(-4px)';
    }}
    onMouseLeave={(e) => {
      if (!selected) e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.5)';
      e.currentTarget.style.transform = 'translateY(0)';
    }}>
      
      <Handle type="target" position={Position.Left} style={{ opacity: 0 }} />
      
      <div style={{ padding: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <span style={{ fontSize: '16px', fontWeight: '600', letterSpacing: '0.5px' }}>
            {data.title}
          </span>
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
            {theme.icon} {data.status}
          </span>
        </div>
        
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between',
          alignItems: 'center', 
          fontSize: '13px', 
          color: '#cbd5e1', // Slate-300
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