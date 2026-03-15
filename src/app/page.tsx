import { redirect } from "next/navigation";
import { auth } from "@/auth";

export default async function Home() {
  const session = await auth();

  if (!session) {
    redirect("/auth/login");
  }

  const role = session.user.role;

  if (role === "SUPER_ADMIN" || role === "ADMIN") {
    redirect("/dashboard/admin");
  } else if (role === "TEACHER") {
    redirect("/dashboard/teacher");
  } else if (role === "PARENT") {
    redirect("/dashboard/parent");
  }

  redirect("/auth/login");
}
