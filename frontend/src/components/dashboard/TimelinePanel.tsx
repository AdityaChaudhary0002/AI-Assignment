import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Clock, Filter, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

export interface IncidentEvent {
  id: string;
  timestamp: string;
  category: string;
  severity: string;
  location: string;
  description: string;
  status: string;
  x: number;
  y: number;
}

const severityConfig: Record<string, { color: string; badge: string; dot: string; glow?: string }> = {
  high: { color: 'border-red-500/20 hover:border-red-500/50', badge: 'text-red-400 border-red-500/30 bg-red-500/10', dot: 'bg-red-500' },
  medium: { color: 'border-amber-500/20 hover:border-amber-500/50', badge: 'text-amber-400 border-amber-500/30 bg-amber-500/10', dot: 'bg-amber-500' },
  critical: { color: 'border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.05)] bg-amber-950/20', badge: 'text-amber-400 border-amber-500/50 bg-amber-500/10', dot: 'bg-amber-500 animate-pulse' },
  info: { color: 'border-slate-800 hover:border-blue-500/30', badge: 'text-blue-400 border-blue-500/30 bg-blue-500/10', dot: 'bg-blue-500' },
};

interface TimelineProps {
  events: IncidentEvent[];
  activeEventId: string | null;
  hoveredEventId: string | null;
  onEventClick: (id: string | null) => void;
  onEventHover: (id: string | null) => void;
}

export function TimelinePanel({ events, activeEventId, hoveredEventId, onEventClick, onEventHover }: TimelineProps) {
  const [filter, setFilter] = useState<string>('All');

  const filteredEvents = events
    .filter(e => filter === 'All' || filter.toLowerCase() === e.severity.toLowerCase())
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()); // descending by default usually looks better, but keeping ascending if requested. Let's stick to original chron ordering for timeline logic. 

  // Sorting strictly chronological
  filteredEvents.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  return (
    <Card className="h-full border-slate-800 bg-slate-900/40 backdrop-blur flex flex-col overflow-hidden">
      <CardHeader className="py-3 border-b border-slate-800/50 shrink-0">
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-base flex items-center gap-2 text-slate-200">
              <Clock className="w-4 h-4 text-emerald-400" />
              Chronological Security Log
            </CardTitle>
            <CardDescription className="mt-1">Overnight shift chronological ingestion</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <select 
              className="bg-slate-950 border border-slate-800 text-slate-300 text-xs rounded-md px-2 py-1 outline-none appearance-none cursor-pointer hover:border-slate-700"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="All">All Severities</option>
              <option value="Critical">Critical Only</option>
              <option value="High">High Only</option>
              <option value="Medium">Medium Only</option>
              <option value="Info">Info Only</option>
            </select>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-0 overflow-hidden">
        <ScrollArea className="h-full">
          {filteredEvents.length === 0 ? (
            <div className="w-full flex-col h-48 flex items-center justify-center text-slate-500">
              <AlertCircle className="w-8 h-8 mb-2 opacity-30" />
              <p className="text-sm">No events match the current filter.</p>
            </div>
          ) : (
            <div className="p-5 space-y-5">
              {filteredEvents.map((event) => {
                const severityDetails = severityConfig[event.severity] || severityConfig['info'];
                const isActive = activeEventId === event.id;
                const isHovered = hoveredEventId === event.id;
                const isHighlighted = isActive || isHovered;
                
                const bgClass = isActive ? 'bg-slate-800/90' : isHovered ? 'bg-slate-800/60' : 'bg-slate-900/40';
                const ringClass = isHighlighted ? 'ring-slate-500 scale-125' : 'ring-slate-900';
                const borderClass = isActive ? 'border-purple-500/50' : severityDetails.color;

                return (
                  <div 
                    key={event.id} 
                    className="relative pl-6 before:absolute before:left-2.5 before:top-2 before:bottom-[-26px] before:w-px before:bg-slate-800 last:before:hidden cursor-pointer group"
                    onClick={() => onEventClick(isActive ? null : event.id)}
                    onMouseEnter={() => onEventHover(event.id)}
                    onMouseLeave={() => onEventHover(null)}
                  >
                    <div className={`absolute left-[5px] top-2 w-2.5 h-2.5 rounded-full ring-4 transition-all duration-300 z-10 ${severityDetails.dot} ${ringClass}`} />
                    <div className={`${bgClass} border p-3.5 rounded-lg transition-all duration-300 ${borderClass} group-hover:shadow-md`}>
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="text-xs font-mono text-slate-400">
                          {format(new Date(event.timestamp), 'HH:mm:ss')}
                        </span>
                        <Badge variant="outline" className={`text-[10px] uppercase font-semibold tracking-wider px-1.5 py-0 ${severityDetails.badge}`}>
                          {event.severity}
                        </Badge>
                      </div>
                      <h4 className="text-sm font-medium text-slate-200 capitalize tracking-tight">
                        {event.category.replace('_', ' ')}
                      </h4>
                      <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                        <span className="text-slate-300 font-medium mr-1">{event.location}</span> 
                        &middot; {event.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

