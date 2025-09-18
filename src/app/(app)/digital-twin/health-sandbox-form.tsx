
'use client';

import { useState, useEffect, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Frown, HeartPulse, Loader2, Meh, Smile, SmilePlus, Sparkles, Weight, BrainCircuit, SlidersHorizontal, Footprints, BedDouble } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Slider } from '@/components/ui/slider';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { cn } from '@/lib/utils';
import { simulateHealthOutcome } from '@/ai/flows/simulate-health-outcome';
import type { SimulateHealthOutcomeOutput } from '@/ai/flows/simulate-health-outcome.dtos';

const profileSchema = z.object({
  age: z.coerce.number().min(18, 'Must be at least 18.').max(100),
  sex: z.enum(['Male', 'Female', 'Other']),
  weight: z.coerce.number().min(30, 'Weight must be realistic.').max(300),
  conditions: z.string().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

const initialSimulationParams = {
  dietQuality: 2, // 'Average'
  dailySteps: 5000,
  sleepHours: 7,
};

const dietMap = ['Poor', 'Average', 'Good', 'Excellent'] as const;

type AvatarStatus = 'Healthy' | 'Neutral' | 'Stressed' | 'Unhealthy';
type AvatarExpression = 'Happy' | 'Neutral' | 'Tired' | 'Sad';

const avatarUI: Record<AvatarStatus, { bg: string, text: string, icon: React.ReactNode }> = {
    Healthy: { bg: 'bg-green-500/10', text: 'text-green-500', icon: <SmilePlus /> },
    Neutral: { bg: 'bg-blue-500/10', text: 'text-blue-500', icon: <Meh /> },
    Stressed: { bg: 'bg-yellow-500/10', text: 'text-yellow-500', icon: <Frown /> },
    Unhealthy: { bg: 'bg-red-500/10', text: 'text-red-500', icon: <Frown /> },
};

function HealthAvatar({ status, expression }: { status: AvatarStatus, expression: AvatarExpression }) {
    const ui = avatarUI[status];
    const ExpressionIcon = {
        Happy: <Smile className="h-16 w-16" />,
        Neutral: <Meh className="h-16 w-16" />,
        Tired: <Frown className="h-16 w-16" />,
        Sad: <Frown className="h-16 w-16" />
    }[expression];

    return (
        <div className={cn("flex flex-col items-center justify-center p-6 rounded-lg transition-colors duration-500", ui.bg, ui.text)}>
            <div className="animate-pulse">{ExpressionIcon}</div>
            <p className="mt-4 text-lg font-semibold">{status}</p>
        </div>
    )
}

export function HealthSandboxForm() {
  const [profile, setProfile] = useState<ProfileFormValues | null>(null);
  const [simulationParams, setSimulationParams] = useState(initialSimulationParams);
  const [simulationResult, setSimulationResult] = useState<SimulateHealthOutcomeOutput | null>(null);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { sex: 'Male' },
  });

  const runSimulation = (profileData: ProfileFormValues, params: typeof simulationParams) => {
    startTransition(async () => {
      try {
        const result = await simulateHealthOutcome({
          userProfile: {
            ...profileData,
            conditions: profileData.conditions ? profileData.conditions.split(',').map(c => c.trim()) : [],
          },
          simulationParameters: {
            ...params,
            dietQuality: dietMap[params.dietQuality],
          },
        });
        setSimulationResult(result);
      } catch (error) {
        console.error(error);
        toast({ title: 'Simulation Failed', description: 'Could not run the health simulation.', variant: 'destructive' });
      }
    });
  };

  useEffect(() => {
    if (profile) {
      const handler = setTimeout(() => {
        runSimulation(profile, simulationParams);
      }, 500); // Debounce simulation requests
      return () => clearTimeout(handler);
    }
  }, [profile, simulationParams]);
  
  const handleProfileSubmit = (values: ProfileFormValues) => {
    setProfile(values);
    runSimulation(values, simulationParams);
  };

  if (!profile) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Create Your Digital Twin</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleProfileSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField control={form.control} name="age" render={({ field }) => (
                  <FormItem><FormLabel>Age</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="sex" render={({ field }) => (
                  <FormItem><FormLabel>Sex</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="Male">Male</SelectItem><SelectItem value="Female">Female</SelectItem><SelectItem value="Other">Other</SelectItem></SelectContent></Select><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="weight" render={({ field }) => (
                  <FormItem><FormLabel>Weight (kg)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              </div>
              <FormField control={form.control} name="conditions" render={({ field }) => (
                <FormItem><FormLabel>Pre-existing Conditions (comma-separated)</FormLabel><FormControl><Input placeholder="e.g. Pre-diabetes, High Cholesterol" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <Button type="submit">Start Simulation</Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-3"><SlidersHorizontal /> Sandbox Controls</CardTitle>
        </CardHeader>
        <CardContent className="space-y-8 pt-4">
          <div className="grid gap-4">
             <FormLabel>Diet Quality: <span className="font-bold text-primary">{dietMap[simulationParams.dietQuality]}</span></FormLabel>
             <Slider value={[simulationParams.dietQuality]} onValueChange={([val]) => setSimulationParams(p => ({ ...p, dietQuality: val }))} min={0} max={3} step={1} />
          </div>
           <div className="grid gap-4">
             <FormLabel className="flex items-center gap-2"><Footprints /> Daily Steps: <span className="font-bold text-primary">{simulationParams.dailySteps.toLocaleString()}</span></FormLabel>
             <Slider value={[simulationParams.dailySteps]} onValueChange={([val]) => setSimulationParams(p => ({ ...p, dailySteps: val }))} min={1000} max={20000} step={500} />
          </div>
           <div className="grid gap-4">
             <FormLabel className="flex items-center gap-2"><BedDouble /> Sleep per Night: <span className="font-bold text-primary">{simulationParams.sleepHours} hours</span></FormLabel>
             <Slider value={[simulationParams.sleepHours]} onValueChange={([val]) => setSimulationParams(p => ({ ...p, sleepHours: val }))} min={4} max={10} step={0.5} />
          </div>
        </CardContent>
      </Card>

      <Card>
         <CardHeader>
            <CardTitle className="flex items-center gap-3"><Sparkles /> Projected Outcome (after 3 months)</CardTitle>
        </CardHeader>
        <CardContent>
            {isPending && !simulationResult && (
                <div className="flex flex-col items-center justify-center h-48 gap-4">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p>Building your digital twin...</p>
                </div>
            )}
            {simulationResult && (
                 <div className="grid md:grid-cols-3 gap-6 items-start">
                    <div className="md:col-span-1 space-y-4">
                       <HealthAvatar status={simulationResult.healthAvatar.status} expression={simulationResult.healthAvatar.expression} />
                       <Alert>
                           <Sparkles className="h-4 w-4" />
                           <AlertTitle>AI Summary</AlertTitle>
                           <AlertDescription>{simulationResult.summary}</AlertDescription>
                       </Alert>
                    </div>
                    <div className="md:col-span-2 grid sm:grid-cols-2 gap-4">
                        <Card>
                            <CardHeader className="flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium flex items-center gap-2"><Weight /> Projected Weight</CardTitle></CardHeader>
                            <CardContent><p className="text-2xl font-bold">{simulationResult.projectedWeight.toFixed(1)} kg</p></CardContent>
                        </Card>
                         <Card>
                            <CardHeader className="flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium flex items-center gap-2"><HeartPulse /> Projected BP</CardTitle></CardHeader>
                            <CardContent><p className="text-2xl font-bold">{simulationResult.projectedBloodPressure}</p></CardContent>
                        </Card>
                         <Card className="sm:col-span-2">
                            <CardHeader className="flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium flex items-center gap-2"><BrainCircuit /> Mental Health Score</CardTitle></CardHeader>
                            <CardContent><p className="text-2xl font-bold">{simulationResult.projectedMentalHealthScore} / 100</p></CardContent>
                        </Card>
                    </div>
                 </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
