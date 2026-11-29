// Log in (Figma: Log in screen). Reached from Welcome or the Sign up screen's link.
// _layout.tsx shows these screens only while nobody is signed in.
import { router } from "expo-router";

import { AuthForm } from "../../components/AuthForm";
import { useSession } from "../../context/SessionContext";

export default function LoginScreen() {
  const { signIn } = useSession();
  return (
    <AuthForm
      title="Log in"
      bubble="smiley"
      submitLabel="Log in"
      onSubmit={signIn}
      switchLabel="New here? Create an Account"
      // replace, not push, so switching back and forth doesn't stack screens.
      onSwitch={() => router.replace("/signup")}
    />
  );
}
