import { useSurvey, saveToStorage, loadFromStorage } from '@/store/survey-store';
import { exportToExcel } from '@/lib/excel-export';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Download, Save, Upload, RotateCcw, FileSpreadsheet, CheckCircle2, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function ExportTab() {
  const { state, dispatch } = useSurvey();
  const { toast } = useToast();

  const { dtmStations, traverseRows, openingFromId, openingToId, closingFromId, closingToId } = state;
  const isReady = openingFromId && openingToId && closingFromId && closingToId;

  const handleExport = () => {
    if (!isReady) {
      toast({
        title: "Export Failed",
        description: "Please set opening and closing stations in the DTM tab before exporting.",
        variant: "destructive"
      });
      return;
    }
    try {
      exportToExcel(state);
      toast({
        title: "Export Successful",
        description: "The Excel file has been generated and downloaded.",
      });
    } catch (e) {
      toast({
        title: "Export Failed",
        description: "An error occurred while generating the Excel file.",
        variant: "destructive"
      });
    }
  };

  const handleSaveToBrowser = () => {
    saveToStorage(state);
    toast({
      title: "Saved to Browser",
      description: "Your current progress has been saved securely to local storage.",
    });
  };

  const handleLoadFromBrowser = () => {
    const saved = loadFromStorage();
    if (saved) {
      dispatch({ type: 'LOAD_STATE', payload: saved });
      toast({
        title: "Loaded from Browser",
        description: "Your previous progress has been restored.",
      });
    } else {
      toast({
        title: "No Save Found",
        description: "There is no saved data in your browser.",
        variant: "destructive"
      });
    }
  };

  const handleReset = () => {
    if (window.confirm("Are you sure you want to reset all data? This cannot be undone unless you have a saved copy.")) {
      dispatch({ type: 'RESET' });
      toast({
        title: "Data Reset",
        description: "The workbench has been reset to sample data.",
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 h-full p-4">
      
      <Card className="border-primary/20 shadow-md">
        <CardHeader className="bg-primary/5 border-b pb-4">
          <CardTitle className="text-xl flex items-center gap-2">
            <FileSpreadsheet className="w-6 h-6 text-primary" />
            Export to Excel
          </CardTitle>
          <CardDescription>Generate the official JRJ Form 10 workbook</CardDescription>
        </CardHeader>
        <CardContent className="p-8">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <h3 className="font-semibold text-lg border-b pb-2">Data Readiness Summary</h3>
              
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  {dtmStations.length > 0 ? (
                    <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-destructive mt-0.5" />
                  )}
                  <div>
                    <div className="font-medium">DTM Stations</div>
                    <div className="text-sm text-muted-foreground">{dtmStations.length} stations defined</div>
                  </div>
                </li>
                
                <li className="flex items-start gap-3">
                  {traverseRows.length > 0 ? (
                    <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-destructive mt-0.5" />
                  )}
                  <div>
                    <div className="font-medium">Traverse Data</div>
                    <div className="text-sm text-muted-foreground">{traverseRows.length} setups entered</div>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  {isReady ? (
                    <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-destructive mt-0.5" />
                  )}
                  <div>
                    <div className="font-medium">Traverse Connection</div>
                    <div className="text-sm text-muted-foreground">
                      {isReady ? "Opening and closing stations configured" : "Missing opening or closing station assignment"}
                    </div>
                  </div>
                </li>
              </ul>
            </div>

            <div className="flex flex-col justify-center items-center p-8 bg-slate-50 dark:bg-slate-900 border rounded-lg">
              <Button 
                size="lg" 
                className="w-full h-16 text-lg" 
                onClick={handleExport}
                disabled={!isReady}
              >
                <Download className="w-6 h-6 mr-2" />
                Download Excel File (.xls)
              </Button>
              {!isReady && (
                <p className="text-sm text-destructive mt-4 text-center">
                  Cannot export until connection is configured in the DTM tab.
                </p>
              )}
            </div>
          </div>
          
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Save Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full" onClick={handleSaveToBrowser}>
              <Save className="w-4 h-4 mr-2" /> Save to Browser
            </Button>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Load Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full" onClick={handleLoadFromBrowser}>
              <Upload className="w-4 h-4 mr-2" /> Load from Browser
            </Button>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-destructive/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-destructive">Danger Zone</CardTitle>
          </CardHeader>
          <CardContent>
            <Button variant="destructive" className="w-full" onClick={handleReset}>
              <RotateCcw className="w-4 h-4 mr-2" /> Reset to Sample Data
            </Button>
          </CardContent>
        </Card>
      </div>

    </div>
  );
}
