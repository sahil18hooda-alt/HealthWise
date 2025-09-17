import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ClinicalNoteForm } from "./clinical-note-form";
import { FileText } from "lucide-react";

export default function ClinicalDocumentationPage() {
  return (
    <div className="container mx-auto max-w-4xl">
      <Card className="shadow-lg">
        <CardHeader>
           <div className="flex items-center gap-4">
             <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <FileText className="h-6 w-6" />
              </div>
              <div>
                <CardTitle className="text-2xl">Automated Clinical Documentation</CardTitle>
                <CardDescription>
                  Input a patient-doctor conversation to generate a structured clinical note in SOAP format.
                </CardDescription>
              </div>
          </div>
        </CardHeader>
        <CardContent>
          <ClinicalNoteForm />
        </CardContent>
      </Card>
    </div>
  );
}
