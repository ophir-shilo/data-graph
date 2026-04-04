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

  const nodeTypes = useMemo(() => ({ 
    pipelineNode: PipelineNode 
  }), []);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const data = await mockFetchPipelineData();

      const generatedNodes = [];
      const uniqueGroups = [...new Set(data.nodes.map(n => n.group))];
      
      const columnSpacing = 360; 
      const rowSpacing = 160; 
      const groupWidth = 280;
      
      // Calculate max rows per group to set background heights
      const groupCounts = {};
      data.nodes.forEach(n => {
        groupCounts[n.group] = (groupCounts[n.group] || 0) + 1;
      });
      const maxNodesInAnyGroup = Math.max(...Object.values(groupCounts));
      const groupHeight = Math.max(400, (maxNodesInAnyGroup * rowSpacing) + 60);

      // 1. Create Group Background Nodes (The Swimlanes)
      uniqueGroups.forEach((group, index) => {
        generatedNodes.push({
          id: `group-${group}`,
          type: 'default',
          position: { x: index * columnSpacing, y: 0 },
          style: {
            width: groupWidth,
            height: groupHeight,
            backgroundColor: 'rgba(241, 245, 249, 0.4)', // Very light slate
            border: '2px dashed #cbd5e1',
            borderRadius: '16px',
            zIndex: -1 // Keep behind child nodes
          },
          data: { 
            // The label serves as the group header
            label: (
              <div style={{
                fontSize: '14px',
                fontWeight: '700',
                color: '#64748b',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                paddingTop: '16px',
                textAlign: 'center'
              }}>
                {group}
              </div>
            ) 
          },
          draggable: false,
          selectable: false,
        });
      });

      // 2. Create Child Components
      const yOffsets = {};
      data.nodes.forEach((node) => {
        const currentOffset = yOffsets[node.group] || 0;
        
        // Position is relative to the parent group now
        const xPos = 20; // 20px padding from left side of group
        const yPos = 80 + (currentOffset * rowSpacing); 
        
        yOffsets[node.group] = currentOffset + 1;

        generatedNodes.push({
          id: node.id,
          type: 'pipelineNode',
          parentNode: `group-${node.group}`, // Attach to group
          extent: 'parent',                  // Confine to group bounds
          position: { x: xPos, y: yPos },
          data: {
            title: node.title,
            duration: node.duration,
            status: node.status
          }
        });
      });

      // 3. Format Animated Edges
      const formattedEdges = data.edges.map((edge) => ({
        id: `e${edge.source}-${edge.target}`,
        source: edge.source,
        target: edge.target,
        // Removed smoothstep to allow default sweeping Bezier curves
        label: `${edge.duration} ms`,
        labelBgPadding: [8, 4],
        labelBgBorderRadius: 6,
        labelBgStyle: { fill: '#ffffff', fillOpacity: 0.9 },
        labelStyle: { fill: '#475569', fontWeight: 600, fontSize: 12 },
        style: { 
          stroke: '#94a3b8', 
          strokeWidth: 3, // Thicker lines
          opacity: 0.7 
        },
        markerEnd: { 
          type: MarkerType.ArrowClosed, 
          color: '#94a3b8',
          width: 20, // Slightly larger arrows
          height: 20
        },
        animated: true, // Animates dashed lines to show data flow
      }));

      setNodes(generatedNodes);
      setEdges(formattedEdges);
      setLoading(false);
    };

    loadData();
  }, [setNodes, setEdges]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontFamily: 'sans-serif', color: '#64748b' }}>
        Building Pipeline View...
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height: '100vh', background: '#fcfcfc' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        defaultZoom={0.8}
      >
        {/* Subtle dot background grid */}
        <Background variant="dots" gap={24} size={2} color="#cbd5e1" />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}