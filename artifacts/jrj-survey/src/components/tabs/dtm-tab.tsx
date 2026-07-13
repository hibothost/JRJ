import { useMemo } from 'react';
import { useSurvey } from '@/store/survey-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Trash2 } from 'lucide-react';
import { computeDTMBearing } from '@/lib/survey-engine';
import type { DTMStation } from '@/types/survey';

export default function DtmTab() {
  const { state, dispatch } = useSurvey();
  const { dtmStations, openingFromId, openingToId, closingFromId, closingToId } = state;

  const updateStation = (id: string, field: keyof DTMStation, value: string) => {
    let finalValue: string | number = value;
    if (field === 'northing' || field === 'easting') {
      const num = parseFloat(value);
      finalValue = isNaN(num) ? 0 : num;
    }
    dispatch({
      type: 'UPDATE_DTM_STATION',
      payload: { id, changes: { [field]: finalValue } }
    });
  };

  const deleteStation = (id: string) => {
    dispatch({ type: 'DELETE_DTM_STATION', payload: id });
  };

  const addStation = () => {
    dispatch({ type: 'ADD_DTM_STATION' });
  };

  const openingFrom = dtmStations.find(s => s.id === openingFromId);
  const openingTo = dtmStations.find(s => s.id === openingToId);
  const closingFrom = dtmStations.find(s => s.id === closingFromId);
  const closingTo = dtmStations.find(s => s.id === closingToId);

  const openingBearing = useMemo(() => {
    if (openingFrom && openingTo) {
      return computeDTMBearing(openingFrom, openingTo);
    }
    return null;
  }, [openingFrom, openingTo]);

  const closingBearing = useMemo(() => {
    if (closingFrom && closingTo) {
      return computeDTMBearing(closingFrom, closingTo);
    }
    return null;
  }, [closingFrom, closingTo]);

  return (
    <div className="space-y-6">
      <Card className="shadow-sm">
        <CardHeader className="bg-muted/50 border-b pb-4 flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Datum Coordinates (DTM)</CardTitle>
          <Button onClick={addStation} size="sm" variant="default">
            <Plus className="w-4 h-4 mr-2" /> Add Station
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50 dark:bg-slate-900">
              <TableRow>
                <TableHead className="w-48">Station Name</TableHead>
                <TableHead>Northing (m)</TableHead>
                <TableHead>Easting (m)</TableHead>
                <TableHead>I/S Number</TableHead>
                <TableHead className="w-16"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dtmStations.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                    No stations added. Click "Add Station" to begin.
                  </TableCell>
                </TableRow>
              ) : (
                dtmStations.map((stn) => (
                  <TableRow key={stn.id} className="hover:bg-transparent">
                    <TableCell className="p-2">
                      <Input 
                        value={stn.name} 
                        onChange={(e) => updateStation(stn.id, 'name', e.target.value)}
                        className="h-8 font-medium"
                      />
                    </TableCell>
                    <TableCell className="p-2">
                      <Input 
                        type="number"
                        value={stn.northing || ''} 
                        onChange={(e) => updateStation(stn.id, 'northing', e.target.value)}
                        className="h-8 font-mono"
                      />
                    </TableCell>
                    <TableCell className="p-2">
                      <Input 
                        type="number"
                        value={stn.easting || ''} 
                        onChange={(e) => updateStation(stn.id, 'easting', e.target.value)}
                        className="h-8 font-mono"
                      />
                    </TableCell>
                    <TableCell className="p-2">
                      <Input 
                        value={stn.isNumber} 
                        onChange={(e) => updateStation(stn.id, 'isNumber', e.target.value)}
                        className="h-8 text-xs text-muted-foreground"
                      />
                    </TableCell>
                    <TableCell className="p-2 text-right">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-destructive hover:bg-destructive/10"
                        onClick={() => deleteStation(stn.id)}
                        disabled={dtmStations.length <= 2}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-6">
        <Card className="shadow-sm border-primary/20">
          <CardHeader className="bg-slate-50 dark:bg-slate-900 border-b py-3">
            <CardTitle className="text-sm font-semibold">Opening Connection</CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Opening From</Label>
                <Select value={openingFromId} onValueChange={(v) => dispatch({ type: 'SET_OPENING_FROM', payload: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select station" />
                  </SelectTrigger>
                  <SelectContent>
                    {dtmStations.map(s => <SelectItem key={s.id} value={s.id}>{s.name || 'Unnamed'}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Opening To</Label>
                <Select value={openingToId} onValueChange={(v) => dispatch({ type: 'SET_OPENING_TO', payload: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select station" />
                  </SelectTrigger>
                  <SelectContent>
                    {dtmStations.map(s => <SelectItem key={s.id} value={s.id}>{s.name || 'Unnamed'}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="pt-2 border-t mt-2">
              <Label className="text-muted-foreground text-xs uppercase tracking-wider mb-2 block">Computed Opening Bearing</Label>
              {openingBearing ? (
                <div className="flex justify-between items-end">
                  <div className="font-mono text-xl text-primary font-medium tracking-tight">
                    {openingBearing.bearingDeg}° {openingBearing.bearingMin}' {openingBearing.bearingSec}"
                  </div>
                  <div className="text-sm font-mono text-muted-foreground">
                    Dist: {openingBearing.distance.toFixed(3)}m
                  </div>
                </div>
              ) : (
                <div className="text-sm text-destructive">Incomplete setup</div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-primary/20">
          <CardHeader className="bg-slate-50 dark:bg-slate-900 border-b py-3">
            <CardTitle className="text-sm font-semibold">Closing Connection</CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Closing From</Label>
                <Select value={closingFromId} onValueChange={(v) => dispatch({ type: 'SET_CLOSING_FROM', payload: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select station" />
                  </SelectTrigger>
                  <SelectContent>
                    {dtmStations.map(s => <SelectItem key={s.id} value={s.id}>{s.name || 'Unnamed'}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Closing To</Label>
                <Select value={closingToId} onValueChange={(v) => dispatch({ type: 'SET_CLOSING_TO', payload: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select station" />
                  </SelectTrigger>
                  <SelectContent>
                    {dtmStations.map(s => <SelectItem key={s.id} value={s.id}>{s.name || 'Unnamed'}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="pt-2 border-t mt-2">
              <Label className="text-muted-foreground text-xs uppercase tracking-wider mb-2 block">Computed Closing Bearing</Label>
              {closingBearing ? (
                <div className="flex justify-between items-end">
                  <div className="font-mono text-xl text-primary font-medium tracking-tight">
                    {closingBearing.bearingDeg}° {closingBearing.bearingMin}' {closingBearing.bearingSec}"
                  </div>
                  <div className="text-sm font-mono text-muted-foreground">
                    Dist: {closingBearing.distance.toFixed(3)}m
                  </div>
                </div>
              ) : (
                <div className="text-sm text-destructive">Incomplete setup</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
