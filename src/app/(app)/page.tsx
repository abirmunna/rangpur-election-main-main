import { redirect } from "next/navigation";
import { auth } from "@/auth";

const Index = async () => {
  const session = await auth();

  // Redirect to dashboard if authenticated, otherwise to login
  if (session?.user) {
    redirect("/dashboard");
  } else {
    redirect("/login");
  }
};

export default Index;
