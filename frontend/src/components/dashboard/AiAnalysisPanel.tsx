'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { BrainCircuit, CheckCircle2, ChevronDown, ChevronUp, Loader2, Sparkles, Terminal, ShieldAlert, AlertTriangle, Fingerprint, FileText, Crosshair, HelpCircle, EyeOff, ShieldCheck } from 'lucide-react';

export interface IncidentAssessment {
  id: string;
  title: string;
  riskLevel: 'Critical' | 'High' | 'Medium' | 'Low' | 'Info';
  confidence: number;
  reviewStatus: 'pending' | 'approved' | 'escalated' | 'noise';
  hypothesis: string;
  uncertainty: string;
  targetLocation: string;
  clusterEvents: string[];
}

interface AiAnalysisProps {
  assessments: IncidentAssessment[];
  onDispatchDrone: (clusterId: string, location: string) => void;
  onUpdateStatus: (id: string, status: 'pending' | 'approved' | 'escalated' | 'noise') => void;
  droneStatus?: 'en_route' | 'investigating' | 'returning' | 'completed';
}

const AGENT_STEPS = [
  { id: 's1', text: 'Analyzing event clusters...', duration: 1500 },
  { id: 's2', text: 'Checking nearby related incidents...', duration: 2000, toolCall: { name: 'getNearbyEvents', args: '{ location: "Gate 3", radius: "500m" }', result: 'Found 1 related event: evt_003 (Main Warehouse)' }},
  { id: 's3', text: 'Querying drone patrol logs...', duration: 1800, toolCall: { name: 'getDronePatrolLogs', args: '{ area: "Gate 3", timeframe: "01:00Z-03:00Z" }', result: 'No human heat signatures. Wildlife tracked at 02:45Z.' }},
  { id: 's4', text: 'Reviewing badge access records...', duration: 2000, toolCall: { name: 'getBadgeAccessLogs', args: '{ location: "Main Warehouse" }', result: 'Badge B-4421 denied. Status: Inactive.' }},
  { id: 's5', text: 'Correlating temporal + spatial proximity...', duration: 2200 },
  { id: 's6', text: 'Drafting structured operational assessments...', duration: 1500 }
];

export function AiAnalysisPanel({ assessments, onDispatchDrone, onUpdateStatus, droneStatus }: AiAnalysisProps) {
  const [status, setStatus] = useState<'running' | 'complete'>('running');
  const [visibleSteps, setVisibleSteps] = useState<string[]>([]);
  const [expandedTools, setExpandedTools] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let cumulativeDelay = 0;
    
    AGENT_STEPS.forEach((step, index) => {
      cumulativeDelay += step.duration;
      setTimeout(() => {
        setVisibleSteps(prev => [...prev, step.id]);
        if (index === AGENT_STEPS.length - 1) {
          setTimeout(() => setStatus('complete'), 1000);
        }
      }, cumulativeDelay);
    });
  }, []);

  const toggleTool = (id: string) => setExpandedTools(prev => ({ ...prev, [id]: !prev[id] }));

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'Critical': return 'bg-red-500/10 text-red-400 border-red-500/20';
      case 'High': return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
      case 'Medium': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      default: return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  const getConfidenceColor = (conf: number) => {
    if (conf >= 90) return 'text-emerald-400 bg-emerald-950/30';
    if (conf >= 75) return 'text-indigo-300 bg-indigo-950/30';
    return 'text-amber-400 bg-amber-950/30';
  };

  return (
    <Card className="h-full border-slate-800 bg-slate-900/40 backdrop-blur flex flex-col overflow-hidden shadow-2xl relative">
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      
      {/* Header */}
      <CardHeader className="py-4 border-b border-slate-800/50 shrink-0 relative z-10 bg-slate-950/40">
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-base flex items-center gap-2 text-indigo-300">
              <BrainCircuit className="w-4 h-4 text-indigo-400" />
              Autonomous Threat Analysis
            </CardTitle>
            <CardDescription className="flex items-center gap-2 mt-1">
              {status === 'running' ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                  <span className="text-indigo-300/80">Agent actively analyzing overnight vectors...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400/80">Investigation complete. Processing {assessments.length} clusters.</span>
                </>
              )}
            </CardDescription>
          </div>
          
          <div className="flex flex-col items-end gap-1.5">
            <Badge variant="outline" className={`bg-slate-950/50 ${status === 'running' ? 'border-indigo-500/30 text-indigo-400' : 'border-emerald-500/30 text-emerald-400 bg-emerald-950/20'}`}>
              {status === 'running' ? 'Processing' : 'Awaiting Review'}
            </Badge>
            {status === 'complete' && (
              <span className="text-[10px] text-slate-500 font-mono">
                {assessments.filter(a => a.reviewStatus !== 'pending').length} / {assessments.length} Reviewed
              </span>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 p-0 overflow-hidden relative z-10 flex flex-col">
        <ScrollArea className="flex-1 h-full custom-scrollbar">
          <div className="p-5 space-y-6">
            
            {/* Reasoning Timeline */}
            <div className="space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <Terminal className="w-3.5 h-3.5" /> Logical Trace Flow
              </h3>
              
              <div className="space-y-3">
                {AGENT_STEPS.map((step) => {
                  const isVisible = visibleSteps.includes(step.id);
                  if (!isVisible) return null;
                  
                  return (
                    <div key={step.id} className="animate-in fade-in slide-in-from-left-4 duration-500">
                      <div className="flex items-start gap-3">
                        <div className="mt-1">
                          {status === 'running' && visibleSteps[visibleSteps.length - 1] === step.id ? (
                            <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse ring-4 ring-indigo-500/20" />
                          ) : (
                            <div className="w-1.5 h-1.5 rounded-full bg-slate-600" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className={`text-sm ${status === 'running' && visibleSteps[visibleSteps.length - 1] === step.id ? 'text-indigo-200' : 'text-slate-400'}`}>
                            {step.text}
                          </p>
                          
                          {/* Tool Usage Expansion */}
                          {step.toolCall && (
                            <div className="mt-2 border border-slate-700/50 rounded-md bg-slate-950/50 overflow-hidden">
                              <button 
                                onClick={() => toggleTool(step.id)}
                                className="w-full px-3 py-2 flex items-center justify-between text-xs hover:bg-slate-800/50 transition-colors text-left"
                              >
                                <div className="flex items-center gap-2">
                                  <FileText className="w-3 h-3 text-slate-500" />
                                  <span className="font-mono text-indigo-300">call: {step.toolCall.name}()</span>
                                </div>
                                {expandedTools[step.id] ? <ChevronUp className="w-3 h-3 text-slate-500" /> : <ChevronDown className="w-3 h-3 text-slate-500" />}
                              </button>
                              
                              {expandedTools[step.id] && (
                                <div className="p-3 border-t border-slate-800 bg-slate-900 font-mono text-[10px] space-y-2 relative">
                                  <div className="absolute left-2 top-2 bottom-2 w-0.5 bg-slate-800" />
                                  <div className="pl-3">
                                    <span className="text-slate-500">&gt; parameters: </span>
                                    <span className="text-emerald-400/90">{step.toolCall.args}</span>
                                  </div>
                                  <div className="pl-3">
                                    <span className="text-slate-500">&gt; return: </span>
                                    <span className="text-slate-300">{step.toolCall.result}</span>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <Separator className="bg-slate-800/50" />

            {/* Assessment Cards */}
            {status === 'complete' && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 space-y-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 flex justify-between items-center">
                  <span>Incident Cluster Briefs</span>
                </h3>
                
                {assessments.map(assessment => {
                  const isReviewed = assessment.reviewStatus !== 'pending';

                  return (
                    <div key={assessment.id} className={`border rounded-lg p-0 overflow-hidden shadow-sm transition-all duration-300 ${isReviewed ? 'bg-slate-900/50 border-slate-800 opacity-60 hover:opacity-100' : 'bg-slate-900 border-indigo-500/20 shadow-[0_0_20px_rgba(99,102,241,0.05)]'}`}>
                      
                      <div className="p-4 border-b border-slate-800 bg-slate-950/30">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="text-slate-100 font-medium text-sm flex items-center gap-2">
                            {assessment.riskLevel === 'Critical' ? <AlertTriangle className="w-4 h-4 text-red-500" /> : <AlertTriangle className="w-4 h-4 text-amber-500" />}
                            {assessment.title}
                          </h4>
                          <div className="flex gap-2">
                            {assessment.reviewStatus === 'approved' && <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30 text-[10px] uppercase">Approved</Badge>}
                            {assessment.reviewStatus === 'escalated' && <Badge variant="outline" className="bg-red-500/10 text-red-400 border-red-500/30 text-[10px] uppercase animate-pulse">Escalated</Badge>}
                            {assessment.reviewStatus === 'noise' && <Badge variant="outline" className="bg-slate-800 text-slate-500 border-slate-700 text-[10px] uppercase">Marked Noise</Badge>}
                            
                            <Badge variant="outline" className={`text-[10px] ${getRiskColor(assessment.riskLevel)}`}>{assessment.riskLevel} Risk</Badge>
                          </div>
                        </div>
                        <p className="text-xs text-slate-500 font-mono flex items-center justify-between">
                          <span>Cluster: {assessment.clusterEvents.join(' + ')}</span>
                          
                          {/* Explainability Trust Indicator */}
                          <span className={`px-2 py-0.5 rounded-full flex gap-1.5 items-center ${getConfidenceColor(assessment.confidence)}`}>
                            <BrainCircuit className="w-3 h-3" /> {assessment.confidence}% AI Confidence
                          </span>
                        </p>
                        
                        {/* Confidence Bar */}
                        <div className="w-full bg-slate-800 h-1.5 mt-3 rounded-full overflow-hidden">
                          <div className={`h-full ${assessment.confidence >= 90 ? 'bg-emerald-500' : assessment.confidence >= 75 ? 'bg-indigo-500' : 'bg-amber-500'}`} style={{ width: `${assessment.confidence}%` }}/>
                        </div>
                      </div>
                      
                      <div className="p-4 space-y-4 text-xs">
                        {/* Split Fact from Assumption */}
                        <div className="grid grid-cols-2 gap-3 mb-2">
                          <div className="bg-slate-950 p-2.5 rounded border border-slate-800/80">
                            <span className="text-[9px] uppercase tracking-wider text-emerald-500/70 block mb-1 font-semibold">Verified Fact</span>
                            <span className="text-slate-400">Temporal link between physical motion & credential failure.</span>
                          </div>
                          <div className="bg-slate-950 p-2.5 rounded border border-slate-800/80">
                            <span className="text-[9px] uppercase tracking-wider text-indigo-400/70 block mb-1 font-semibold">AI Inference</span>
                            <span className="text-slate-400">Match of concealment delays. Same actor assumed.</span>
                          </div>
                        </div>

                        <div>
                          <p className="text-slate-500 uppercase tracking-wider text-[10px] font-semibold mb-1">Generated Hypothesis</p>
                          <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">
                            {assessment.hypothesis}
                          </p>
                        </div>
                        
                        {assessment.uncertainty !== 'Resolved. Threat positively identified via drone optics.' && assessment.uncertainty !== 'None. Verification via HR schedule completes the loop.' ? (
                          <div className="bg-amber-500/5 border border-amber-500/20 p-2.5 rounded">
                            <p className="text-amber-500 uppercase tracking-wider text-[10px] font-semibold mb-1 flex items-center gap-1">
                               <HelpCircle className="w-3 h-3" /> Missing Context Flag
                            </p>
                            <p className="text-amber-400/80 leading-relaxed whitespace-pre-wrap">
                              {assessment.uncertainty}
                            </p>
                          </div>
                        ) : (
                          <div className="bg-emerald-500/5 border border-emerald-500/20 p-2.5 rounded">
                            <p className="text-emerald-500 uppercase tracking-wider text-[10px] font-semibold mb-1 flex items-center gap-1">
                               <ShieldCheck className="w-3 h-3" /> Context Verified
                            </p>
                            <p className="text-emerald-400/80 leading-relaxed whitespace-pre-wrap">
                              {assessment.uncertainty}
                            </p>
                          </div>
                        )}
                        
                        {/* Human Controls */}
                        {!isReviewed && (
                          <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center gap-2 mt-4">
                            <Button size="sm" onClick={() => onUpdateStatus(assessment.id, 'approved')} className="bg-emerald-600 hover:bg-emerald-500 text-white h-7 text-xs px-3 shadow-md shadow-emerald-500/10">
                              <CheckCircle2 className="w-3 h-3 mr-1.5" /> Approve Log
                            </Button>
                            
                            <Button size="sm" onClick={() => onUpdateStatus(assessment.id, 'escalated')} className="bg-red-600 hover:bg-red-500 text-white h-7 text-xs px-3 shadow-md shadow-red-500/10">
                              <ShieldAlert className="w-3 h-3 mr-1.5" /> Escalate
                            </Button>

                            {assessment.riskLevel !== 'Low' && (
                              <Button 
                                size="sm" 
                                variant="default"
                                disabled={droneStatus === 'en_route' || droneStatus === 'investigating' || droneStatus === 'returning'}
                                onClick={() => onDispatchDrone(assessment.id, assessment.targetLocation)}
                                className="bg-indigo-600 hover:bg-indigo-500 text-white h-7 text-xs px-3 shadow-md shadow-indigo-500/10"
                              >
                                <Crosshair className={`w-3 h-3 mr-1.5 ${droneStatus && droneStatus !== 'completed' ? 'animate-pulse' : ''}`} /> 
                                {droneStatus === 'en_route' ? 'Drone Deploying' : droneStatus === 'investigating' ? 'Investigating Target' : droneStatus === 'returning' ? 'Drone Returning' : 'Dispatch Drone'}
                              </Button>
                            )}

                            <Button size="sm" variant="ghost" onClick={() => onUpdateStatus(assessment.id, 'noise')} className="text-slate-500 hover:text-slate-300 h-7 text-xs px-3 ml-auto">
                               <EyeOff className="w-3 h-3 mr-1.5" /> Mark Noise
                            </Button>
                          </div>
                        )}
                        
                        {isReviewed && (
                          <div className="pt-2 border-t border-slate-800 flex justify-end">
                            <Button size="sm" variant="link" onClick={() => onUpdateStatus(assessment.id, 'pending')} className="text-slate-500 h-auto p-0 text-[10px]">
                              Undo Action
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

              </div>
            )}
            
            {status === 'complete' && assessments.length === 0 && (
               <div className="text-center py-10 opacity-50">
                  <ShieldCheck className="w-12 h-12 mx-auto mb-3 text-emerald-500" />
                  <p className="text-sm">No actionable clusters identified tonight.</p>
               </div>
            )}

          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
