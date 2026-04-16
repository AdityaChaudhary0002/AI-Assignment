'use client';

import { useState, useRef } from 'react';
import { TopNavbar } from '@/components/dashboard/TopNavbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Printer, Presentation, Lock, Edit2, CheckCircle2, Save, FileSignature, AlertTriangle, ShieldAlert } from 'lucide-react';
import { format } from 'date-fns';

type BriefingContent = {
  executiveSummary: string;
  criticalIncidents: string;
  harmlessEvents: string;
  droneFindings: string;
  outstandingFollowUps: string;
};

const INITIAL_DRAFT: BriefingContent = {
  executiveSummary: "Overnight shift recorded 4 distinct anomalies. 1 incident escalated to Critical risk involving a physical perimeter breach coordinated with a badge swipe failure. All other events assessed as operational noise. 1 drone follow-up deployed successfully.",
  criticalIncidents: "• Coordinated Probe: Warehouse Sector\nInvestigated spatial/temporal link between Gate 3 motion alert and Main Warehouse badge denial (B-4421).",
  harmlessEvents: "• Suspicious Parking Activity (Parking Area)\nUnrecognized vehicle correlated with authorized night shift cleaning schedule. Dismissed.",
  droneFindings: "• Unit-Alpha Deployment (Gate 3/Warehouse)\nLive thermal signature identified hiding behind server exhaust fans. Suspect confirmed on premises.",
  outstandingFollowUps: "1. Remotely revoke badge B-4421 credentials immediately.\n2. Schedule physical integrity sweep of Gate 3 grid.\n3. Hand over thermal drone recording to local law enforcement."
};

export default function MorningBriefing() {
  const [content, setContent] = useState<BriefingContent>(INITIAL_DRAFT);
  const [isEditing, setIsEditing] = useState(false);
  const [isFinalized, setIsFinalized] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  
  const [approver, setApprover] = useState<string | null>(null);
  const [timestamp, setTimestamp] = useState<string | null>(null);

  const printRef = useRef<HTMLDivElement>(null);

  const handleFinalize = () => {
    setIsFinalized(true);
    setIsEditing(false);
    setApprover('Maya (Shift Supv)');
    setTimestamp(new Date().toISOString());
  };

  const handlePrint = () => {
    window.print();
  };

  const renderSection = (title: string, value: string, field: keyof BriefingContent, icon: React.ReactNode) => {
    return (
      <div className="mb-6 page-break-inside-avoid">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-700/50 pb-2 mb-3 flex items-center gap-2">
          {icon} {title}
        </h3>
        {isEditing && !isFinalized ? (
          <textarea
            className="w-full bg-slate-900/50 border border-slate-700 rounded-md p-3 text-sm text-slate-200 min-h-[100px] outline-none focus:border-indigo-500 transition-colors"
            value={value}
            onChange={(e) => setContent(prev => ({ ...prev, [field]: e.target.value }))}
          />
        ) : (
          <div className="bg-slate-900/30 border border-slate-800/50 rounded-md p-4 text-sm text-slate-300 whitespace-pre-wrap leading-relaxed shadow-sm">
             {value}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`flex flex-col bg-slate-950 text-slate-50 transition-all ${fullscreen ? 'fixed inset-0 z-50 h-screen' : 'h-screen'}`}>
      {!fullscreen && <TopNavbar />}
      
      <main className="flex-1 w-full p-4 overflow-hidden box-border flex flex-col items-center print:bg-white print:text-black">
        
        {/* Controls Hero */}
        <div className="w-full max-w-4xl flex justify-between items-end mb-4 shrink-0 pr-2 print:hidden">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Morning Briefing</h1>
            <p className="text-slate-400 text-sm mt-1">Final Incident Handoff Report</p>
          </div>
          
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setFullscreen(!fullscreen)} className="bg-slate-900 border-slate-700 hover:text-white">
               {fullscreen ? 'Exit Fullscreen' : <><Presentation className="w-4 h-4 mr-2" /> Present</>}
            </Button>
            <Button variant="outline" size="sm" onClick={handlePrint} className="bg-slate-900 border-slate-700 hover:text-white">
               <Printer className="w-4 h-4 mr-2" /> Print PDF
            </Button>
            
            {!isFinalized && (
              <>
                <Button variant="secondary" size="sm" onClick={() => setIsEditing(!isEditing)} className="bg-slate-800 hover:bg-slate-700">
                   {isEditing ? <><Save className="w-4 h-4 mr-2" /> Save Draft</> : <><Edit2 className="w-4 h-4 mr-2" /> Edit Briefing</>}
                </Button>
                <Button size="sm" onClick={handleFinalize} className="bg-indigo-600 hover:bg-indigo-500 text-white">
                   <Lock className="w-4 h-4 mr-2" /> Finalize & Lock
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Printable/Presentable Document View */}
        <ScrollArea className="flex-1 w-full flex justify-center custom-scrollbar">
          <div ref={printRef} className="w-full max-w-4xl mx-auto mb-12">
            <Card className="border-slate-800 bg-slate-900/40 backdrop-blur shadow-2xl relative overflow-hidden print:border-0 print:shadow-none print:bg-transparent">
              
              {/* Document Header */}
              <div className="p-8 border-b border-slate-800/50 bg-slate-950/40 print:border-b-2 print:border-black print:pb-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight text-white mb-2 print:text-black">SHIFT REPORT // OVERNIGHT</h2>
                    <div className="flex gap-4 text-xs font-mono text-slate-400 print:text-gray-600">
                      <span>LOCATION: Ridgeway Alpha Site</span>
                      <span>DATE: {format(new Date(), 'MMM dd, yyyy')}</span>
                    </div>
                  </div>
                  
                  {isFinalized ? (
                    <div className="text-right border border-emerald-500/20 bg-emerald-950/30 p-3 rounded-lg print:border-0 print:p-0 text-emerald-400 print:text-black">
                      <div className="flex items-center gap-2 justify-end mb-1">
                        <CheckCircle2 className="w-4 h-4" />
                        <span className="font-semibold text-sm">FINALIZED</span>
                      </div>
                      <div className="text-[10px] uppercase tracking-wider text-emerald-500/70 print:text-gray-500">
                        By: {approver} <br />
                        {timestamp && format(new Date(timestamp), 'HH:mm:ss')}
                      </div>
                    </div>
                  ) : (
                    <Badge variant="outline" className="border-amber-500/30 text-amber-500 bg-amber-950/20 animate-pulse print:hidden">
                      PENDING REVIEW
                    </Badge>
                  )}
                </div>
              </div>

              {/* Document Body */}
              <CardContent className="p-8 pb-12 print:p-0 print:pt-6">
                {renderSection('Executive Summary', content.executiveSummary, 'executiveSummary', <FileSignature className="w-4 h-4" />)}
                
                <div className="grid grid-cols-2 gap-6 print:grid-cols-2">
                  <div className="col-span-2 md:col-span-1">
                    {renderSection('Critical Incidents', content.criticalIncidents, 'criticalIncidents', <AlertTriangle className="w-4 h-4 text-red-400 print:text-black" />)}
                  </div>
                  <div className="col-span-2 md:col-span-1">
                    {renderSection('Cleared / Noise Events', content.harmlessEvents, 'harmlessEvents', <CheckCircle2 className="w-4 h-4 text-emerald-400 print:text-black" />)}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 print:grid-cols-2 mt-2">
                  <div className="col-span-2 md:col-span-1">
                    {renderSection('Drone Intervention Log', content.droneFindings, 'droneFindings', <ShieldAlert className="w-4 h-4 text-blue-400 print:text-black" />)}
                  </div>
                </div>

                <Separator className="my-6 bg-slate-800 print:bg-black/20" />

                <div className="bg-indigo-950/20 border border-indigo-500/20 rounded-lg p-6 print:border-2 print:border-black print:bg-transparent">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-indigo-400 border-b border-indigo-500/20 pb-2 mb-4 print:text-black print:border-black/20">
                     Recommended Outstanding Actions
                  </h3>
                  {isEditing && !isFinalized ? (
                    <textarea
                      className="w-full bg-slate-900 border border-indigo-500/30 rounded-md p-3 text-sm text-indigo-100 min-h-[100px] outline-none"
                      value={content.outstandingFollowUps}
                      onChange={(e) => setContent(prev => ({ ...prev, outstandingFollowUps: e.target.value }))}
                    />
                  ) : (
                    <div className="text-sm text-indigo-200/90 whitespace-pre-wrap font-medium print:text-black leading-relaxed">
                       {content.outstandingFollowUps}
                    </div>
                  )}
                </div>
                
              </CardContent>
            </Card>
          </div>
        </ScrollArea>
      </main>

      <style jsx global>{`
        @media print {
          body { background: white !important; color: black !important; }
          .dark { --background: oklch(1 0 0); --foreground: oklch(0 0 0); }
          .print\\:hidden { display: none !important; }
          .print\\:border-0 { border: none !important; }
          .print\\:bg-transparent { background: transparent !important; }
          .print\\:text-black { color: black !important; }
          .print\\:border-black { border-color: black !important; }
        }
      `}</style>
    </div>
  );
}
