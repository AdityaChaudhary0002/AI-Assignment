import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Map, Activity, ShieldAlert, Car, Fingerprint, Crosshair, Navigation, History, Target } from 'lucide-react';
import { format } from 'date-fns';

export interface ActiveDrone {
  id: string;
  clusterId: string;
  targetName: string;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  status: 'en_route' | 'investigating' | 'returning' | 'completed';
  progress: number;
}

interface Zone {
  id: string; name: string; level: number; x: number; y: number; width: number; height: number; fill?: string; border?: string;
}

interface Path {
  id: string; name: string; path: string;
}

interface SpatialProps {
  zones: Zone[];
  paths: Path[];
  events: any[];
  activeEventId: string | null;
  hoveredEventId: string | null;
  onEventClick: (id: string | null) => void;
  onEventHover: (id: string | null) => void;
  activeDrone: ActiveDrone | null;
  droneMissions: any[];
}

export function SpatialTopology({ 
  zones, paths, events, activeEventId, hoveredEventId, onEventClick, onEventHover, activeDrone, droneMissions 
}: SpatialProps) {

  const getEventIcon = (category: string) => {
    switch(category) {
      case 'fence_alert': return <ShieldAlert className="w-4 h-4 text-white" />;
      case 'vehicle_detection': return <Car className="w-4 h-4 text-white" />;
      case 'badge_failure': return <Fingerprint className="w-4 h-4 text-white" />;
      case 'drone_patrol': return <Crosshair className="w-4 h-4 text-white" />;
      default: return <Activity className="w-4 h-4 text-white" />;
    }
  };

  const getEventColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-red-500 ring-red-500/30';
      case 'critical': return 'bg-amber-500 ring-amber-500/30';
      case 'medium': return 'bg-amber-400 ring-amber-400/30';
      case 'info': return 'bg-blue-500 ring-blue-500/30';
      default: return 'bg-slate-500 ring-slate-500/30';
    }
  };

  const calculateDronePosition = (drone: ActiveDrone) => {
    let x = drone.startX;
    let y = drone.startY;
    
    // progress map: 0-0.4 (outbound), 0.4-0.6 (hover/investigate), 0.6-1.0 (return)
    if (drone.progress < 0.4) {
      const p = drone.progress / 0.4;
      x = drone.startX + (drone.targetX - drone.startX) * p;
      y = drone.startY + (drone.targetY - drone.startY) * p;
    } else if (drone.progress >= 0.4 && drone.progress < 0.6) {
      x = drone.targetX;
      y = drone.targetY;
    } else {
      const p = (drone.progress - 0.6) / 0.4;
      x = drone.targetX + (drone.startX - drone.targetX) * p;
      y = drone.targetY + (drone.startY - drone.targetY) * p;
    }
    return { x, y };
  };

  return (
    <Card className="h-full border-slate-800 bg-slate-900/40 backdrop-blur flex flex-col overflow-hidden">
      <Tabs defaultValue="map" className="h-full flex flex-col">
        <CardHeader className="py-3 shrink-0 border-b border-slate-800/50">
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-base flex items-center gap-2 text-slate-200">
                <Map className="w-4 h-4 text-blue-400" />
                Schematic Site Map
              </CardTitle>
              <CardDescription>Industrial complex topology & routes</CardDescription>
            </div>
            
            <TabsList className="bg-slate-900/50 border border-slate-800 h-8">
              <TabsTrigger value="map" className="text-xs data-[state=active]:bg-slate-800">Live Map</TabsTrigger>
              <TabsTrigger value="missions" className="text-xs data-[state=active]:bg-slate-800 flex gap-2">
                Mission Log {droneMissions.length > 0 && <span className="bg-blue-600 text-[10px] w-4 h-4 rounded-full flex items-center justify-center text-white">{droneMissions.length}</span>}
              </TabsTrigger>
            </TabsList>
            
          </div>
        </CardHeader>

        <TabsContent value="map" className="flex-1 p-0 m-0 relative overflow-hidden flex flex-col data-[state=active]:flex">
          <CardContent className="flex-1 p-0 relative overflow-hidden flex flex-col">
            <div className="flex-1 relative bg-slate-950 w-full h-full min-h-[300px]">
              <div className="absolute inset-0 opacity-[0.03] select-none pointer-events-none" 
                  style={{ backgroundImage: 'linear-gradient(to right, #4f4f4f 1px, transparent 1px), linear-gradient(to bottom, #4f4f4f 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
              
              <svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid meet" className="w-full h-full absolute inset-0">
                {paths.map(p => (
                  <path 
                    key={p.id}
                    d={p.path}
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="2"
                    strokeDasharray="6 4"
                    className="opacity-40 animate-[dash_20s_linear_infinite]"
                  />
                ))}

                {zones.map(zone => (
                  <g key={zone.id} className="transition-all duration-300">
                    <rect
                      x={zone.x} y={zone.y} width={zone.width} height={zone.height}
                      fill={zone.fill || 'rgba(30, 41, 59, 0.4)'} stroke={zone.border || '#334155'}
                      strokeWidth="2" rx="4"
                    />
                    <text x={zone.x + 8} y={zone.y + 20} fill="#94a3b8" fontSize="12" fontFamily="monospace" className="pointer-events-none select-none">{zone.name}</text>
                  </g>
                ))}

                {/* Draw Live Drone Dispatch Route if Active */}
                {activeDrone && activeDrone.status !== 'completed' && (
                  <>
                    <path 
                      d={`M ${activeDrone.startX} ${activeDrone.startY} L ${activeDrone.targetX} ${activeDrone.targetY}`}
                      stroke="#818cf8" strokeWidth="2" strokeDasharray="4 4" className="opacity-50"
                    />
                    {(() => {
                      const pos = calculateDronePosition(activeDrone);
                      const isHovering = activeDrone.status === 'investigating';
                      return (
                        <g transform={`translate(${pos.x}, ${pos.y})`}>
                          {isHovering && <circle r="30" fill="none" stroke="#6366f1" strokeWidth="1" className="animate-ping opacity-75" />}
                          <circle r="16" fill="#312e81" stroke="#6366f1" strokeWidth="2" className="drop-shadow-lg" />
                          <circle r="4" fill="#818cf8" className="animate-pulse" />
                          <foreignObject x="-10" y="-10" width="20" height="20" className="pointer-events-none">
                            <Navigation className="w-full h-full text-white/90 drop-shadow-md" />
                          </foreignObject>
                          <rect x="-35" y="-35" width="70" height="15" rx="3" fill="#slate-900" className="fill-slate-900"/>
                          <text x="0" y="-24" fill="#a5b4fc" fontSize="10" textAnchor="middle" fontFamily="monospace" fontWeight="bold">UNIT-BETA</text>
                        </g>
                      )
                    })()}
                  </>
                )}

                {/* Events Render */}
                {events.filter(e => e.x && e.y).map(event => {
                  const isActive = activeEventId === event.id;
                  const isHovered = hoveredEventId === event.id;
                  const isHighlighted = isActive || isHovered;
                  const zIndex = isHighlighted ? 100 : 10;
                  const colorClass = getEventColor(event.severity);

                  return (
                    <g 
                      key={event.id}
                      transform={`translate(${event.x}, ${event.y}) ${isHighlighted ? 'scale(1.2)' : 'scale(1)'}`}
                      className="transition-transform duration-300 cursor-pointer origin-center"
                      onClick={() => onEventClick(isActive ? null : event.id)}
                      onMouseEnter={() => onEventHover(event.id)}
                      onMouseLeave={() => onEventHover(null)}
                      style={{ zIndex }}
                    >
                      {isHighlighted && <circle r="24" className="fill-current opacity-20 animate-pulse text-white pointer-events-none" />}
                      <circle r="14" className="fill-current text-slate-900 pointer-events-none" />
                      <circle r="12" className={`pointer-events-none ${isActive ? 'fill-blue-600' : isHovered ? 'fill-blue-500' : 'fill-slate-700'}`} />
                      <circle r="5" cx="10" cy="-10" className={`pointer-events-none ${colorClass.split(' ')[0]}`} />
                      <foreignObject x="-10" y="-10" width="20" height="20" className="pointer-events-none flex items-center justify-center">
                        <div className="w-full h-full flex items-center justify-center">{getEventIcon(event.category)}</div>
                      </foreignObject>
                    </g>
                  );
                })}
              </svg>
            </div>
            <CardFooter className="py-2.5 px-4 border-t border-slate-800/50 bg-slate-900/50 shrink-0">
              <div className="w-full flex items-center justify-between text-xs text-slate-400">
                <span className="font-mono">RIDGEWAY_OS</span>
                <div className="flex gap-3 items-center">
                  <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded bg-amber-500" /> Event</span>
                  <span className="flex items-center gap-1.5 border-t-2 border-dashed border-indigo-500 w-8 h-2 ml-1 opacity-75" /> Drone Route
                  {activeDrone && activeDrone.status !== 'completed' && <Badge variant="secondary" className="bg-indigo-950 text-indigo-400 ml-2 animate-pulse rounded-md px-2 py-0">UAV ACTIVE</Badge>}
                </div>
              </div>
            </CardFooter>
          </CardContent>
        </TabsContent>

        <TabsContent value="missions" className="flex-1 p-0 m-0 overflow-hidden flex flex-col data-[state=active]:flex">
          <CardContent className="flex-1 p-0 overflow-hidden">
             {droneMissions.length === 0 ? (
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-500">
                  <History className="w-8 h-8 mb-3 opacity-20" />
                  <p className="text-sm">No drone missions dispatched this shift.</p>
                </div>
             ) : (
                <ScrollArea className="h-full px-4 py-2">
                  <div className="space-y-3 pt-2">
                    {droneMissions.map(m => (
                      <div key={m.id} className="bg-slate-900 border border-slate-800 rounded-md p-3">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="text-sm font-medium text-slate-200 flex items-center gap-2"><Target className="w-4 h-4 text-indigo-400"/> {m.destination}</h4>
                          <span className="text-[10px] text-slate-500 font-mono">{format(new Date(m.time), 'HH:mm:ss')}</span>
                        </div>
                        <Badge variant="outline" className="mb-2 bg-emerald-950/30 text-emerald-400 border-emerald-500/20 text-[10px]">Mission Complete</Badge>
                        <p className="text-xs text-slate-400 bg-slate-950/50 p-2 rounded">{m.result}</p>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
             )}
          </CardContent>
        </TabsContent>
      </Tabs>
    </Card>
  );
}
