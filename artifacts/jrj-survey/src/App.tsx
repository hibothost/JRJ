import { useEffect } from 'react';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { SurveyContext, useSurveyReducer, loadFromStorage } from '@/store/survey-store';
import NotFound from '@/pages/not-found';
import SurveyWorkbench from '@/pages/survey-workbench';

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={SurveyWorkbench} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [state, dispatch] = useSurveyReducer();

  useEffect(() => {
    const saved = loadFromStorage();
    if (saved) {
      dispatch({ type: 'LOAD_STATE', payload: saved });
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <SurveyContext.Provider value={{ state, dispatch }}>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Router />
          </WouterRouter>
          <Toaster />
        </SurveyContext.Provider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
