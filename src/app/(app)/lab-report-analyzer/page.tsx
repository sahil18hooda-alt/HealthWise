import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LabReportForm } from "./lab-report-form";
import { Beaker } from "lucide-react";

export default function LabReportAnalyzerPage() {
  return (
    <div className="container mx-auto max-w-4xl">
      <Card className="shadow-lg">
        <CardHeader>
           <div className="flex items-center gap-4">
             <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Beaker className="h-6 w-6" />
              </div>
              <div>
                <CardTitle className="text-2xl">AI Lab Report Analyzer</CardTitle>
                <CardDescription>
                  Upload an image or PDF of your lab report to get an AI-powered analysis and recommendations.
                </CardDescription>
              </div>
          </div>
        </CardHeader>
        <CardContent>
          <LabReportForm />
        </CardContent>
      </Card>
    </div>
  );
}
