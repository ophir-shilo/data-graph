import React from 'react';
import { Handle, Position } from 'react-flow-renderer';

const statusConfig = {
  success: { border: '#10b981', bg: '#ecfdf5', text: '#047857', icon: '✓' },
  failure: { border: '#ef4444', bg: '#fef2f2', text: '#b91c1c', icon: '✕' },
  running: { border: '#3b82f6', bg: '#eff6ff', text: '#1d4ed8', icon: '↻' },
  default: { border: '#94a3b8', bg: '#f8fafc', text: '#475569', icon: '−' }
};

const PipelineNode = ({ data }) => {
  const theme = statusConfig[data.status] || statusConfig.default;

  return (
    <div style={{
      background: '#ffffff',
      borderRadius: '12px',
      border: '1px solid #e2e8f0',
      borderTop: `5px solid ${theme.border}`,
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
      width: '240px',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      transition: 'all 0.2s ease-in-out',
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = 'translateY(-2px)';
      e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -2px rgba(0, 0, 0, 0.04)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)';
    }}>
      
      {/* Invisible target handle for clean routing */}
      <Handle type="target" position={Position.Left} style={{ opacity: 0 }} />
      
      <div style={{ padding: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <span style={{ fontSize: '16px', fontWeight: '700', color: '#1e293b' }}>
            {data.title}
          </span>
          <span style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '12px',
            fontWeight: '600',
            color: theme.text,
            background: theme.bg,
            padding: '4px 8px',
            borderRadius: '6px',
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}>
            <span>{theme.icon}</span> {data.status}
          </span>
        </div>
        
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '8px', 
          fontSize: '13px', 
          color: '#64748b',
          background: '#f8fafc',
          padding: '8px',
          borderRadius: '6px',
          border: '1px solid #f1f5f9'
        }}>
          <span style={{ fontSize: '14px' }}>⏱️</span>
          <span style={{ fontWeight: '500' }}>{data.duration} ms</span>
        </div>
      </div>

      {/* Invisible source handle for clean routing */}
      <Handle type="source" position={Position.Right} style={{ opacity: 0 }} />
    </div>
  );
};

export default PipelineNode;