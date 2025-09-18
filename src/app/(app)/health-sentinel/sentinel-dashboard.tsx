'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Power, Siren, Mic, ShieldCheck, AlertTriangle, PhoneCall, HeartPulse, User, Smartphone } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter } from '@/components/ui/alert-dialog';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import type { EmergencyProfile } from './types';
import Image from 'next/image';

type EmergencyState = 'IDLE' | 'TRIGGERED' | 'ALERT_SENT';
type EmergencyType = 'Fall Detected' | 'Distress Call Detected' | null;

interface SentinelDashboardProps {
  emergencyProfile: EmergencyProfile;
}

export function SentinelDashboard({ emergencyProfile }: SentinelDashboardProps) {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [hasMicPermission, setHasMicPermission] = useState<boolean | null>(null);
  const [hasMotionPermission, setHasMotionPermission] = useState<boolean | null>(null);
  const [emergencyState, setEmergencyState] = useState<EmergencyState>('IDLE');
  const [emergencyType, setEmergencyType] = useState<EmergencyType>(null);
  const [countdown, setCountdown] = useState(30);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();
  const lastShakeTime = useRef(0);

  const requestPermissions = async () => {
    // Microphone permissions
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setHasMicPermission(true);
      toast({ title: 'Microphone access granted', description: 'AI Sentinel is listening for distress sounds.' });
      stream.getTracks().forEach(track => track.stop());
    } catch (error) {
      setHasMicPermission(false);
      toast({
        title: 'Microphone Access Denied',
        description: 'Please enable microphone permissions for distress call detection.',
        variant: 'destructive',
      });
      return false;
    }
    
    // Motion permissions (for iOS 13+)
    if (typeof (DeviceMotionEvent as any).requestPermission === 'function') {
      try {
        const permissionState = await (DeviceMotionEvent as any).requestPermission();
        if (permissionState === 'granted') {
          setHasMotionPermission(true);
        } else {
          setHasMotionPermission(false);
          toast({ title: 'Motion Access Denied', description: 'Please enable motion access for fall detection.', variant: 'destructive' });
          return false;
        }
      } catch (error) {
        setHasMotionPermission(false);
        console.error("Motion permission error:", error);
        return false;
      }
    } else {
      // For non-iOS 13+ devices, permission is not required
      setHasMotionPermission(true);
    }
    return true;
  };
  
  const handleToggleMonitoring = async (checked: boolean) => {
    if (checked) {
      const permissionsGranted = await requestPermissions();
      if(permissionsGranted) {
        setIsMonitoring(true);
      }
    } else {
      setIsMonitoring(false);
      setHasMicPermission(null);
      setHasMotionPermission(null);
    }
  };

  const triggerEmergency = (type: EmergencyType) => {
    if (!isMonitoring) {
        toast({ title: "Monitoring is off", description: "Activate monitoring to detect emergencies.", variant: "destructive"});
        return;
    }
    setEmergencyType(type);
    setEmergencyState('TRIGGERED');
    setCountdown(30);
  };
  
  const cancelEmergency = () => {
    setEmergencyState('IDLE');
    setEmergencyType(null);
    if(countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
    }
  }
  
  const sendAlert = () => {
     setEmergencyState('ALERT_SENT');
  }

  useEffect(() => {
    const handleDeviceMotion = (event: DeviceMotionEvent) => {
      if (!isMonitoring) return;

      const now = Date.now();
      // Debounce to prevent multiple triggers in a short time
      if (now - lastShakeTime.current < 5000) return;

      const { accelerationIncludingGravity } = event;
      const threshold = 30; // m/s^2 - a high value to indicate a sharp movement

      if (accelerationIncludingGravity) {
        const { x, y, z } = accelerationIncludingGravity;
        if (x === null || y === null || z === null) return;
        
        const magnitude = Math.sqrt(x * x + y * y + z * z);
        
        if (magnitude > threshold) {
          lastShakeTime.current = now;
          triggerEmergency('Fall Detected');
        }
      }
    };

    if (isMonitoring && hasMotionPermission) {
      window.addEventListener('devicemotion', handleDeviceMotion);
    }

    return () => {
      window.removeEventListener('devicemotion', handleDeviceMotion);
    };
  }, [isMonitoring, hasMotionPermission]);

  useEffect(() => {
    if (emergencyState === 'TRIGGERED') {
      countdownIntervalRef.current = setInterval(() => {
        setCountdown(prev => prev - 1);
      }, 1000);
    }
    return () => {
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
      }
    };
  }, [emergencyState]);
  
  useEffect(() => {
      if(countdown <= 0) {
          if(countdownIntervalRef.current) {
            clearInterval(countdownIntervalRef.current);
          }
          if(emergencyState === 'TRIGGERED') {
            sendAlert();
          }
      }
  }, [countdown, emergencyState]);

  const resetAll = () => {
      cancelEmergency();
      setIsMonitoring(false);
      setHasMicPermission(null);
  }

  if (emergencyState === 'ALERT_SENT') {
      return (
          <Card className="border-red-500 bg-red-500/5">
              <CardHeader>
                  <CardTitle className="text-red-600 flex items-center gap-2"><Siren className="animate-pulse"/>Emergency Alert Sent!</CardTitle>
                  <CardDescription>Emergency contacts and services have been notified with your location and health information.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                  <div className="flex flex-col md:flex-row gap-6 items-center">
                    <div className="flex-shrink-0">
                        <Image src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://example.com/emergency-card" width={150} height={150} alt="QR Code for Emergency Info" />
                        <p className="text-xs text-center mt-2 text-muted-foreground">Scan for Health Info</p>
                    </div>
                    <div>
                        <h3 className="font-bold text-lg mb-2">{emergencyProfile.name}</h3>
                        <p><strong>Blood Type:</strong> {emergencyProfile.bloodType}</p>
                        <p><strong>Allergies:</strong> <span className="text-red-600 font-semibold">{emergencyProfile.allergies.join(', ')}</span></p>
                        <p><strong>Conditions:</strong> {emergencyProfile.medicalConditions.join(', ')}</p>
                    </div>
                  </div>
                  <Button onClick={resetAll} className="w-full">Dismiss & Reset Sentinel</Button>
              </CardContent>
          </Card>
      )
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="space-y-1.5">
            <CardTitle className="flex items-center gap-2">
              <Siren className={isMonitoring ? 'text-destructive animate-pulse' : 'text-muted-foreground'} />
              Sentinel Status
            </CardTitle>
            <CardDescription>
              {isMonitoring ? "Monitoring is active." : "Monitoring is off."}
            </CardDescription>
          </div>
          <div className="flex items-center space-x-2">
            <Label htmlFor="monitoring-switch">{isMonitoring ? 'ON' : 'OFF'}</Label>
            <Switch id="monitoring-switch" checked={isMonitoring} onCheckedChange={handleToggleMonitoring} />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className={`p-4 rounded-lg flex items-center gap-4 ${hasMicPermission === true ? 'bg-green-500/10' : 'bg-muted'}`}>
            <Mic className={`h-6 w-6 ${hasMicPermission === true ? 'text-green-600' : 'text-muted-foreground'}`} />
            <div>
              <h4 className="font-semibold">Distress Sound Detection</h4>
              <p className="text-sm text-muted-foreground">
                {hasMicPermission === true ? 'Microphone active.' : 'Requires microphone permission.'}
              </p>
            </div>
          </div>

          <div className={`p-4 rounded-lg flex items-center gap-4 ${hasMotionPermission === true ? 'bg-green-500/10' : 'bg-muted'}`}>
            <Smartphone className={`h-6 w-6 ${hasMotionPermission === true ? 'text-green-600' : 'text-muted-foreground'}`} />
            <div>
              <h4 className="font-semibold">Fall Detection (Accelerometer)</h4>
              <p className="text-sm text-muted-foreground">
                {hasMotionPermission === true ? 'Device motion active.' : 'Requires motion sensor permission.'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card className="mt-6">
        <CardHeader>
            <CardTitle>Hackathon Demo Controls</CardTitle>
            <CardDescription>Shake your device to simulate a fall, or use the button below.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row gap-4">
            <Button variant="destructive" onClick={() => triggerEmergency('Distress Call Detected')} className="flex-1">
                <PhoneCall className="mr-2 h-4 w-4" /> Simulate Distress Call
            </Button>
        </CardContent>
      </Card>

      <AlertDialog open={emergencyState === 'TRIGGERED'}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle className="text-2xl text-destructive flex items-center gap-2">
                    <AlertTriangle className="h-8 w-8"/> Emergency Detected: {emergencyType}
                </AlertDialogTitle>
                <AlertDialogDescription>
                    An emergency alert will be sent to your contacts in {countdown} seconds.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <Progress value={(countdown / 30) * 100} className="h-3" />
            <AlertDialogFooter>
                <Button onClick={cancelEmergency} variant="secondary" size="lg" className="w-full">
                    <ShieldCheck className="mr-2 h-5 w-5" /> I'm Okay (Cancel Alert)
                </Button>
            </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
