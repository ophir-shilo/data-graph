import React from 'react';

const GroupHeaderNode = ({ data }) => {
  return (
    <div style={{
      width: '220px',
      textAlign: 'center',
      fontSize: '13px',
      fontWeight: '700',
      color: '#64748b', // Slate-500
      textTransform: 'uppercase',
      letterSpacing: '0.1em',
      paddingBottom: '12px',
      borderBottom: '2px dashed #cbd5e1', // Slate-300
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      {data.label}
    </div>
  );
};

export default GroupHeaderNode;