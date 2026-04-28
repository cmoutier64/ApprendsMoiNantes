import Header from "@/components/Header";
import { cookies } from "next/headers";
import UserProvider from "@/components/providers/userProvider";
import AOSProvider from "@/components/providers/AOSProvider";


export default async function PageLayout({ children }) {
  const token = (await cookies()).get("authToken")?.value;

  const user = token ? JSON.parse(Buffer.from(token, "base64").toString("utf-8")) : null;

  // La bannière de suspension (~36px) s'ajoute au header sur /compte-suspendu
  const hasBanner = user?.status === 'SUSPENDU';

  return (
    <>
      <Header isConnect={user} />
      <div className={`flex flex-col items-center ${hasBanner ? 'mt-24' : 'mt-16'} min-h-[calc(100vh-4rem)] bg-base-200 w-full`}>
        <UserProvider initialUser={user}>
          <AOSProvider>

            <div className="w-full flex justify-center flex-1">
              {children}
            </div>
          </AOSProvider>
        </UserProvider>
      </div>
    </>
  );
}
