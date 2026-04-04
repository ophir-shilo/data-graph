import React from 'react';
import { Handle, Position } from 'react-flow-renderer';

const statusConfig = {
  success: { color: '#10b981', bg: '#d1fae5', text: '#065f46' }, // Emerald
  failure: { color: '#ef4444', bg: '#fee2e2', text: '#991b1b' }, // Red
  running: { color: '#3b82f6', bg: '#dbeafe', text: '#1e40af' }, // Blue
  default: { color: '#94a3b8', bg: '#f1f5f9', text: '#475569' }  // Slate
};

const PipelineNode = ({ data }) => {
  const theme = statusConfig[data.status] || statusConfig.default;

  return (
    <div style={{
      background: '#ffffff',
      borderRadius: '12px',
      // Thicker accent on the left, subtle borders elsewhere
      borderLeft: `6px solid ${theme.color}`,
      borderTop: '1px solid #e2e8f0',
      borderRight: '1px solid #e2e8f0',
      borderBottom: '1px solid #e2e8f0',
      // Modern soft shadow
      boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.05), 0 4px 6px -4px rgb(0 0 0 / 0.05)',
      padding: '16px',
      minWidth: '220px',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      cursor: 'pointer'
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = 'translateY(-2px)';
      e.currentTarget.style.boxShadow = '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = '0 10px 15px -3px rgb(0 0 0 / 0.05), 0 4px 6px -4px rgb(0 0 0 / 0.05)';
    }}>
      
      {/* Subtle incoming handle */}
      <Handle type="target" position={Position.Left} style={{ background: '#94a3b8', width: '8px', height: '8px', border: 'none', left: '-7px' }} />
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
        <div style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a' }}>
          {data.title}
        </div>
        {/* Modern Status Pill */}
        <div style={{
          fontSize: '11px',
          fontWeight: '600',
          color: theme.text,
          background: theme.bg,
          padding: '4px 10px',
          borderRadius: '9999px', // Fully rounded pill
          textTransform: 'capitalize'
        }}>
          {data.status}
        </div>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#64748b', fontWeight: '500' }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <polyline points="12 6 12 12 16 14"></polyline>
        </svg>
        {data.duration} ms
      </div>

      {/* Subtle outgoing handle */}
      <Handle type="source" position={Position.Right} style={{ background: '#94a3b8', width: '8px', height: '8px', border: 'none', right: '-4px' }} />
    </div>
  );
};

export default PipelineNode;