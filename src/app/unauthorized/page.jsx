import ErrorState from "@/components/ErrorState";

export default function UnauthorizedPage() {
  return (
    <ErrorState
      code="401"
      title="Unauthorized"
      message="You need to log in to view this page. Please sign in with your EcoCollect account."
      primaryHref="/login"
      primaryLabel="Go to Login"
    />
  );
}
