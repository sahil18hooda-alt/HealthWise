import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SentinelDashboard } from "./sentinel-dashboard";
import { Siren } from "lucide-react";
import type { EmergencyProfile } from "./types";

// Dummy data for the demo
const dummyProfile: EmergencyProfile = {
  name: "Jane Doe",
  age: 72,
  bloodType: "O+",
  medicalConditions: ["Hypertension", "Type 2 Diabetes"],
  allergies: ["Penicillin"],
  medications: [
    { name: "Lisinopril", dosage: "10mg daily" },
    { name: "Metformin", dosage: "500mg twice daily" },
  ],
  emergencyContacts: [
    { name: "John Doe", relationship: "Son", phone: "555-123-4567" },
    { name: "Dr. Emily Carter", relationship: "Primary Care Physician", phone: "555-987-6543" },
  ],
};


export default function HealthSentinelPage() {
  return (
    <div className="container mx-auto max-w-4xl">
      <div className="flex items-center gap-4 mb-6">
         <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
            <Siren className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">AI Health Sentinel</h1>
            <p className="text-muted-foreground">
              Your silent guardian for emergencies. Monitoring can be activated when you're alone.
            </p>
          </div>
      </div>
      <SentinelDashboard emergencyProfile={dummyProfile} />
    </div>
  );
}
