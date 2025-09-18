'use client';

import { useRef, useState } from 'react';
import { analyzePrescription } from '@/ai/flows/analyze-prescription';
import type { AnalyzePrescriptionOutput } from '@/ai/flows/analyze-prescription.dtos';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Upload, FileCheck2, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';

interface PrescriptionUploaderProps {
  onAnalysisComplete: (data: AnalyzePrescriptionOutput['medications']) => void;
}

export function PrescriptionUploader({ onAnalysisComplete }: PrescriptionUploaderProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileDataUrl, setFileDataUrl] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        setPreviewUrl(URL.createObjectURL(file));
        setFileDataUrl(dataUrl);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyzeClick = async () => {
    if (!fileDataUrl) {
      setError('Please upload an image of your prescription first.');
      return;
    }
    setIsLoading(true);
    setError(null);

    try {
      const result = await analyzePrescription({ prescriptionImage: fileDataUrl });
      onAnalysisComplete(result.medications);
      toast({
        title: 'Analysis Complete',
        description: 'Your medication schedule has been generated below.',
      });
      setPreviewUrl(null);
      setFileDataUrl('');
    } catch (err) {
      console.error(err);
      const message = 'Failed to analyze the prescription. The AI may not be able to read this image. Please try a clearer photo.';
      setError(message);
      toast({
        title: 'Analysis Failed',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>1. Upload Prescription</CardTitle>
        <CardDescription>
          Upload a clear photo of your prescription. The AI will read it and create your schedule.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div 
          className="flex justify-center rounded-lg border border-dashed px-6 py-10 cursor-pointer hover:border-primary"
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="text-center">
            {previewUrl ? (
              <Image src={previewUrl} alt="Prescription preview" width={150} height={200} className="mx-auto rounded-md object-contain" />
            ) : (
              <FileCheck2 className="mx-auto h-12 w-12 text-gray-400" />
            )}
            <p className="mt-4 text-sm text-muted-foreground">
              {previewUrl ? 'Click to change file' : 'Click to upload an image'}
            </p>
            <p className="text-xs text-muted-foreground">PNG, JPG, or GIF</p>
          </div>
        </div>
        <input
          ref={fileInputRef}
          id="prescription-upload"
          name="prescription-upload"
          type="file"
          className="sr-only"
          accept="image/*"
          onChange={handleFileChange}
        />
        {error && (
            <div className="text-sm font-medium text-destructive flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                {error}
            </div>
        )}
        <div className="flex justify-end">
          <Button onClick={handleAnalyzeClick} disabled={isLoading || !fileDataUrl}>
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Upload className="mr-2 h-4 w-4" />
            )}
            {isLoading ? 'Analyzing...' : 'Analyze Prescription'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
