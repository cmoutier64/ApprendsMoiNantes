import Menu from "@/components/profil/Menu";
import Title from "@/components/Title";
import { cookies } from "next/headers";

const dashboardMenus = {
    ALL: [
        
    ],
    STUDENT: [
        { name: "Sessions", path: "children-session-requests" }
    ],
    PARENT: [
        { name: "Sessions", path: "session-requests" },
        { name: "Profils enfants", path: "children" },
    ],
    PROFESSOR: [
        { name: "Calendrier", path: "calendar" },
        { name: "Sessions", path: "session-requests" },
        { name: "Certification", path: "certification" },
       // { name: "Paiements", path: "payments" }
    ],
    ADMIN: [
        { name: "Utilisateurs", path: "users" },
        { name: "Demandes de certification", path: "certif-requests" }
    ]
}

export default async function Dashboard({ children }) {
    const token = (await cookies()).get("authToken")?.value;

    const user = JSON.parse(Buffer.from(token, "base64").toString("utf-8"));
    let menuList = [...dashboardMenus.ALL, ...dashboardMenus[user.role]]

    return (
        <div className="flex w-full flex-row p-5 gap-5">
            <div className="w-[25%] px-6 flex flex-col gap-8 fixed">
                {/* <div className="flex flex-col ">
                    <Title>
                        Bonjour {user.firstname}
                    </Title>
                    <p className="text-sm text-neutral">
                        Bienvenue sur votre espace personnel.
                    </p>
                </div> */}
                <Menu MenuList={menuList} mainPage="dashboard" authUser={user} />


            </div>
            <div className="ml-[25%] w-full flex flex-col">
                <div className="bg-white p-6 rounded-lg flex flex-col gap-5 flex-1 min-h-0 relative">
                    {children}
                </div>
            </div>
        </div>
    )
}