
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { HealthSandboxForm } from "./health-sandbox-form";
import { HeartCircuit } from "lucide-react";

export default function DigitalTwinPage() {
  return (
    <div className="container mx-auto max-w-5xl">
       <div className="flex items-center gap-4 mb-6">
         <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <HeartCircuit className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Digital Twin Health Sandbox</h1>
            <p className="text-muted-foreground">
              An AI that simulates your future self. Test drive lifestyle changes before you do them.
            </p>
          </div>
      </div>
      <HealthSandboxForm />
    </div>
  );
}

