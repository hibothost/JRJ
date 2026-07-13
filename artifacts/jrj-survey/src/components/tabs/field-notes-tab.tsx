import { useMemo } from 'react';
import { useSurvey } from '@/store/survey-store';
import { computeTraverse } from '@/lib/survey-engine';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export default function FieldNotesTab() {
  const { state } = useSurvey();
  const { traverseRows, dtmStations, openingFromId, openingToId, closingFromId, closingToId, index } = state;

  const openingFrom = dtmStations.find(s => s.id === openingFromId);
  const openingTo = dtmStations.find(s => s.id === openingToId);
  const closingFrom = dtmStations.find(s => s.id === closingFromId);
  const closingTo = dtmStations.find(s => s.id === closingToId);

  const isReady = openingFrom && openingTo && closingFrom && closingTo;

  const { computed, summary } = useMemo(() => {
    if (!isReady) return { computed: [], summary: null };
    return computeTraverse(traverseRows, dtmStations, openingFrom, openingTo, closingFrom, closingTo);
  }, [traverseRows, dtmStations, isReady, openingFrom, openingTo, closingFrom, closingTo]);

  if (!isReady) {
    return (
      <div className="flex items-center justify-center h-full bg-slate-50 dark:bg-slate-900 border rounded-lg">
        <div className="text-center space-y-2">
          <h2 className="text-lg font-semibold text-destructive">Incomplete Setup</h2>
          <p className="text-muted-foreground">Please configure stations and compute traverse first.</p>
        </div>
      </div>
    );
  }

  return (
    <Card className="max-w-5xl mx-auto w-full h-full shadow-sm flex flex-col overflow-hidden">
      <CardHeader className="bg-white dark:bg-slate-950 border-b p-0 shrink-0">
        <div className="p-6 space-y-4">
          <div className="flex justify-between items-center border-b pb-4">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-primary uppercase">PROJECT: {index.projectName || '__________'}</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Date: {index.date || '__________'} &nbsp;|&nbsp; 
                Observed By: {index.observedBy || '__________'} &nbsp;|&nbsp; 
                Compiled By: {index.compiledBy || '__________'}
              </p>
            </div>
            <div className="text-right">
              <p className="font-mono text-sm">Page {index.pageNumber || '___'} of {index.totalPages || '___'}</p>
            </div>
          </div>
          
          <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-md flex justify-between font-mono text-sm">
            <div>
              <span className="text-muted-foreground">Opening From:</span> <span className="font-bold text-primary">{openingFrom?.name}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Opening To:</span> <span className="font-bold text-primary">{openingTo?.name}</span>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0 flex-1 overflow-auto bg-slate-50 dark:bg-slate-900">
        <Table>
          <TableHeader className="bg-slate-100 dark:bg-slate-800 sticky top-0 z-10 shadow-sm">
            <TableRow>
              <TableHead className="w-24">Stn</TableHead>
              <TableHead>Observed Direction</TableHead>
              <TableHead>Corr"</TableHead>
              <TableHead>Bearing</TableHead>
              <TableHead className="text-right">Distance</TableHead>
              <TableHead className="w-24 text-right">Stn</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {computed.map((row, i) => (
              <TableRow key={i} className="hover:bg-black/5 [&_td]:py-2">
                <TableCell className="font-bold text-primary">{row.cmName || row.stationName}</TableCell>
                <TableCell className="font-mono text-sm">{row.dirDeg}° {row.dirMin}' {row.dirSec}"</TableCell>
                <TableCell className="font-mono text-sm text-accent font-semibold">{row.correctionSec}"</TableCell>
                <TableCell className="font-mono text-sm">{row.bearingDeg}° {row.bearingMin}' {row.bearingSec}"</TableCell>
                <TableCell className="font-mono text-sm text-right">{row.distanceL.toFixed(3)}</TableCell>
                <TableCell className="font-bold text-primary text-right">{row.cmName}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>

      {summary && (
        <div className="bg-white dark:bg-slate-950 border-t p-6 shrink-0 space-y-4">
          <div className="grid grid-cols-2 gap-8 font-mono text-sm">
            <div className="space-y-1">
              <div className="text-muted-foreground uppercase text-xs tracking-wider">Angular Misclosure</div>
              <div>Angular misclosure is <span className="font-bold text-accent">{summary.correctionPerSetupSec * computed.length}"</span> in {computed.length} setups</div>
              <div>or <span className="font-bold text-accent">{summary.correctionPerSetupSec}"</span> per setup.</div>
            </div>
            <div className="space-y-1">
              <div className="text-muted-foreground uppercase text-xs tracking-wider">Linear Misclosure</div>
              <div>Linear misclosure is = <span className="font-bold text-accent">{summary.linearMisclosure.toFixed(3)} m</span></div>
              <div>or 1 in <span className="font-bold">{summary.ratio.toFixed(2)}</span></div>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
