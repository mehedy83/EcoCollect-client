"use client";

import ErrorState from "@/components/ErrorState";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }) {
  return (
    <ErrorState
      code="500"
      title="Something went wrong"
      message="An unexpected error occurred on our side. Please try again — if it keeps happening, contact EcoCollect support."
      secondary={
        <Button variant="outline" size="lg" onClick={() => reset()}>
          Try again
        </Button>
      }
    />
  );
}
