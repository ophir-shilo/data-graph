import React from 'react';
import { Handle, Position } from 'react-flow-renderer';

const statusColors = {
  success: '#10b981', // Emerald green
  failure: '#ef4444', // Red
  running: '#3b82f6', // Blue
  default: '#94a3b8'  // Slate
};

const PipelineNode = ({ data }) => {
  const color = statusColors[data.status] || statusColors.default;

  return (
    <div style={{
      background: '#ffffff',
      padding: '16px',
      borderRadius: '8px',
      border: `2px solid ${color}`,
      boxShadow: `0 4px 6px -1px ${color}33`,
      minWidth: '160px'
    }}>
      <Handle type="target" position={Position.Left} style={{ background: '#555' }} />
      
      <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '4px' }}>
        {data.group}
      </div>
      <div style={{ fontSize: '16px', fontWeight: '600', color: '#0f172a', marginBottom: '8px' }}>
        {data.title}
      </div>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: '12px', color: '#475569', display: 'flex', alignItems: 'center' }}>
          ⏱️ {data.duration}ms
        </div>
        <div style={{
          fontSize: '10px',
          fontWeight: 'bold',
          color: color,
          textTransform: 'uppercase',
          background: `${color}1A`,
          padding: '2px 6px',
          borderRadius: '4px'
        }}>
          {data.status}
        </div>
      </div>

      <Handle type="source" position={Position.Right} style={{ background: '#555' }} />
    </div>
  );
};

export default PipelineNode;