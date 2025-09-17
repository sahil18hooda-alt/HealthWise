import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MedicationInteractionForm } from "./medication-interaction-form";

export default function MedicationInteractionPage() {
  return (
    <div className="container mx-auto max-w-4xl">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl">Medication Interaction Checker</CardTitle>
          <CardDescription>
            Enter a list of medications to check for potential drug-drug interactions. Always consult a healthcare professional for medical advice.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <MedicationInteractionForm />
        </CardContent>
      </Card>
    </div>
  );
}
