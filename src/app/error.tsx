"use client";

import * as React from "react";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    // Log error securely
    console.error("Runtime exception captured:", error);
  }, [error]);

  return (
    <main className="min-h-screen flex items-center justify-center py-24 bg-canvas text-primary-text">
      <Container size="narrow" className="text-center">
        <Badge variant="default" size="md" className="mb-6 border-red-500/30 text-red-400">
          System Exception
        </Badge>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight mb-6">
          An unexpected interruption <span className="font-editorial italic font-normal text-cyan">occurred</span>
        </h1>
        <p className="font-body text-secondary-text text-base max-w-md mx-auto mb-10 leading-relaxed">
          The application encountered an unhandled state. Our telemetry has captured the trace.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Button variant="primary" size="md" onClick={() => reset()}>
            Attempt Recovery
          </Button>
        </div>
      </Container>
    </main>
  );
}

