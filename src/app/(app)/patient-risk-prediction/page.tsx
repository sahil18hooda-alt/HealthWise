import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PatientRiskPredictionForm } from "./patient-risk-prediction-form";
import { Activity } from "lucide-react";

export default function PatientRiskPredictionPage() {
  return (
    <div className="container mx-auto max-w-5xl">
      <Card className="shadow-lg">
        <CardHeader>
          <div className="flex items-center gap-4">
             <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Activity className="h-6 w-6" />
              </div>
              <div>
                <CardTitle className="text-2xl">Predictive Patient Risk Model</CardTitle>
                <CardDescription>
                  Calculate risk scores for readmission or complications using patient health data.
                </CardDescription>
              </div>
          </div>
        </CardHeader>
        <CardContent>
          <PatientRiskPredictionForm />
        </CardContent>
      </Card>
    </div>
  );
}
