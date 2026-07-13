import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useSurvey } from '@/store/survey-store';
import IndexTab from '@/components/tabs/index-tab';
import DtmTab from '@/components/tabs/dtm-tab';
import TrvsTab from '@/components/tabs/trvs-tab';
import AreaTab from '@/components/tabs/area-tab';
import AbstractTab from '@/components/tabs/abstract-tab';
import FieldNotesTab from '@/components/tabs/field-notes-tab';
import ExportTab from '@/components/tabs/export-tab';

export default function SurveyWorkbench() {
  const { state } = useSurvey();

  return (
    <div className="flex flex-col h-screen bg-muted/30">
      <header className="bg-primary text-primary-foreground p-4 flex items-center justify-between border-b border-primary-border shrink-0">
        <div>
          <h1 className="text-xl font-bold tracking-tight">JRJ Survey Computation Workbench</h1>
          <p className="text-primary-foreground/80 text-xs">Form 10 Generator • Precision Engineering</p>
        </div>
        <div className="text-sm font-mono opacity-80">
          {state.index.projectName || "Unnamed Project"}
        </div>
      </header>

      <main className="flex-1 overflow-hidden">
        <Tabs defaultValue="trvs" className="h-full flex flex-col">
          <div className="px-4 pt-4 shrink-0 bg-background border-b">
            <TabsList className="bg-muted">
              <TabsTrigger value="index">INDEX</TabsTrigger>
              <TabsTrigger value="dtm">DTM</TabsTrigger>
              <TabsTrigger value="trvs">TRVS</TabsTrigger>
              <TabsTrigger value="area">AREA</TabsTrigger>
              <TabsTrigger value="abstract">ABSTRACT</TabsTrigger>
              <TabsTrigger value="notes">FIELD NOTES</TabsTrigger>
              <TabsTrigger value="export">EXPORT</TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 overflow-auto p-4">
            <div className="mx-auto max-w-7xl h-full">
              <TabsContent value="index" className="h-full m-0 data-[state=active]:flex flex-col">
                <IndexTab />
              </TabsContent>
              <TabsContent value="dtm" className="h-full m-0 data-[state=active]:flex flex-col">
                <DtmTab />
              </TabsContent>
              <TabsContent value="trvs" className="h-full m-0 data-[state=active]:flex flex-col">
                <TrvsTab />
              </TabsContent>
              <TabsContent value="area" className="h-full m-0 data-[state=active]:flex flex-col">
                <AreaTab />
              </TabsContent>
              <TabsContent value="abstract" className="h-full m-0 data-[state=active]:flex flex-col">
                <AbstractTab />
              </TabsContent>
              <TabsContent value="notes" className="h-full m-0 data-[state=active]:flex flex-col">
                <FieldNotesTab />
              </TabsContent>
              <TabsContent value="export" className="h-full m-0 data-[state=active]:flex flex-col">
                <ExportTab />
              </TabsContent>
            </div>
          </div>
        </Tabs>
      </main>
    </div>
  );
}
