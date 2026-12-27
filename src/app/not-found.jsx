import ErrorState from "@/components/ErrorState";

export default function NotFound() {
  return (
    <ErrorState
      code="404"
      title="Page not found"
      message="This page seems to have been recycled. The link may be broken, or the page may have moved."
    />
  );
}
