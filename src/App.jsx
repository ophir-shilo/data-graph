import React, { useState, useEffect, useMemo } from 'react';
import ReactFlow, { 
  Background, 
  Controls, 
  MarkerType,
  useNodesState,
  useEdgesState
} from 'react-flow-renderer';
import PipelineNode from './PipelineNode';

// --- MOCK API SERVICE ---
const mockFetchPipelineData = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        nodes: [
          { id: "1", title: "source1", group: "sources", duration: 100, status: "success" },
          { id: "2", title: "extract1", group: "extracts", duration: 80, status: "success" },
          { id: "3", title: "process1", group: "processes", duration: 120, status: "success" },
          { id: "4", title: "process2", group: "processes", duration: 105, status: "success" },
          { id: "5", title: "dist1", group: "distributions", duration: 20, status: "success" },
          { id: "6", title: "dist2", group: "distributions", duration: 20, status: "success" },
          { id: "7", title: "dist3", group: "distributions", duration: 20, status: "failure" }
        ],
        edges: [
          { source: "1", target: "2", duration: 30 },
          { source: "2", target: "3", duration: 40 },
          { source: "2", target: "4", duration: 140 },
          { source: "3", target: "5", duration: 20 },
          { source: "4", target: "6", duration: 40 },
          { source: "4", target: "7", duration: 10 }
        ]
      });
    }, 500); 
  });
};

export default function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [loading, setLoading] = useState(true);

  const nodeTypes = useMemo(() => ({ pipelineNode: PipelineNode }), []);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const data = await mockFetchPipelineData();

      const uniqueGroups = [...new Set(data.nodes.map(n => n.group))];
      const columnSpacing = 280;
      const rowSpacing = 140;
      
      const groupXPositions = {};
      uniqueGroups.forEach((group, index) => {
        groupXPositions[group] = index * columnSpacing;
      });

      const yOffsets = {};

      const formattedNodes = data.nodes.map((node) => {
        const xPos = groupXPositions[node.group];
        const yPos = (yOffsets[node.group] || 0) * rowSpacing;
        
        yOffsets[node.group] = (yOffsets[node.group] || 0) + 1;

        return {
          id: node.id,
          type: 'pipelineNode',
          position: { x: xPos, y: yPos + 50 },
          data: {
            title: node.title,
            group: node.group,
            duration: node.duration,
            status: node.status
          }
        };
      });

      const formattedEdges = data.edges.map((edge) => ({
        id: `e${edge.source}-${edge.target}`,
        source: edge.source,
        target: edge.target,
        label: `${edge.duration}ms`,
        labelBgPadding: [8, 4],
        labelBgBorderRadius: 4,
        labelStyle: { fill: '#475569', fontWeight: 600, fontSize: 12 },
        style: { stroke: '#94a3b8', strokeWidth: 2 },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#94a3b8' },
        animated: true,
      }));

      setNodes(formattedNodes);
      setEdges(formattedEdges);
      setLoading(false);
    };

    loadData();
  }, [setNodes, setEdges]);

  if (loading) {
    return <div style={{ padding: '20px' }}>Loading Pipeline Data...</div>;
  }

  return (
    <div style={{ width: '100%', height: '100%', background: '#f8fafc' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
      >
        <Background color="#cbd5e1" gap={16} />
        <Controls />
      </ReactFlow>
    </div>
  );
}