'use client';

import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ShieldAlert, Clock, FileText, LayoutDashboard } from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function TopNavbar() {
  const [time, setTime] = useState<Date | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    setTime(new Date());
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="h-16 border-b border-slate-800 bg-slate-900/50 backdrop-blur shrink-0 flex items-center justify-between px-6 z-10 box-border pointer-events-auto">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
          <ShieldAlert size={20} className="text-white" />
        </div>
        <h1 className="text-lg font-semibold tracking-tight text-white mr-4">Ridgeway Site Intelligence</h1>
        
        <nav className="flex items-center gap-1 border-l border-slate-700 pl-4">
          <Link href="/">
            <Button variant={pathname === '/' ? "secondary" : "ghost"} size="sm" className={`h-8 text-xs ${pathname === '/' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'}`}>
              <LayoutDashboard className="w-3 h-3 mr-2" /> Live OS
            </Button>
          </Link>
          <Link href="/briefing">
            <Button variant={pathname === '/briefing' ? "secondary" : "ghost"} size="sm" className={`h-8 text-xs ${pathname === '/briefing' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'}`}>
              <FileText className="w-3 h-3 mr-2" /> Morning Briefing
            </Button>
          </Link>
        </nav>

        <Badge variant="outline" className="ml-2 border-emerald-500 text-emerald-400 bg-emerald-950/30">
          System Online
        </Badge>
      </div>
      <div className="flex items-center gap-4 text-sm text-slate-400 font-medium">
        <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-md border border-slate-800">
          <Clock size={14} className="text-blue-400" />
          <span suppressHydrationWarning>
            {time ? format(time, 'HH:mm:ss') : '00:00:00'}
          </span>
        </div>
        <span suppressHydrationWarning>
            {time ? format(time, 'MMM dd, yyyy') : ''}
        </span>
      </div>
    </header>
  );
}
