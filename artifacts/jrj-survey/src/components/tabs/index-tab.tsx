import { useSurvey } from '@/store/survey-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import type { IndexSettings } from '@/types/survey';

export default function IndexTab() {
  const { state, dispatch } = useSurvey();
  const { index } = state;

  const update = (changes: Partial<IndexSettings>) => {
    dispatch({ type: 'SET_INDEX', payload: changes });
  };

  const updateNumber = (field: keyof IndexSettings, value: string) => {
    const num = parseFloat(value);
    if (!isNaN(num)) {
      update({ [field]: num });
    }
  };

  return (
    <Card className="max-w-3xl mx-auto w-full shadow-sm">
      <CardHeader className="bg-muted/50 border-b">
        <CardTitle className="text-lg">Project Metadata & Instrument Settings</CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-8">
        
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">Project Details</h3>
            
            <div className="grid gap-2">
              <Label htmlFor="projectName">Project Name</Label>
              <Input 
                id="projectName" 
                value={index.projectName} 
                onChange={(e) => update({ projectName: e.target.value })} 
                placeholder="e.g. WAKISO BOUNDARY"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="date">Date</Label>
                <Input 
                  id="date" 
                  type="date"
                  value={index.date} 
                  onChange={(e) => update({ date: e.target.value })} 
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="location">Location</Label>
                <Input 
                  id="location" 
                  value={index.location} 
                  onChange={(e) => update({ location: e.target.value })} 
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="observedBy">Observed By</Label>
                <Input 
                  id="observedBy" 
                  value={index.observedBy} 
                  onChange={(e) => update({ observedBy: e.target.value })} 
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="compiledBy">Compiled By</Label>
                <Input 
                  id="compiledBy" 
                  value={index.compiledBy} 
                  onChange={(e) => update({ compiledBy: e.target.value })} 
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="pageNumber">Page Number</Label>
                <Input 
                  id="pageNumber" 
                  value={index.pageNumber} 
                  onChange={(e) => update({ pageNumber: e.target.value })} 
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="totalPages">Total Pages</Label>
                <Input 
                  id="totalPages" 
                  value={index.totalPages} 
                  onChange={(e) => update({ totalPages: e.target.value })} 
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">Instrument & Corrections</h3>
            
            <div className="flex gap-6 mb-2">
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="useGPS" 
                  checked={index.useGPS} 
                  onCheckedChange={(c) => update({ useGPS: !!c })} 
                />
                <Label htmlFor="useGPS" className="cursor-pointer">Used RTK GPS</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="useTotalStation" 
                  checked={index.useTotalStation} 
                  onCheckedChange={(c) => update({ useTotalStation: !!c })} 
                />
                <Label htmlFor="useTotalStation" className="cursor-pointer">Used Total Station</Label>
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="instrumentModel">Instrument Model</Label>
              <Input 
                id="instrumentModel" 
                value={index.instrumentModel} 
                onChange={(e) => update({ instrumentModel: e.target.value })} 
                placeholder="e.g. TC 1600"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="utmScaleFactor">UTM Scale Factor</Label>
                <Input 
                  id="utmScaleFactor" 
                  type="number"
                  step="0.0001"
                  value={index.utmScaleFactor} 
                  onChange={(e) => updateNumber('utmScaleFactor', e.target.value)} 
                  className="font-mono text-sm"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="mslCorrection">MSL Correction</Label>
                <Input 
                  id="mslCorrection" 
                  type="number"
                  step="0.0001"
                  value={index.mslCorrection} 
                  onChange={(e) => updateNumber('mslCorrection', e.target.value)} 
                  className="font-mono text-sm"
                />
              </div>
            </div>

            <div className="grid gap-2 p-3 bg-slate-50 dark:bg-slate-900 rounded-md border">
              <Label className="text-muted-foreground">Combined Correction (Auto-computed)</Label>
              <div className="font-mono text-lg text-primary">
                {(index.utmScaleFactor + index.mslCorrection).toFixed(4)}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="mf">Multiplication Factor (MF)</Label>
                <Input 
                  id="mf" 
                  type="number"
                  step="0.0000001"
                  value={index.mf} 
                  onChange={(e) => updateNumber('mf', e.target.value)} 
                  className="font-mono text-sm"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="heightAboveSeaLevel">Height Above Sea Level</Label>
                <Input 
                  id="heightAboveSeaLevel" 
                  type="number"
                  value={index.heightAboveSeaLevel} 
                  onChange={(e) => updateNumber('heightAboveSeaLevel', e.target.value)} 
                  className="font-mono text-sm"
                />
              </div>
            </div>

          </div>
        </div>
      </CardContent>
    </Card>
  );
}
