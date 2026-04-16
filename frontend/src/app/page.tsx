'use client';

import { useEffect, useState, useRef } from 'react';
import { TopNavbar } from '@/components/dashboard/TopNavbar';
import { SpatialTopology, ActiveDrone } from '@/components/dashboard/SpatialTopology';
import { TimelinePanel, IncidentEvent } from '@/components/dashboard/TimelinePanel';
import { AiAnalysisPanel, IncidentAssessment } from '@/components/dashboard/AiAnalysisPanel';
import { mockData } from '@/lib/mockData';

export default function Dashboard() {
  const [events, setEvents] = useState<IncidentEvent[]>([]);
  const [zones, setZones] = useState<any[]>([]);
  const [paths, setPaths] = useState<any[]>([]);
  
  const [activeEventId, setActiveEventId] = useState<string | null>(null);
  const [hoveredEventId, setHoveredEventId] = useState<string | null>(null);

  const [activeDrone, setActiveDrone] = useState<ActiveDrone | null>(null);
  const [droneMissions, setDroneMissions] = useState<any[]>([]);
  const [assessments, setAssessments] = useState<IncidentAssessment[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setEvents(mockData.events as any);
      setZones(mockData.zones);
      setPaths(mockData.paths);
      setAssessments([
        {
          id: 'cluster_1',
          title: 'Coordinated Probe: Warehouse Sector',
          riskLevel: 'Critical',
          confidence: 85,
          reviewStatus: 'pending',
          hypothesis: 'Perimeter motion at Gate 3 strongly correlates with a subsequent failed physical access attempt at the Main Warehouse. The timespan (135 mins) matches foot-travel + concealment delays across the sector.',
          uncertainty: 'Drone thermal sweep of Gate 3 missed human heat signatures post-breach. Intrusions may be using thermal masking or hid immediately in the underground conduit access.',
          targetLocation: 'Main Warehouse',
          clusterEvents: ['evt_001', 'evt_003']
        },
        {
          id: 'cluster_2',
          title: 'Suspicious Parking Activity',
          riskLevel: 'Low',
          confidence: 95,
          reviewStatus: 'noise',
          hypothesis: 'Unrecognized vehicle parked at Parking Area (Cluster: evt_002). Correlated with authorized night shift cleaner schedule via HR API.',
          uncertainty: 'None. Verification via HR schedule completes the loop.',
          targetLocation: 'Parking Area',
          clusterEvents: ['evt_002']
        },
        {
          id: 'cluster_3',
          title: 'Employee Protocol Deviation',
          riskLevel: 'Medium',
          confidence: 70,
          reviewStatus: 'pending',
          hypothesis: 'Employee J. Miller (E-892) attempted access to Block C with an expired credential. Subsequent drone patrol caught thermal signature matching standard maintenance workflow patterns.',
          uncertainty: 'No confirmation if J. Miller successfully entered Block C. Perimeter door lock states not verified.',
          targetLocation: 'Block C',
          clusterEvents: ['evt_005', 'evt_006']
        }
      ]);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const handleUpdateAssessmentStatus = (id: string, newStatus: 'pending' | 'approved' | 'escalated' | 'noise') => {
    setAssessments(prev => prev.map(a => a.id === id ? { ...a, reviewStatus: newStatus } : a));
  };

  // Drone logic engine
  useEffect(() => {
    if (!activeDrone || activeDrone.status === 'completed') return;

    const interval = setInterval(() => {
      setActiveDrone(prev => {
        if (!prev) return null;
        let newProgress = prev.progress + 0.02; // Update rate

        let newStatus = prev.status;
        if (newProgress < 0.4) newStatus = 'en_route';
        else if (newProgress < 0.6) newStatus = 'investigating';
        else if (newProgress < 1.0) newStatus = 'returning';
        
        if (newProgress >= 1.0) {
          clearInterval(interval);
          handleDroneCompletion(prev);
          return { ...prev, progress: 1.0, status: 'completed' };
        }

        return { ...prev, progress: newProgress, status: newStatus };
      });
    }, 100);

    return () => clearInterval(interval);
  }, [activeDrone?.status]);

  const handleDroneCompletion = (drone: ActiveDrone) => {
    const findingResult = "Live thermal signature identified hiding behind server exhaust fans. Suspect confirmed on premises.";
    
    // Add mission to history
    const mission = {
      id: `msn_${Date.now()}`,
      time: new Date().toISOString(),
      destination: drone.targetName,
      result: findingResult,
      clusterId: drone.clusterId
    };
    setDroneMissions(prev => [mission, ...prev]);

    // Feed finding as new chronological event
    setEvents(prev => [...prev, {
      id: `evt_drn_${Date.now()}`,
      timestamp: new Date().toISOString(),
      category: 'drone_patrol',
      severity: 'critical',
      location: drone.targetName,
      description: findingResult,
      status: 'active',
      x: drone.targetX,
      y: drone.targetY
    }]);

    // AI Re-evaluation
    setAssessments(prev => prev.map(a => {
      if (a.id === drone.clusterId) {
        return {
          ...a,
          confidence: 99,
          hypothesis: a.hypothesis + `\n\nAI UPDATE: Drone verification confirms presence. Initial hypothesis accurate. Immediate physical intervention required.`,
          uncertainty: 'Resolved. Threat positively identified via drone optics.'
        };
      }
      return a;
    }));
  };

  const dispatchDrone = (clusterId: string, locationName: string) => {
    if (activeDrone && activeDrone.status !== 'completed') return; // One drone limit for demo

    const baseZone = zones.find(z => z.name === 'Drone Charging Station');
    const targetZone = zones.find(z => z.name === locationName || z.id === locationName);
    
    if (baseZone && targetZone) {
      setActiveDrone({
        id: `drn_${Date.now()}`,
        clusterId,
        targetName: targetZone.name,
        startX: baseZone.x + baseZone.width / 2,
        startY: baseZone.y + baseZone.height / 2,
        targetX: targetZone.x + targetZone.width / 2,
        targetY: targetZone.y + targetZone.height / 2,
        status: 'en_route',
        progress: 0
      });
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-slate-50 overflow-hidden">
      <TopNavbar />
      
      <main className="flex-1 w-full p-4 overflow-hidden box-border">
        <div className="grid grid-cols-12 gap-4 h-full">
          
          <div className="col-span-4 h-full">
            <SpatialTopology 
              zones={zones} 
              paths={paths}
              events={events}
              activeEventId={activeEventId}
              hoveredEventId={hoveredEventId}
              onEventClick={setActiveEventId}
              onEventHover={setHoveredEventId}
              activeDrone={activeDrone}
              droneMissions={droneMissions}
            />
          </div>

          <div className="col-span-4 h-full">
            <TimelinePanel 
              events={events}
              activeEventId={activeEventId}
              hoveredEventId={hoveredEventId}
              onEventClick={setActiveEventId}
              onEventHover={setHoveredEventId}
            />
          </div>

          <div className="col-span-4 h-full">
            <AiAnalysisPanel 
              assessments={assessments}
              onDispatchDrone={dispatchDrone}
              onUpdateStatus={handleUpdateAssessmentStatus}
              droneStatus={activeDrone?.status}
            />
          </div>

        </div>
      </main>
    </div>
  );
}


