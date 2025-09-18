import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AITherapistChat } from "./ai-therapist-chat";
import { Heart } from "lucide-react";

export default function AITherapistPage() {
  return (
    <div className="container mx-auto max-w-4xl h-full flex flex-col">
       <div className="flex items-center gap-4 py-4">
         <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Heart className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">AI Therapist</h1>
            <p className="text-muted-foreground">
              A safe space to talk. Your conversation is stored locally and anonymously.
            </p>
          </div>
      </div>
      <div className="flex-1 flex flex-col min-h-0">
        <AITherapistChat />
      </div>
    </div>
  );
}
