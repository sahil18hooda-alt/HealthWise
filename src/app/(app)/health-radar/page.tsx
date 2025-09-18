
import { Sun, Wind, Leaf } from "lucide-react";
import { HealthRadarDashboard } from "./health-radar-dashboard";

export default function HealthRadarPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Leaf className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">AI Health Radar</h1>
          <p className="text-muted-foreground">
            Your personalized guide to navigating daily environmental health risks.
          </p>
        </div>
      </div>
      <HealthRadarDashboard />
    </div>
  );
}
