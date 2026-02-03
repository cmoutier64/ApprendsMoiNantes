import Header from "@/components/Header";
import { cookies } from "next/headers";
import UserProvider from "@/components/providers/userProvider";
import AOSProvider from "@/components/providers/AOSProvider";

export default async function PageLayout({ children }) {
  const token = (await cookies()).get("authToken")?.value;

  const user = token ? JSON.parse(Buffer.from(token, "base64").toString("utf-8")) : null;

  return (
    <>
      <Header isConnect={user} />
      <div className="flex justify-center mt-16 min-h-[calc(100vh-4rem)] bg-base-200">
        <UserProvider initialUser={user}>
          <AOSProvider>
            {children}
          </AOSProvider>
        </UserProvider>
      </div>
    </>
  );
}
