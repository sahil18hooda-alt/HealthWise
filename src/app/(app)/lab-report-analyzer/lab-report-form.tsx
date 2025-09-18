'use client';

import { useFormStatus } from 'react-dom';
import { useActionState, useEffect, useRef, useState } from 'react';
import { getLabReportAnalysis } from './actions';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Upload, AlertTriangle, ShieldCheck, FileCheck2, Info, FileType } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { AnalyzeLabReportOutput } from '@/ai/flows/analyze-lab-report';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

type FormState = {
  data?: AnalyzeLabReportOutput;
  errors?: { reportImage?: string[] };
  message?: string;
} | null;

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} size="lg">
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      Analyze Report
    </Button>
  );
}

export function LabReportForm() {
  const [state, formAction] = useActionState<FormState, FormData>(getLabReportAnalysis, null);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileType, setFileType] = useState<string | null>(null);
  const [hiddenInputValue, setHiddenInputValue] = useState<string>('');

  useEffect(() => {
    if (state?.message) {
      toast({
        title: 'Analysis Error',
        description: state.message,
        variant: 'destructive',
      });
    }
    if (state?.data) {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [state, toast]);
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFileType(file.type);
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        setPreviewUrl(dataUrl);
        setHiddenInputValue(dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  }

  return (
    <div className="space-y-8">
      <form ref={formRef} action={formAction} className="space-y-6">
        <input type="hidden" name="reportImage" value={hiddenInputValue} />
        <div className="grid w-full gap-2">
            <Label>Upload Lab Report Image or PDF</Label>
            <div 
              className="mt-2 flex justify-center rounded-lg border border-dashed border-gray-900/25 px-6 py-10 dark:border-gray-100/25 cursor-pointer"
              onClick={handleUploadClick}
            >
              <div className="text-center">
                  {previewUrl ? (
                    <div className="relative mx-auto w-fit">
                        {fileType && fileType.startsWith('image/') ? (
                            <Image src={previewUrl} alt="Lab report preview" width={200} height={250} className="rounded-md object-contain" />
                        ) : (
                            <FileType className="mx-auto h-12 w-12 text-gray-400" aria-hidden="true" />
                        )}
                    </div>
                  ) : (
                    <FileCheck2 className="mx-auto h-12 w-12 text-gray-400" aria-hidden="true" />
                  )}
                  <div className="mt-4 flex text-sm leading-6 text-gray-600 dark:text-gray-300">
                      <p className="pl-1">
                        {previewUrl ? 'Click to change file' : 'Click to upload a file'}
                      </p>
                  </div>
                  <p className="text-xs leading-5 text-gray-600 dark:text-gray-400">PDF, PNG, JPG, GIF up to 10MB</p>
              </div>
            </div>
            <input
              ref={fileInputRef}
              id="reportImage-upload"
              name="reportImage-upload"
              type="file"
              className="sr-only"
              accept="image/*,application/pdf"
              onChange={handleFileChange}
            />
             {state?.errors?.reportImage && <p className="text-sm font-medium text-destructive">{state.errors.reportImage[0]}</p>}
          </div>

          <div className="flex justify-end items-center pt-4 border-t">
            <SubmitButton />
          </div>
      </form>

      {useFormStatus().pending && (
        <div className="flex flex-col items-center justify-center space-y-4 rounded-lg border border-dashed p-12">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-muted-foreground text-lg">AI is analyzing your lab report...</p>
        </div>
      )}
      
      {state?.data && !useFormStatus().pending && (() => {
        const { data } = state;
        const statusUI = {
            Normal: { color: 'text-green-500', icon: <ShieldCheck className="h-4 w-4" /> },
            Low: { color: 'text-yellow-500', icon: <AlertTriangle className="h-4 w-4" /> },
            High: { color: 'text-orange-500', icon: <AlertTriangle className="h-4 w-4" /> },
            Abnormal: { color: 'text-red-500', icon: <AlertTriangle className="h-4 w-4" /> },
        }

        return (
            <div ref={resultsRef} className="space-y-6 pt-6 border-t">
                <h2 className="text-2xl font-bold tracking-tight">Analysis Results</h2>

                <Alert variant={data.isHealthy ? 'default' : 'destructive'} className={data.isHealthy ? 'bg-green-500/10 border-green-500/50' : ''}>
                    {data.isHealthy ? <ShieldCheck className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                    <AlertTitle>{data.isHealthy ? 'Overall Healthy' : 'Potential Issues Found'}</AlertTitle>
                    <AlertDescription>{data.summary}</AlertDescription>
                </Alert>

                <Card>
                    <CardHeader>
                        <CardTitle>Detailed Metric Analysis</CardTitle>
                        <CardDescription>Here is a breakdown of the key metrics from your report.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Metric</TableHead>
                                    <TableHead>Your Value</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Interpretation</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {data.analyzedMetrics.map((metric, index) => {
                                    const ui = statusUI[metric.status] || statusUI['Abnormal'];
                                    return (
                                    <TableRow key={index}>
                                        <TableCell className="font-medium">{metric.metric}</TableCell>
                                        <TableCell>{metric.value}</TableCell>
                                        <TableCell className={`${ui.color} flex items-center gap-2`}>
                                            {ui.icon}
                                            {metric.status}
                                        </TableCell>
                                        <TableCell>{metric.interpretation}</TableCell>
                                    </TableRow>
                                    )
                                })}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Info className="h-5 w-5" /> Recommendations</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <p className="text-muted-foreground leading-relaxed">{data.recommendations}</p>
                         <Alert variant="destructive">
                            <AlertTriangle className="h-4 w-4" />
                            <AlertTitle>Disclaimer</AlertTitle>
                            <AlertDescription>
                                This AI analysis is for informational purposes only and is not a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition.
                            </AlertDescription>
                        </Alert>
                    </CardContent>
                </Card>
            </div>
        )
      })()}
    </div>
  );
}
