import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AITherapistChat } from "./ai-therapist-chat";
import { Bot } from "lucide-react";

export default function AITherapistPage() {
  return (
    <div className="container mx-auto max-w-4xl h-full flex flex-col">
      <Card className="shadow-lg flex-1 flex flex-col">
        <CardHeader>
           <div className="flex items-center gap-4">
             <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Bot className="h-6 w-6" />
              </div>
              <div>
                <CardTitle className="text-2xl">AI Therapist</CardTitle>
                <CardDescription>
                  A safe space to talk. Your conversation is private and not stored.
                </CardDescription>
              </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col">
          <AITherapistChat />
        </CardContent>
      </Card>
    </div>
  );
}
