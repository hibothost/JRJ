import { useMemo } from 'react';
import { useSurvey } from '@/store/survey-store';
import { computeTraverse, extractAbstract } from '@/lib/survey-engine';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export default function AbstractTab() {
  const { state } = useSurvey();
  const { traverseRows, dtmStations, openingFromId, openingToId, closingFromId, closingToId } = state;

  const { abstract } = useMemo(() => {
    const openingFrom = dtmStations.find(s => s.id === openingFromId);
    const openingTo = dtmStations.find(s => s.id === openingToId);
    const closingFrom = dtmStations.find(s => s.id === closingFromId);
    const closingTo = dtmStations.find(s => s.id === closingToId);

    if (!openingFrom || !openingTo || !closingFrom || !closingTo) {
      return { abstract: null };
    }

    const { computed } = computeTraverse(traverseRows, dtmStations, openingFrom, openingTo, closingFrom, closingTo);
    return { abstract: extractAbstract(computed) };
  }, [traverseRows, dtmStations, openingFromId, openingToId, closingFromId, closingToId]);

  if (!abstract) {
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
    <Card className="max-w-3xl mx-auto w-full h-full shadow-sm flex flex-col overflow-hidden">
      <CardHeader className="bg-muted/50 border-b py-3 px-4 shrink-0">
        <CardTitle className="text-sm font-semibold text-center uppercase tracking-widest">Abstract of Results</CardTitle>
      </CardHeader>
      <CardContent className="p-0 flex-1 overflow-auto bg-slate-50 dark:bg-slate-900">
        <Table>
          <TableHeader className="bg-white dark:bg-slate-950 sticky top-0 shadow-sm z-10">
            <TableRow>
              <TableHead className="w-1/3 text-center border-r font-semibold">Stn</TableHead>
              <TableHead className="w-1/3 text-center border-r font-semibold">Northings</TableHead>
              <TableHead className="w-1/3 text-center font-semibold">Eastings</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {abstract.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                  No corner marks found in the traverse.
                </TableCell>
              </TableRow>
            ) : (
              abstract.map((row, i) => (
                <TableRow key={i} className="hover:bg-transparent [&_td]:py-3">
                  <TableCell className="text-center border-r font-bold text-primary">{row.station}</TableCell>
                  <TableCell className="text-center border-r font-mono text-sm">{row.northing.toFixed(3)}</TableCell>
                  <TableCell className="text-center font-mono text-sm">{row.easting.toFixed(3)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
