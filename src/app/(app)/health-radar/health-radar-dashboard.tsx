
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import Image from 'next/image';
import { Sun, Wind, Leaf, AlertTriangle, ShieldCheck, QrCode, Loader2 } from 'lucide-react';
import { MOCK_DATA, type Scenario, type UserProfile } from './mock-data';
import { getHealthAdvice, GetHealthAdviceOutput } from '@/ai/flows/get-health-advice';

function RiskDial({ score }: { score: number }) {
  const clampedScore = Math.min(Math.max(score, 0), 100);
  const circumference = 2 * Math.PI * 40; // 2 * pi * radius
  const strokeDashoffset = circumference - (clampedScore / 100) * circumference;
  const angle = (clampedScore / 100) * 180; // Map 0-100 score to 0-180 degrees

  const getColor = (s: number) => {
    if (s > 75) return 'hsl(var(--destructive))';
    if (s > 40) return 'hsl(var(--chart-2))';
    return 'hsl(var(--chart-1))';
  };
  const color = getColor(clampedScore);

  return (
    <div className="relative w-48 h-24 flex items-end justify-center">
      <svg viewBox="0 0 100 50" className="w-full h-full overflow-visible">
        {/* Background track */}
        <path
          d="M10 50 A 40 40 0 0 1 90 50"
          stroke="hsl(var(--muted))"
          strokeWidth="10"
          fill="none"
          strokeLinecap="round"
        />
        {/* Foreground progress */}
        <path
          d="M10 50 A 40 40 0 0 1 90 50"
          stroke={color}
          strokeWidth="10"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-1000 ease-out"
        />
        {/* Score text on the path */}
        <text
          x="50"
          y="50"
          textAnchor="middle"
          dy="-15"
          className="fill-foreground font-bold text-lg transition-all duration-1000 ease-out"
          style={{ transform: `rotate(${angle}deg)`, transformOrigin: '50px 50px' }}
        >
          {clampedScore}
        </text>
         <text x="50" y="45" textAnchor="middle" className="text-xs fill-muted-foreground font-medium">
          RISK SCORE
        </text>
      </svg>
    </div>
  );
}


function Heatmap() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Health Safety Heatmap</CardTitle>
                <CardDescription>Real-time risk zones in your city.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-muted">
                    <Image src="https://picsum.photos/seed/citymap/600/400" alt="City Map" layout="fill" objectFit="cover" />
                    <div className="absolute inset-0 bg-black/10"></div>
                    {/* Mock heat points */}
                    <div className="absolute top-[20%] left-[30%] w-16 h-16 bg-red-500/50 rounded-full blur-lg animate-pulse"></div>
                    <div className="absolute top-[50%] left-[60%] w-24 h-24 bg-red-500/60 rounded-full blur-xl animate-pulse"></div>
                    <div className="absolute top-[60%] left-[20%] w-12 h-12 bg-yellow-500/50 rounded-full blur-md"></div>
                     <div className="absolute top-[30%] left-[75%] w-20 h-20 bg-green-500/40 rounded-full blur-lg"></div>
                </div>
            </CardContent>
        </Card>
    );
}

const userProfile: UserProfile = {
  id: 'user1',
  name: 'Alex Doe',
  age: 28,
  conditions: ['Asthma', 'Pollen Allergy'],
};


export function HealthRadarDashboard() {
  const [selectedScenario, setSelectedScenario] = useState<Scenario>(MOCK_DATA[0]);
  const [advice, setAdvice] = useState<GetHealthAdviceOutput | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchAdvice() {
      setIsLoading(true);
      try {
        const result = await getHealthAdvice({
          userProfile: { age: userProfile.age, conditions: userProfile.conditions },
          environmentalData: selectedScenario.data,
          riskLevel: selectedScenario.risk.level,
        });
        setAdvice(result);
      } catch (error) {
        console.error("Failed to get health advice:", error);
        setAdvice({
            advice: "Could not retrieve AI-powered advice. Check your connection.",
            detailedExplanation: "There was an error communicating with the AI service. Please try again later."
        });
      } finally {
        setIsLoading(false);
      }
    }
    fetchAdvice();
  }, [selectedScenario]);

  const handleScenarioChange = (scenarioId: string) => {
    const newScenario = MOCK_DATA.find(s => s.id === scenarioId);
    if (newScenario) {
      setSelectedScenario(newScenario);
    }
  };

  const riskColor = selectedScenario.risk.level === 'High' || selectedScenario.risk.level === 'Critical'
    ? 'destructive'
    : selectedScenario.risk.level === 'Moderate'
    ? 'default'
    : 'default';

  const riskIcon = selectedScenario.risk.level === 'High' || selectedScenario.risk.level === 'Critical'
    ? <AlertTriangle className="h-4 w-4" />
    : <ShieldCheck className="h-4 w-4" />;
  
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Live Health Radar</CardTitle>
          <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between">
            <CardDescription>
              Displaying personalized risk for an <strong>{userProfile.age}-year-old</strong> with <strong>{userProfile.conditions.join(', ')}</strong>.
            </CardDescription>
            <Select onValueChange={handleScenarioChange} defaultValue={selectedScenario.id}>
              <SelectTrigger className="w-full sm:w-[280px]">
                <SelectValue placeholder="Select a location/scenario" />
              </SelectTrigger>
              <SelectContent>
                {MOCK_DATA.map(scenario => (
                  <SelectItem key={scenario.id} value={scenario.id}>{scenario.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="md:col-span-1 p-6 flex flex-col justify-center items-center">
            <RiskDial score={selectedScenario.risk.score} />
          </Card>
          <div className="md:col-span-2 space-y-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <Card>
                <CardHeader className="p-3">
                  <CardTitle className="text-sm font-medium flex items-center justify-center gap-2"><Wind className="h-4 w-4"/>AQI</CardTitle>
                </CardHeader>
                <CardContent className="p-3">
                  <p className="text-2xl font-bold">{selectedScenario.data.airQuality.value}</p>
                  <p className="text-xs text-muted-foreground">{selectedScenario.data.airQuality.category}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="p-3">
                  <CardTitle className="text-sm font-medium flex items-center justify-center gap-2"><Leaf className="h-4 w-4"/>Pollen</CardTitle>
                </CardHeader>
                <CardContent className="p-3">
                  <p className="text-2xl font-bold">{selectedScenario.data.pollen.value}</p>
                  <p className="text-xs text-muted-foreground">{selectedScenario.data.pollen.category}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="p-3">
                  <CardTitle className="text-sm font-medium flex items-center justify-center gap-2"><Sun className="h-4 w-4"/>UV Index</CardTitle>
                </CardHeader>
                <CardContent className="p-3">
                  <p className="text-2xl font-bold">{selectedScenario.data.uvIndex.value}</p>
                  <p className="text-xs text-muted-foreground">{selectedScenario.data.uvIndex.category}</p>
                </CardContent>
              </Card>
            </div>
             <Card>
                <CardHeader>
                    <CardTitle className="flex justify-between items-center">
                        <span className="text-lg">AI Health Advisor</span>
                        {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : 
                            (selectedScenario.risk.level === 'High' || selectedScenario.risk.level === 'Critical' ? <AlertTriangle className="h-5 w-5 text-destructive" /> : <ShieldCheck className="h-5 w-5 text-green-500" />)}
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                    <p className="font-bold text-primary text-lg">{advice?.advice}</p>
                    <p className="text-muted-foreground text-sm">{advice?.detailedExplanation}</p>
                </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Heatmap />
        <Card className="flex flex-col justify-center">
          <CardHeader>
            <CardTitle>Shareable Health Report</CardTitle>
            <CardDescription>Share an anonymized snapshot of your current risk profile with your doctor or family.</CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Dialog>
              <DialogTrigger asChild>
                <Button>
                  <QrCode className="mr-2 h-4 w-4" />
                  Generate QR Code
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-xs">
                <DialogHeader>
                  <DialogTitle>Share Your Report</DialogTitle>
                  <DialogDescription>
                    Anyone with this QR code can view a temporary, anonymized summary of your health radar.
                  </DialogDescription>
                </DialogHeader>
                <div className="p-4 bg-white rounded-lg">
                    <Image
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(JSON.stringify({profile: userProfile, scenario: selectedScenario}))}`}
                        width={250}
                        height={250}
                        alt="QR Code for health report"
                        className="mx-auto"
                    />
                </div>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
