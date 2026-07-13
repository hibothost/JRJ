import { useMemo } from 'react';
import { useSurvey } from '@/store/survey-store';
import { computeTraverse, computeArea, extractAbstract } from '@/lib/survey-engine';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export default function AreaTab() {
  const { state } = useSurvey();
  const { traverseRows, dtmStations, openingFromId, openingToId, closingFromId, closingToId } = state;

  const { areaResult } = useMemo(() => {
    const openingFrom = dtmStations.find(s => s.id === openingFromId);
    const openingTo = dtmStations.find(s => s.id === openingToId);
    const closingFrom = dtmStations.find(s => s.id === closingFromId);
    const closingTo = dtmStations.find(s => s.id === closingToId);

    if (!openingFrom || !openingTo || !closingFrom || !closingTo) {
      return { areaResult: null };
    }

    const { computed } = computeTraverse(traverseRows, dtmStations, openingFrom, openingTo, closingFrom, closingTo);
    const abstract = extractAbstract(computed);
    const areaPoints = abstract.map(a => ({ name: a.station, northing: a.northing, easting: a.easting }));
    
    return { areaResult: computeArea(areaPoints) };
  }, [traverseRows, dtmStations, openingFromId, openingToId, closingFromId, closingToId]);

  if (!areaResult) {
    return (
      <div className="flex items-center justify-center h-full bg-slate-50 dark:bg-slate-900 border rounded-lg">
        <div className="text-center space-y-2">
          <h2 className="text-lg font-semibold text-destructive">Incomplete Setup</h2>
          <p className="text-muted-foreground">Please configure stations and compute traverse first.</p>
        </div>
      </div>
    );
  }

  if (areaResult.points.length < 3) {
    return (
      <div className="flex items-center justify-center h-full bg-slate-50 dark:bg-slate-900 border rounded-lg">
        <div className="text-center space-y-2">
          <h2 className="text-lg font-semibold text-muted-foreground">Insufficient Points</h2>
          <p className="text-muted-foreground">Need at least 3 corner marks with coordinates to compute area.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      <Card className="lg:col-span-2 flex flex-col h-full shadow-sm overflow-hidden">
        <CardHeader className="bg-muted/50 border-b py-3 px-4 shrink-0">
          <CardTitle className="text-sm font-semibold">Area Computation</CardTitle>
        </CardHeader>
        <CardContent className="p-0 flex-1 overflow-auto">
          <Table>
            <TableHeader className="bg-slate-50 dark:bg-slate-900 sticky top-0 z-10 shadow-sm">
              <TableRow>
                <TableHead className="w-32">Point</TableHead>
                <TableHead className="text-right">Northing (m)</TableHead>
                <TableHead className="text-right">Easting (m)</TableHead>
                <TableHead className="text-right">Cross Product</TableHead>
                <TableHead className="text-right w-24">Dist (m)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {areaResult.points.map((pt, i) => (
                <TableRow key={i} className="[&_td]:py-2 hover:bg-slate-50/50">
                  <TableCell className="font-semibold">{pt.name}</TableCell>
                  <TableCell className="text-right font-mono text-sm">{pt.northing.toFixed(3)}</TableCell>
                  <TableCell className="text-right font-mono text-sm">{pt.easting.toFixed(3)}</TableCell>
                  <TableCell className="text-right font-mono text-sm text-muted-foreground">{pt.crossProduct.toFixed(2)}</TableCell>
                  <TableCell className="text-right font-mono text-sm text-primary">{pt.dist.toFixed(2)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card className="shadow-sm border-primary/20 bg-primary text-primary-foreground">
          <CardHeader className="border-b border-primary-foreground/10 py-3">
            <CardTitle className="text-sm font-semibold">Total Area</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div>
              <div className="text-primary-foreground/70 text-xs uppercase tracking-wider mb-1">Hectares</div>
              <div className="text-4xl font-mono font-bold">{areaResult.areaHa.toFixed(4)}</div>
            </div>
            <div>
              <div className="text-primary-foreground/70 text-xs uppercase tracking-wider mb-1">Acres</div>
              <div className="text-3xl font-mono font-bold text-accent">{areaResult.areaAcres.toFixed(4)}</div>
            </div>
            <div className="pt-4 border-t border-primary-foreground/10">
              <div className="text-primary-foreground/70 text-xs uppercase tracking-wider mb-1">Decimals</div>
              <div className="text-xl font-mono">{areaResult.areaDecimals.toFixed(2)}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="bg-muted/50 border-b py-3">
            <CardTitle className="text-sm font-semibold">Perimeter</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="text-2xl font-mono font-semibold text-primary">
              {areaResult.perimeter.toFixed(2)} <span className="text-sm font-sans text-muted-foreground font-normal">m</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
