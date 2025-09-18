'use client';

import { useFormStatus } from 'react-dom';
import { useActionState, useEffect, useRef } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { getMedicationInteractions } from './actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { AlertTriangle, Loader2, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import type { CheckForMedicationInteractionsOutput } from '@/ai/flows/check-for-medication-interactions';

const medicationSchema = z.object({
  medications: z.array(z.object({ name: z.string().min(1, 'Medication name cannot be empty.') }))
    .min(2, 'Please enter at least two medications.'),
});

type FormValues = z.infer<typeof medicationSchema>;

type InteractionState = {
  data?: CheckForMedicationInteractionsOutput;
  message?: string;
  errors?: { medications?: string | string[] }
} | null;


function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending}>
            {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Check Interactions
        </Button>
    )
}

export function MedicationInteractionForm() {
  const [state, formAction] = useActionState<InteractionState, FormData>(getMedicationInteractions, null);
  const { toast } = useToast();
  const form = useForm<FormValues>({
    resolver: zodResolver(medicationSchema),
    defaultValues: {
      medications: [{ name: '' }, { name: '' }],
    },
    mode: 'onBlur'
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'medications',
  });
  
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.message) {
      toast({
        title: 'Error',
        description: state.message,
        variant: 'destructive',
      });
    }
    if (state?.data) {
        form.reset();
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
          <div className="space-y-4">
            {fields.map((field, index) => (
              <FormField
                key={field.id}
                control={form.control}
                name={`medications.${index}.name`}
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center gap-2">
                      <FormControl>
                        <Input placeholder={`Medication ${index + 1}`} {...field} name="medications" />
                      </FormControl>
                      {fields.length > 2 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => remove(index)}
                          className="shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                          <span className="sr-only">Remove medication</span>
                        </Button>
                      )}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ))}
          </div>
          {form.formState.errors.medications?.root && <p className="text-sm font-medium text-destructive">{form.formState.errors.medications.root.message}</p>}

          <div className="flex items-center gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => append({ name: '' })}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Medication
            </Button>
            <SubmitButton />
          </div>
        </form>
      </Form>
      
      {form.formState.isSubmitting && (
        <div className="flex flex-col items-center justify-center space-y-4 rounded-lg border border-dashed p-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-muted-foreground">Checking for interactions...</p>
        </div>
      )}

      {state?.data && !form.formState.isSubmitting && (
        <div className="pt-6 border-t">
          {state.data.interactions.length > 0 ? (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Potential Interactions Found!</AlertTitle>
              <AlertDescription>
                <ul className="mt-2 list-disc pl-5 space-y-1">
                  {state.data.interactions.map((interaction, index) => (
                    <li key={index}>{interaction}</li>
                  ))}
                </ul>
                <p className="mt-4 font-semibold">
                  Please consult your doctor or pharmacist about these potential interactions.
                </p>
              </AlertDescription>
            </Alert>
          ) : (
            <Alert className="border-green-500 bg-green-50 text-green-800 dark:bg-green-500/10 dark:text-green-300 dark:border-green-500/50">
                <ShieldCheck className="h-4 w-4 text-green-500" />
                <AlertTitle className="text-green-900 dark:text-green-200">No Interactions Found</AlertTitle>
                <AlertDescription>
                    Based on the provided list, no potential drug-drug interactions were found. Always consult with a healthcare professional before starting or stopping any medication.
                </AlertDescription>
            </Alert>
          )}
        </div>
      )}
    </div>
  );
}
