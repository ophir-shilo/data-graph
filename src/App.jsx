import React, { useState, useEffect, useMemo, useCallback } from 'react';
import ReactFlow, { 
  Background, 
  Controls, 
  MiniMap,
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
          { id: "1", title: "source1", group: "sources", duration: 100, status: "success", logs: "Connecting to database...\nConnection established.\nExtracting 1.2M rows." },
          { id: "2", title: "extract1", group: "extracts", duration: 80, status: "success", logs: "Parsing JSON payloads...\nValidating schema...\nSchema valid." },
          { id: "3", title: "process1", group: "processes", duration: 120, status: "success", logs: "Running transformations...\nApplying ML models...\nCompleted." },
          { id: "4", title: "process2", group: "processes", duration: 105, status: "success", logs: "Aggregating metrics...\nGrouping by user_id...\nDone." },
          { id: "5", title: "dist1", group: "distributions", duration: 20, status: "success", logs: "Pushing to S3 bucket...\nSuccess." },
          { id: "6", title: "dist2", group: "distributions", duration: 20, status: "success", logs: "Updating Redis cache...\nSuccess." },
          { id: "7", title: "dist3", group: "distributions", duration: 20, status: "failure", logs: "Attempting to push to API...\nERROR: 503 Service Unavailable.\nRetrying (1/3)...\nFailed." }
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
  
  // New state for the details drawer
  const [selectedNodeData, setSelectedNodeData] = useState(null);

  const nodeTypes = useMemo(() => ({ pipelineNode: PipelineNode }), []);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const data = await mockFetchPipelineData();

      const generatedNodes = [];
      const uniqueGroups = [...new Set(data.nodes.map(n => n.group))];
      
      const columnSpacing = 380; 
      const rowSpacing = 160; 
      const groupWidth = 300;
      
      const groupCounts = {};
      data.nodes.forEach(n => { groupCounts[n.group] = (groupCounts[n.group] || 0) + 1; });
      const maxNodesInAnyGroup = Math.max(...Object.values(groupCounts));
      const groupHeight = Math.max(400, (maxNodesInAnyGroup * rowSpacing) + 60);

      // 1. Dark Glassy Swimlanes
      uniqueGroups.forEach((group, index) => {
        generatedNodes.push({
          id: `group-${group}`,
          type: 'default',
          position: { x: index * columnSpacing, y: 0 },
          style: {
            width: groupWidth,
            height: groupHeight,
            backgroundColor: 'rgba(15, 23, 42, 0.4)', // Very dark slate
            border: '1px solid rgba(56, 189, 248, 0.1)', // Subtle blue border
            borderRadius: '24px',
            zIndex: -1 
          },
          data: { 
            label: (
              <div style={{
                fontSize: '14px', fontWeight: '800', color: '#38bdf8', // Neon blue
                textTransform: 'uppercase', letterSpacing: '0.2em', paddingTop: '20px', textAlign: 'center'
              }}>
                {group}
              </div>
            ) 
          },
          draggable: false, selectable: false,
        });
      });

      const yOffsets = {};
      data.nodes.forEach((node) => {
        const currentOffset = yOffsets[node.group] || 0;
        const xPos = 30; 
        const yPos = 90 + (currentOffset * rowSpacing); 
        yOffsets[node.group] = currentOffset + 1;

        generatedNodes.push({
          id: node.id,
          type: 'pipelineNode',
          parentNode: `group-${node.group}`, 
          extent: 'parent',
          position: { x: xPos, y: yPos },
          data: { ...node } // Pass all data including logs
        });
      });

      // Glowing Animated Edges
      const formattedEdges = data.edges.map((edge) => ({
        id: `e${edge.source}-${edge.target}`,
        source: edge.source,
        target: edge.target,
        label: `${edge.duration} ms`,
        labelBgPadding: [6, 10],
        labelBgBorderRadius: 20,
        labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9, stroke: '#334155', strokeWidth: 1 },
        labelStyle: { fill: '#38bdf8', fontWeight: 600, fontSize: 11, letterSpacing: '1px' },
        style: { stroke: '#38bdf8', strokeWidth: 3, opacity: 0.6, filter: 'drop-shadow(0 0 5px rgba(56, 189, 248, 0.5))' }, // Glow effect
        markerEnd: { type: MarkerType.ArrowClosed, color: '#38bdf8' },
        animated: true, 
      }));

      setNodes(generatedNodes);
      setEdges(formattedEdges);
      setLoading(false);
    };

    loadData();
  }, [setNodes, setEdges]);

  const onNodeClick = useCallback((event, node) => {
    if (node.type === 'pipelineNode') {
      setSelectedNodeData(node.data);
    }
  }, []);

  const closeDrawer = () => setSelectedNodeData(null);

  if (loading) return <div style={{ height: '100vh', background: '#020617', color: '#38bdf8', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '20px', fontFamily: 'sans-serif' }}>Initializing Data Core...</div>;

  return (
    <div style={{ width: '100%', height: '100vh', background: '#020617', position: 'relative', overflow: 'hidden' }}>
      
      {/* HEADER */}
      <div style={{ position: 'absolute', top: 20, left: 20, zIndex: 10, color: '#fff', fontFamily: 'sans-serif' }}>
        <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '800', letterSpacing: '1px' }}>Pipeline <span style={{ color: '#38bdf8' }}>Telemetry</span></h1>
        <p style={{ margin: 0, color: '#64748b', fontSize: '14px', marginTop: '4px' }}>Real-time execution path and latency tracking</p>
      </div>

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        theme="dark"
      >
        <Background variant="cross" gap={30} size={2} color="#1e293b" />
        <Controls style={{ background: '#1e293b', border: 'none', fill: '#fff' }} />
        {/* ADD MINIMAP */}
        <MiniMap 
          style={{ background: '#0f172a', border: '1px solid #334155', borderRadius: '12px' }}
          nodeColor={(n) => {
            if (n.type === 'default') return '#1e293b';
            if (n.data?.status === 'failure') return '#ef4444';
            return '#10b981';
          }}
          maskColor="rgba(2, 6, 23, 0.8)"
        />
      </ReactFlow>

      {/* SLIDE-OUT DETAILS DRAWER */}
      <div style={{
        position: 'absolute',
        top: 0,
        right: selectedNodeData ? '0' : '-450px',
        width: '400px',
        height: '100vh',
        background: 'rgba(15, 23, 42, 0.85)',
        backdropFilter: 'blur(20px)',
        borderLeft: '1px solid rgba(255,255,255,0.1)',
        boxShadow: '-10px 0 30px rgba(0,0,0,0.5)',
        transition: 'right 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        zIndex: 50,
        color: '#fff',
        fontFamily: 'sans-serif',
        padding: '30px',
        boxSizing: 'border-box'
      }}>
        {selectedNodeData && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '20px', marginBottom: '20px' }}>
              <h2 style={{ margin: 0 }}>{selectedNodeData.title}</h2>
              <button onClick={closeDrawer} style={{ background: 'transparent', border: 'none', color: '#94a3b8', fontSize: '24px', cursor: 'pointer' }}>×</button>
            </div>
            
            <div style={{ marginBottom: '24px' }}>
              <div style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Status</div>
              <div style={{ display: 'inline-block', background: selectedNodeData.status === 'failure' ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.2)', color: selectedNodeData.status === 'failure' ? '#ef4444' : '#10b981', padding: '6px 12px', borderRadius: '4px', fontWeight: 'bold', textTransform: 'uppercase' }}>
                {selectedNodeData.status}
              </div>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <div style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Execution Time</div>
              <div style={{ fontSize: '24px', color: '#38bdf8', fontWeight: 'bold' }}>{selectedNodeData.duration} ms</div>
            </div>

            <div>
              <div style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Live Output Logs</div>
              <pre style={{
                background: '#020617',
                padding: '16px',
                borderRadius: '8px',
                border: '1px solid #1e293b',
                color: '#a3e635', // Hacker green
                fontSize: '13px',
                whiteSpace: 'pre-wrap',
                fontFamily: 'monospace',
                lineHeight: '1.5'
              }}>
                {selectedNodeData.logs || "No logs available."}
              </pre>
            </div>
          </>
        )}
      </div>

    </div>
  );
}