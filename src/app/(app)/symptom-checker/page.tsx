import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SymptomCheckerForm } from "./symptom-checker-form";

export default function SymptomCheckerPage() {
  return (
    <div className="container mx-auto max-w-4xl">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl">AI Symptom Checker</CardTitle>
          <CardDescription>
            Describe your symptoms, and our AI will analyze them to suggest possible conditions and a course of action. This tool does not provide medical advice.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SymptomCheckerForm />
        </CardContent>
      </Card>
    </div>
  );
}
