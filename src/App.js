import React, { useState, useEffect } from 'react';
import ReactFlow from 'reactflow';
import 'reactflow/dist/style.css';

// Mock function to simulate HTTP call for graph data
const fetchGraphData = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        nodes: [
          { id: '1', position: { x: 0, y: 0 }, data: { label: 'Node 1' } },
          { id: '2', position: { x: 200, y: 100 }, data: { label: 'Node 2' } },
          { id: '3', position: { x: 400, y: 200 }, data: { label: 'Node 3' } },
        ],
        edges: [
          { id: 'e1-2', source: '1', target: '2' },
          { id: 'e2-3', source: '2', target: '3' }
        ]
      });
    }, 1000); // Simulate network delay
  });
};

export default function App() {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);

  useEffect(() => {
    fetchGraphData().then(data => {
      setNodes(data.nodes);
      setEdges(data.edges);
    });
  }, []);

  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <ReactFlow nodes={nodes} edges={edges} />
    </div>
  );
}