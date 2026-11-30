// Sign Up (Figma: Sign Up screen). Reached from Welcome or the Log in screen's link.
// After signing up, _layout.tsx moves on to Location Access, then username setup.
import { router } from "expo-router";

import { AuthForm } from "../../components/AuthForm";
import { useSession } from "../../context/SessionContext";

export default function SignUpScreen() {
  const { signUp } = useSession();
  return (
    <AuthForm
      title="Sign Up"
      bubble="plain"
      submitLabel="Sign up"
      onSubmit={signUp}
      switchLabel="Have an Account? Log in"
      // replace, not push, so switching back and forth doesn't stack screens.
      onSwitch={() => router.replace("/login")}
    />
  );
}
