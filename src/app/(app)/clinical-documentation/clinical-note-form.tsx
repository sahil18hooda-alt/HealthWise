'use client';

import { useFormStatus } from 'react-dom';
import { useActionState, useEffect, useRef } from 'react';
import { getClinicalNote } from './actions';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Mic, ClipboardCopy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { GenerateClinicalNoteOutput } from '@/ai/flows/generate-clinical-note';

type FormState = {
  data?: GenerateClinicalNoteOutput;
  errors?: { conversation?: string[] };
  message?: string;
} | null;

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} size="lg">
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      Generate Note
    </Button>
  );
}

function copyToClipboard(text: string, toast: (options: any) => void) {
    navigator.clipboard.writeText(text).then(() => {
        toast({ title: 'Copied to clipboard!' });
    }).catch(err => {
        toast({ title: 'Failed to copy', description: 'Could not copy text to clipboard.', variant: 'destructive' });
    });
}

export function ClinicalNoteForm() {
  const [state, formAction] = useActionState<FormState, FormData>(getClinicalNote, null);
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

  return (
    <div className="space-y-8">
      <form ref={formRef} action={formAction} className="space-y-6">
          <div className="grid w-full gap-2">
            <Label htmlFor="conversation">Patient-Doctor Conversation Transcript</Label>
            <Textarea
              id="conversation"
              name="conversation"
              placeholder="e.g., 'Doctor: Good morning, what brings you in today? Patient: I've had a terrible headache for the past two days...'"
              className="min-h-[150px]"
              required
              minLength={20}
            />
            {state?.errors?.conversation && <p className="text-sm font-medium text-destructive">{state.errors.conversation[0]}</p>}
          </div>
          <div className="flex justify-between items-center pt-4 border-t">
            <Button type="button" variant="outline" disabled={useFormStatus().pending}>
                <Mic className="mr-2 h-4 w-4" />
                Record Voice Note
            </Button>
            <SubmitButton />
          </div>
      </form>

      {useFormStatus().pending && (
        <div className="flex flex-col items-center justify-center space-y-4 rounded-lg border border-dashed p-12">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-muted-foreground text-lg">AI is generating the clinical note...</p>
        </div>
      )}

      {state?.data && !useFormStatus().pending && (
        <div ref={resultsRef} className="space-y-6 pt-6 border-t">
          <h2 className="text-2xl font-bold tracking-tight">Generated SOAP Note</h2>
          <div className="space-y-6">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-xl">Subjective</CardTitle>
                    <Button variant="ghost" size="icon" onClick={() => copyToClipboard(state.data?.subjective || '', toast)}><ClipboardCopy className="h-4 w-4" /></Button>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">{state.data.subjective}</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-xl">Objective</CardTitle>
                    <Button variant="ghost" size="icon" onClick={() => copyToClipboard(state.data?.objective || '', toast)}><ClipboardCopy className="h-4 w-4" /></Button>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">{state.data.objective}</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-xl">Assessment</CardTitle>
                    <Button variant="ghost" size="icon" onClick={() => copyToClipboard(state.data?.assessment || '', toast)}><ClipboardCopy className="h-4 w-4" /></Button>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">{state.data.assessment}</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-xl">Plan</CardTitle>
                    <Button variant="ghost" size="icon" onClick={() => copyToClipboard(state.data?.plan || '', toast)}><ClipboardCopy className="h-4 w-4" /></Button>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">{state.data.plan}</p>
                </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
