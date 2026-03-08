import Header from "@/components/Header";
import { cookies } from "next/headers";
import UserProvider from "@/components/providers/userProvider";
import AOSProvider from "@/components/providers/AOSProvider";
import ValidationAlert from "@/components/ValidationAlert";

export default async function PageLayout({ children }) {
  const token = (await cookies()).get("authToken")?.value;

  const user = token ? JSON.parse(Buffer.from(token, "base64").toString("utf-8")) : null;

  return (
    <>
      <Header isConnect={user} />
      <div className="flex flex-col items-center mt-16 min-h-[calc(100vh-4rem)] bg-base-200 w-full">
        <UserProvider initialUser={user}>
          <AOSProvider>
            {user?.role === 'PROFESSOR' && user?.validation_status !== 'VALIDATED' && (
              <ValidationAlert/>
            )}
            <div className="w-full flex justify-center flex-1">
              {children}
            </div>
          </AOSProvider>
        </UserProvider>
      </div>
    </>
  );
}
