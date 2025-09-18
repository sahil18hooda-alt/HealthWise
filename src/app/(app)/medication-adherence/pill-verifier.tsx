'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Camera, Loader2, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { confirmPill } from '@/ai/flows/confirm-pill';
import type { ConfirmPillOutput } from '@/ai/flows/confirm-pill';
import { useToast } from '@/hooks/use-toast';
import type { Medication } from './types';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

interface PillVerifierProps {
  medication: Medication;
}

export function PillVerifier({ medication }: PillVerifierProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [verificationResult, setVerificationResult] = useState<ConfirmPillOutput | null>(null);
  const { toast } = useToast();

  const openCamera = async () => {
    setVerificationResult(null);
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setHasCameraPermission(true);
      } catch (error) {
        console.error("Error accessing camera: ", error);
        setHasCameraPermission(false);
        toast({
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings.',
          variant: 'destructive',
        });
      }
    }
  };
  
  const closeCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
  }

  const handleCapture = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    setIsProcessing(true);
    setVerificationResult(null);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    context?.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg');

    try {
      const result = await confirmPill({
        pillImage: dataUrl,
        expectedMedication: `${medication.name} ${medication.dosage}`,
      });
      setVerificationResult(result);
    } catch (error) {
      console.error(error);
      toast({
        title: 'Verification Failed',
        description: 'Could not verify the pill. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  useEffect(() => {
    if(!isCameraOpen) {
        closeCamera();
    }
  }, [isCameraOpen]);
  
  const confidenceUI = {
    High: { icon: CheckCircle, color: 'text-green-500', text: 'High Confidence' },
    Medium: { icon: CheckCircle, color: 'text-yellow-500', text: 'Medium Confidence' },
    Low: { icon: XCircle, color: 'text-orange-500', text: 'Low Confidence' },
    Uncertain: { icon: AlertTriangle, color: 'text-gray-500', text: 'Uncertain' },
  };

  return (
    <Dialog open={isCameraOpen} onOpenChange={setIsCameraOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" onClick={openCamera}>
          <Camera className="h-4 w-4 mr-1" /> Verify Pill
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Verify Your Medication</DialogTitle>
          <DialogDescription>
            Center your pill in the frame and click "Capture & Verify". Expected: <strong>{medication.name} ({medication.dosage})</strong>
          </DialogDescription>
        </DialogHeader>

        <div className="relative aspect-video w-full overflow-hidden rounded-md border bg-muted">
           <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline muted />
           <canvas ref={canvasRef} className="hidden"></canvas>
            {hasCameraPermission === false && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                    <Camera className="h-10 w-10 text-muted-foreground mb-4" />
                    <p className="font-semibold">Camera Access Required</p>
                    <p className="text-sm text-muted-foreground">Please allow camera access in your browser to use this feature.</p>
                </div>
            )}
        </div>

        {verificationResult && (() => {
            const ui = confidenceUI[verificationResult.confidence];
            const Icon = ui.icon;
            return (
                 <Alert variant={verificationResult.isMatch ? 'default' : 'destructive'} className={verificationResult.isMatch ? 'bg-green-500/10 border-green-500/50' : ''}>
                    <Icon className={`h-4 w-4 ${ui.color}`} />
                    <AlertTitle className={`${ui.color} flex items-center gap-2`}>
                        {verificationResult.isMatch ? 'Likely Match' : 'Potential Mismatch'}
                        <span className="font-normal text-sm">({ui.text})</span>
                    </AlertTitle>
                    <AlertDescription>
                        {verificationResult.reasoning}
                    </AlertDescription>
                </Alert>
            )
        })()}

        <div className="flex justify-end gap-2">
            <DialogClose asChild>
                <Button variant="outline">Close</Button>
            </DialogClose>
          <Button onClick={handleCapture} disabled={isProcessing || hasCameraPermission !== true}>
            {isProcessing ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
                <Camera className="mr-2 h-4 w-4" />
            )}
            {isProcessing ? 'Verifying...' : 'Capture & Verify'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
