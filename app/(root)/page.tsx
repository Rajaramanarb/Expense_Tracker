import { auth } from "@/auth";
import Image from "next/image";

export default async function Home() {
  const session = await auth();

  console.log(session);
  return (
    <>
      <h1 className="h1-bold">Welcome</h1>
      <h1 className="h1-bold font-inter">Welcome (Inter)</h1>
    </>
  );
}
