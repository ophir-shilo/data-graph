import React, { useState, useEffect, useMemo } from 'react';
import ReactFlow, { 
  Background, 
  Controls, 
  MarkerType,
  useNodesState,
  useEdgesState
} from 'react-flow-renderer';
import PipelineNode from './PipelineNode';
import GroupHeaderNode from './GroupHeaderNode';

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

  // Register both custom nodes
  const nodeTypes = useMemo(() => ({ 
    pipelineNode: PipelineNode,
    groupHeader: GroupHeaderNode
  }), []);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const data = await mockFetchPipelineData();

      const uniqueGroups = [...new Set(data.nodes.map(n => n.group))];
      const columnSpacing = 320; // Increased spacing for wider modern cards
      const rowSpacing = 140;
      
      const groupXPositions = {};
      const generatedNodes = [];

      // 1. Create Header Nodes
      uniqueGroups.forEach((group, index) => {
        const xPos = index * columnSpacing;
        groupXPositions[group] = xPos;
        
        generatedNodes.push({
          id: `header-${group}`,
          type: 'groupHeader',
          position: { x: xPos, y: 0 },
          data: { label: group },
          draggable: false,   // Lock headers in place
          selectable: false,
        });
      });

      // 2. Create Pipeline Nodes
      const yOffsets = {};
      data.nodes.forEach((node) => {
        const xPos = groupXPositions[node.group];
        // Start nodes at y=80 (below the header)
        const yPos = 80 + ((yOffsets[node.group] || 0) * rowSpacing);
        
        yOffsets[node.group] = (yOffsets[node.group] || 0) + 1;

        generatedNodes.push({
          id: node.id,
          type: 'pipelineNode',
          position: { x: xPos, y: yPos },
          data: {
            title: node.title,
            duration: node.duration,
            status: node.status
          }
        });
      });

      // 3. Format Edges
      const formattedEdges = data.edges.map((edge) => ({
        id: `e${edge.source}-${edge.target}`,
        source: edge.source,
        target: edge.target,
        // REMOVED: type: 'smoothstep' 
        // By leaving type undefined, it defaults to a Bezier curve which naturally separates overlapping paths
        label: `${edge.duration} ms`,
        labelBgPadding: [8, 4],
        labelBgBorderRadius: 6,
        labelBgStyle: { fill: '#ffffff', fillOpacity: 0.9 }, // Increased opacity to hide lines behind text better
        labelStyle: { fill: '#64748b', fontWeight: 600, fontSize: 11, fontFamily: 'sans-serif' },
        style: { stroke: '#cbd5e1', strokeWidth: 2 },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#cbd5e1' },
        animated: true,
      }));

      setNodes(generatedNodes);
      setEdges(formattedEdges);
      setLoading(false);
    };

    loadData();
  }, [setNodes, setEdges]);

  if (loading) {
    return <div style={{ padding: '20px', fontFamily: 'sans-serif', color: '#64748b' }}>Loading Pipeline Map...</div>;
  }

  return (
    <div style={{ width: '100%', height: '100%', background: '#fafaf9' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.15 }}
      >
        {/* Switched to a subtle dotted background */}
        <Background color="#cbd5e1" variant="dots" gap={20} size={1} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}