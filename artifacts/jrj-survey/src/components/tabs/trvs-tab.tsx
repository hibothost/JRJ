import { useMemo } from 'react';
import { useSurvey } from '@/store/survey-store';
import { computeTraverse } from '@/lib/survey-engine';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import type { TraverseRow } from '@/types/survey';

export default function TrvsTab() {
  const { state, dispatch } = useSurvey();
  const { traverseRows, dtmStations, openingFromId, openingToId, closingFromId, closingToId } = state;

  const openingFrom = dtmStations.find(s => s.id === openingFromId);
  const openingTo = dtmStations.find(s => s.id === openingToId);
  const closingFrom = dtmStations.find(s => s.id === closingFromId);
  const closingTo = dtmStations.find(s => s.id === closingToId);

  const isReady = openingFrom && openingTo && closingFrom && closingTo;

  const { computed, summary } = useMemo(() => {
    if (!isReady) return { computed: [], summary: null };
    return computeTraverse(traverseRows, dtmStations, openingFrom, openingTo, closingFrom, closingTo);
  }, [traverseRows, dtmStations, isReady, openingFrom, openingTo, closingFrom, closingTo]);

  const updateRow = (id: string, field: keyof TraverseRow, value: string) => {
    let finalValue: string | number | null = value;
    
    if (field === 'dirDeg' || field === 'dirMin' || field === 'dirSec') {
      const num = parseFloat(value);
      finalValue = isNaN(num) ? 0 : num;
    } else if (field === 'cmNorthing' || field === 'cmEasting') {
      if (value === '') {
        finalValue = null;
      } else {
        const num = parseFloat(value);
        finalValue = isNaN(num) ? null : num;
      }
    }
    
    dispatch({ type: 'UPDATE_TRAVERSE_ROW', payload: { id, changes: { [field]: finalValue } } });
  };

  const deleteRow = (id: string) => {
    dispatch({ type: 'DELETE_TRAVERSE_ROW', payload: id });
  };

  const moveRow = (id: string, direction: 'up' | 'down') => {
    dispatch({ type: 'MOVE_TRAVERSE_ROW', payload: { id, direction } });
  };

  const addRow = () => {
    dispatch({ type: 'ADD_TRAVERSE_ROW' });
  };

  if (!isReady) {
    return (
      <div className="flex items-center justify-center h-full bg-slate-50 dark:bg-slate-900 border rounded-lg">
        <div className="text-center space-y-2">
          <h2 className="text-lg font-semibold text-destructive">Incomplete Setup</h2>
          <p className="text-muted-foreground">Please configure opening and closing stations in the DTM tab first.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 h-full">
      
      {/* LEFT PANEL: DATA ENTRY */}
      <Card className="flex flex-col h-full shadow-sm overflow-hidden">
        <CardHeader className="bg-muted/50 border-b py-3 px-4 shrink-0 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-semibold">Traverse Data Entry</CardTitle>
          <Button onClick={addRow} size="sm" variant="secondary" className="h-8">
            <Plus className="w-4 h-4 mr-2" /> Add Row
          </Button>
        </CardHeader>
        <CardContent className="p-0 flex-1 overflow-auto">
          <Table>
            <TableHeader className="bg-slate-50 dark:bg-slate-900 sticky top-0 z-10 shadow-sm">
              <TableRow>
                <TableHead className="w-10 text-center">#</TableHead>
                <TableHead className="text-center" colSpan={3}>Observed Direction</TableHead>
                <TableHead>CM Name</TableHead>
                <TableHead>CM Northing</TableHead>
                <TableHead>CM Easting</TableHead>
                <TableHead className="w-24 text-right">Actions</TableHead>
              </TableRow>
              <TableRow className="border-b-2">
                <TableHead></TableHead>
                <TableHead className="w-16 text-center text-xs">Deg</TableHead>
                <TableHead className="w-16 text-center text-xs">Min</TableHead>
                <TableHead className="w-16 text-center text-xs">Sec</TableHead>
                <TableHead></TableHead>
                <TableHead></TableHead>
                <TableHead></TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {traverseRows.map((row, i) => (
                <TableRow key={row.id} className="hover:bg-transparent [&_td]:p-1">
                  <TableCell className="text-center text-xs text-muted-foreground font-mono">{i + 1}</TableCell>
                  <TableCell>
                    <Input 
                      type="number" value={row.dirDeg.toString()} onChange={(e) => updateRow(row.id, 'dirDeg', e.target.value)}
                      className="h-7 w-14 px-1 text-center font-mono text-xs focus-visible:ring-1"
                    />
                  </TableCell>
                  <TableCell>
                    <Input 
                      type="number" value={row.dirMin.toString()} onChange={(e) => updateRow(row.id, 'dirMin', e.target.value)}
                      className="h-7 w-14 px-1 text-center font-mono text-xs focus-visible:ring-1"
                    />
                  </TableCell>
                  <TableCell>
                    <Input 
                      type="number" value={row.dirSec.toString()} onChange={(e) => updateRow(row.id, 'dirSec', e.target.value)}
                      className="h-7 w-14 px-1 text-center font-mono text-xs focus-visible:ring-1"
                    />
                  </TableCell>
                  <TableCell>
                    <Input 
                      value={row.cmName} onChange={(e) => updateRow(row.id, 'cmName', e.target.value)}
                      className="h-7 w-20 px-2 font-medium text-xs focus-visible:ring-1"
                    />
                  </TableCell>
                  <TableCell>
                    <Input 
                      type="number" value={row.cmNorthing ?? ''} onChange={(e) => updateRow(row.id, 'cmNorthing', e.target.value)}
                      className="h-7 w-24 px-2 font-mono text-xs focus-visible:ring-1"
                    />
                  </TableCell>
                  <TableCell>
                    <Input 
                      type="number" value={row.cmEasting ?? ''} onChange={(e) => updateRow(row.id, 'cmEasting', e.target.value)}
                      className="h-7 w-24 px-2 font-mono text-xs focus-visible:ring-1"
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-0.5">
                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => moveRow(row.id, 'up')} disabled={i === 0}>
                        <ArrowUp className="w-3 h-3" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => moveRow(row.id, 'down')} disabled={i === traverseRows.length - 1}>
                        <ArrowDown className="w-3 h-3" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive hover:bg-destructive/10" onClick={() => deleteRow(row.id)}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* RIGHT PANEL: COMPUTATION */}
      <Card className="flex flex-col h-full shadow-sm overflow-hidden border-primary">
        <CardHeader className="bg-primary text-primary-foreground border-b border-primary-foreground/10 py-3 px-4 shrink-0 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-semibold">Live Computation</CardTitle>
          <div className="text-xs font-mono opacity-80">Read Only</div>
        </CardHeader>
        <CardContent className="p-0 flex-1 overflow-auto bg-slate-50 dark:bg-slate-900">
          <div className="min-w-max">
            <Table>
              <TableHeader className="bg-slate-100 dark:bg-slate-800 sticky top-0 z-10 shadow-sm">
                <TableRow className="[&_th]:text-xs [&_th]:font-semibold [&_th]:h-8 [&_th]:py-1 border-b-2">
                  <TableHead className="sticky left-0 bg-slate-100 dark:bg-slate-800">Stn</TableHead>
                  <TableHead>Dir D°M'S"</TableHead>
                  <TableHead>Corr"</TableHead>
                  <TableHead>Bearing</TableHead>
                  <TableHead className="text-right">Dist (L)</TableHead>
                  <TableHead className="text-right">ΔN</TableHead>
                  <TableHead className="text-right">CorrN</TableHead>
                  <TableHead className="text-right">ΔE</TableHead>
                  <TableHead className="text-right">CorrE</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {computed.map((row, i) => (
                  <TableRow key={i} className="[&_td]:text-xs [&_td]:font-mono [&_td]:py-1.5 [&_td]:px-2 hover:bg-black/5">
                    <TableCell className="font-medium font-sans sticky left-0 bg-slate-50 dark:bg-slate-900">{row.stationName}</TableCell>
                    <TableCell>{row.dirDeg}°{row.dirMin}'{row.dirSec}"</TableCell>
                    <TableCell className={row.correctionSec ? "text-accent font-bold" : ""}>{row.correctionSec}"</TableCell>
                    <TableCell className="font-semibold text-primary">{row.bearingDeg}°{row.bearingMin}'{row.bearingSec}"</TableCell>
                    <TableCell className="text-right">{row.distanceL.toFixed(3)}</TableCell>
                    <TableCell className="text-right">{row.deltaN.toFixed(3)}</TableCell>
                    <TableCell className="text-right text-muted-foreground">{row.corrN.toFixed(3)}</TableCell>
                    <TableCell className="text-right">{row.deltaE.toFixed(3)}</TableCell>
                    <TableCell className="text-right text-muted-foreground">{row.corrE.toFixed(3)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
        
        {summary && (
          <div className="bg-primary/5 border-t border-primary/20 p-3 shrink-0">
            <div className="grid grid-cols-3 gap-4 text-xs">
              <div>
                <div className="text-muted-foreground uppercase tracking-wider mb-1">Total Distance</div>
                <div className="font-mono font-bold">{summary.totalDistance.toFixed(3)} m</div>
              </div>
              <div>
                <div className="text-muted-foreground uppercase tracking-wider mb-1">Linear Misclosure</div>
                <div className="font-mono font-bold text-accent">{summary.linearMisclosure.toFixed(3)} m</div>
                <div className="font-mono text-muted-foreground">(1 in {Math.round(summary.ratio)})</div>
              </div>
              <div>
                <div className="text-muted-foreground uppercase tracking-wider mb-1">Angular Corr.</div>
                <div className="font-mono font-bold text-accent">{summary.correctionPerSetupSec}" / setup</div>
              </div>
            </div>
          </div>
        )}
      </Card>
      
    </div>
  );
}
