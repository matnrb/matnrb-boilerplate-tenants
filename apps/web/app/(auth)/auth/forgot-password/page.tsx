import { ForgotPasswordForm } from "@/features/auth";
import { Logo } from "@/components/logo";

export default function Page() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex justify-center">
          <Logo size="lg" />
        </div>
        <ForgotPasswordForm />
      </div>
    </div>
  );
}
