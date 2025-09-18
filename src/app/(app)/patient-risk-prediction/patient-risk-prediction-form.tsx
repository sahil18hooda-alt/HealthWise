'use client';

import { useFormStatus } from 'react-dom';
import { useActionState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { getPatientRiskPrediction } from './actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, Badge, Check, HeartPulse, Info, Loader2, Footprints, ShieldAlert, ShieldCheck, ShieldQuestion } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { PredictPatientRiskOutput } from '@/ai/flows/predict-patient-risk';
import { Progress } from '@/components/ui/progress';

const riskPredictionSchema = z.object({
  age: z.coerce.number().min(0, 'Age must be a positive number.'),
  sex: z.enum(['Male', 'Female', 'Other']),
  preExistingConditions: z.string().min(1, 'Please list any pre-existing conditions, or enter "None".'),
  recentProcedure: z.string().min(1, 'Please enter the recent procedure, or enter "None".'),
  uploadedHealthData: z.string().min(10, 'Please provide a summary of health data (at least 10 characters).'),
  avgHeartRate: z.coerce.number().optional(),
  avgStepsPerDay: z.coerce.number().optional(),
});

type FormValues = z.infer<typeof riskPredictionSchema>;

type PredictionState = {
  data?: PredictPatientRiskOutput;
  message?: string;
  errors?: { [key in keyof FormValues]?: string[] }
} | null;

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending} size="lg" className="w-full sm:w-auto">
            {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Calculate Risk
        </Button>
    )
}

const riskLevelUI = {
  'Low': { icon: ShieldCheck, color: 'text-green-500', bgColor: 'bg-green-500/10' },
  'Moderate': { icon: ShieldAlert, color: 'text-yellow-500', bgColor: 'bg-yellow-500/10' },
  'High': { icon: AlertTriangle, color: 'text-orange-500', bgColor: 'bg-orange-500/10' },
  'Critical': { icon: ShieldQuestion, color: 'text-red-500', bgColor: 'bg-red-500/10' },
};


export function PatientRiskPredictionForm() {
  const [state, formAction] = useActionState<PredictionState, FormData>(getPatientRiskPrediction, null);
  const { toast } = useToast();
  const form = useForm<FormValues>({
    resolver: zodResolver(riskPredictionSchema),
    defaultValues: {
      preExistingConditions: '',
      recentProcedure: '',
      uploadedHealthData: '',
    },
    mode: 'onBlur'
  });
  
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
        form.reset();
        resultsRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [state, form, toast]);

  const customAction: (formData: FormData) => void = form.handleSubmit(() => {
    if (formRef.current) {
        const formData = new FormData(formRef.current);
        formAction(formData);
    }
  });

  return (
    <div className="space-y-8">
      <Form {...form}>
        <form ref={formRef} action={customAction} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader><CardTitle className="text-lg">Patient Demographics</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                 <FormField
                    control={form.control}
                    name="age"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Age</FormLabel>
                        <FormControl><Input type="number" placeholder="e.g., 65" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="sex"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Sex</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select patient's sex" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Male">Male</SelectItem>
                            <SelectItem value="Female">Female</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader><CardTitle className="text-lg">Wearable & Vitals Data</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="avgHeartRate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2"><HeartPulse className="h-4 w-4" /> Avg. Resting Heart Rate (BPM)</FormLabel>
                        <FormControl><Input type="number" placeholder="e.g., 72" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="avgStepsPerDay"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2"><Footprints className="h-4 w-4" /> Avg. Daily Steps</FormLabel>
                        <FormControl><Input type="number" placeholder="e.g., 3500" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader><CardTitle className="text-lg">Medical History & Notes</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="preExistingConditions"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Pre-existing Conditions</FormLabel>
                    <FormControl><Input placeholder="e.g., Diabetes Type 2, Hypertension" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="recentProcedure"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Recent Medical Procedure</FormLabel>
                    <FormControl><Input placeholder="e.g., Coronary Artery Bypass Graft" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="uploadedHealthData"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Health Data Summary</FormLabel>
                    <FormControl><Textarea placeholder="Summarize uploaded lab results, clinical notes, etc. e.g., 'Last lab report shows elevated LDL cholesterol...'" {...field} className="min-h-[100px]" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
          
          <div className="flex justify-end pt-4 border-t">
            <SubmitButton />
          </div>
        </form>
      </Form>
      
      {form.formState.isSubmitting && (
        <div className="flex flex-col items-center justify-center space-y-4 rounded-lg border border-dashed p-12">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-muted-foreground text-lg">AI is calculating patient risk...</p>
        </div>
      )}

      {state?.data && !form.formState.isSubmitting && (() => {
          const ui = riskLevelUI[state.data.riskLevel];
          const RiskIcon = ui.icon;
          return (
            <div ref={resultsRef} className="space-y-6 pt-6 border-t">
              <h2 className="text-2xl font-bold tracking-tight">Risk Analysis Results</h2>
              <div className="grid gap-6 md:grid-cols-3">
                <Card className={`${ui.bgColor} col-span-1`}>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className={`text-sm font-medium ${ui.color}`}>Risk Level</CardTitle>
                        <RiskIcon className={`h-5 w-5 ${ui.color}`} />
                    </CardHeader>
                    <CardContent>
                        <div className={`text-2xl font-bold ${ui.color}`}>
                            {state.data.riskLevel}
                        </div>
                    </CardContent>
                </Card>
                <Card className="col-span-1 md:col-span-2">
                  <CardHeader>
                      <CardTitle className="text-sm font-medium">Risk Score</CardTitle>
                  </CardHeader>
                  <CardContent>
                      <div className="text-2xl font-bold mb-2">{state.data.riskScore} / 100</div>
                      <Progress value={state.data.riskScore} className="h-2" />
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg"><AlertTriangle className="h-5 w-5" /> Key Risk Factors</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {state.data.riskFactors.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {state.data.riskFactors.map((factor, index) => (
                          <Badge key={index} variant="destructive">{factor}</Badge>
                        ))}
                      </div>
                    ) : <p className="text-sm text-muted-foreground">No specific risk factors identified.</p>}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg"><Info className="h-5 w-5" /> Recommendations</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground leading-relaxed">{state.data.recommendations}</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          )
      })()}
    </div>
  );
}
