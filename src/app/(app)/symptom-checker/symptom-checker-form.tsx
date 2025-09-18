'use client';

import { useFormStatus } from 'react-dom';
import { useActionState, useEffect, useRef } from 'react';
import { getSymptomAnalysis } from './actions';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, AlertTriangle, Badge, CheckCircle, Loader2, Mic } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { AnalyzeSymptomsAndSuggestConditionsOutput } from '@/ai/flows/analyze-symptoms-and-suggest-conditions';

type FormState = {
  data?: AnalyzeSymptomsAndSuggestConditionsOutput;
  errors?: { symptoms?: string[] };
  message?: string;
} | null;

function FormActions() {
  const { pending } = useFormStatus();

  return (
    <>
      <div className="flex items-center gap-4">
        <Button type="submit" disabled={pending} className="w-full sm:w-auto">
          {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Analyze Symptoms
        </Button>
        <Button type="button" variant="outline" disabled={pending} className="w-full sm:w-auto">
          <Mic className="mr-2 h-4 w-4" />
          Use Voice Input
        </Button>
      </div>
      {pending && (
        <div className="flex flex-col items-center justify-center space-y-4 rounded-lg border border-dashed p-8 mt-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-muted-foreground">AI is analyzing your symptoms...</p>
        </div>
      )}
    </>
  )
}

export function SymptomCheckerForm() {
  const [state, formAction] = useActionState<FormState, FormData>(getSymptomAnalysis, null);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state?.message) {
      toast({
        title: 'Error',
        description: state.message,
        variant: 'destructive',
      });
    }
    if(state?.data) {
        formRef.current?.reset();
        resultsRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [state, toast]);

  const getUrgencyUI = (urgency: 'low' | 'medium' | 'high') => {
    switch (urgency) {
      case 'low':
        return {
          icon: <CheckCircle className="h-6 w-6 text-green-500" />,
          bgColor: 'bg-green-500/10',
          textColor: 'text-green-800 dark:text-green-300',
          label: 'Low Urgency'
        };
      case 'medium':
        return {
          icon: <AlertTriangle className="h-6 w-6 text-yellow-500" />,
          bgColor: 'bg-yellow-500/10',
          textColor: 'text-yellow-800 dark:text-yellow-300',
          label: 'Medium Urgency'
        };
      case 'high':
        return {
          icon: <AlertCircle className="h-6 w-6 text-red-500" />,
          bgColor: 'bg-red-500/10',
          textColor: 'text-red-800 dark:text-red-300',
          label: 'High Urgency'
        };
    }
  };
  
  return (
    <div className="space-y-8">
      <form ref={formRef} action={formAction} className="space-y-6">
          <div className="grid w-full gap-2">
            <Label htmlFor="symptoms">Describe your symptoms below</Label>
            <Textarea
              id="symptoms"
              name="symptoms"
              placeholder="e.g., 'For the last two days, I've had a sore throat, a fever of 101°F, and a persistent, dry cough...'"
              className="min-h-[120px]"
              required
              minLength={10}
            />
            {state?.errors?.symptoms && <p className="text-sm font-medium text-destructive">{state.errors.symptoms[0]}</p>}
          </div>
          <FormActions />
      </form>

      {state?.data && (
        <div ref={resultsRef} className="space-y-6 pt-6 border-t">
          <h2 className="text-2xl font-bold tracking-tight">Analysis Results</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <Card className={`${getUrgencyUI(state.data.triageUrgency).bgColor}`}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className={`text-sm font-medium ${getUrgencyUI(state.data.triageUrgency).textColor}`}>Triage Urgency</CardTitle>
                    {getUrgencyUI(state.data.triageUrgency).icon}
                </CardHeader>
                <CardContent>
                    <div className={`text-2xl font-bold ${getUrgencyUI(state.data.triageUrgency).textColor}`}>
                        {getUrgencyUI(state.data.triageUrgency).label}
                    </div>
                </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Possible Conditions</CardTitle>
              </CardHeader>
              <CardContent>
                {state.data.possibleConditions.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {state.data.possibleConditions.map((condition, index) => (
                      <Badge key={index} variant="secondary">{condition}</Badge>
                    ))}
                  </div>
                ) : <p className="text-sm text-muted-foreground">No specific conditions identified.</p>}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">{state.data.doctorRecommendations}</p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
