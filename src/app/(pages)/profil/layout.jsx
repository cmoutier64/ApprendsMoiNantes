import Menu from "@/components/profil/Menu";
import Title from "@/components/Title";
import { cookies } from "next/headers";



export default async function Profil({ children }) {
    const token = (await cookies()).get("authToken")?.value;
    const user = JSON.parse(Buffer.from(token, "base64").toString("utf-8"));

    const profilMenus = [
        { name: "Profil", path: "profil" }
    ]

    if (user.role !== "STUDENT") {
        profilMenus.push({ name: "Moyen de paiement", path: "payments" })
    }

    return (
        <div className="flex w-full flex-row p-5 gap-5">
            <div className="w-[25%] px-6 flex flex-col gap-8 fixed">
                {/* <div className="flex flex-col ">
                    <Title>
                        Bonjour {user.firstname}
                    </Title>
                    <p className="text-sm text-neutral">
                        Bienvenue sur votre compte.
                    </p>
                </div> */}
                <Menu MenuList={profilMenus} mainPage="profil" authUser={user} />


            </div>
            <div className="ml-[25%] w-full">
                <div className="bg-white p-6 rounded-lg flex flex-col gap-5">
                    {children}
                </div>
            </div>
        </div>
    )
}