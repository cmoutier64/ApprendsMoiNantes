import Menu from "@/components/profil/Menu";
import { useAuthUser } from "@/components/providers/userProvider";
import Title from "@/components/Title";
import { cookies } from "next/headers";

export default async function Profil({ children }) {
    const token = (await cookies()).get("authToken")?.value;

    const user = JSON.parse(Buffer.from(token, "base64").toString("utf-8"));
    const menuList = ['Profil']

    if (user.role == 'PROFESSOR' && user.validation_status !== 'VALIDATED') {
        menuList.push("Certification")
    }

    switch (user.role) {
        case "PARENT": menuList.push("Enfants", "Reservations")
        case "PROFESSOR": menuList.push()
    }

    return (
        <div className="flex w-full flex-row p-5 gap-5">
            <div className="w-[30%] px-6 py-8 flex flex-col gap-8 fixed">
                <div className="flex flex-col ">
                    <Title>
                        Bonjour {user.firstname}
                    </Title>
                    <p className="text-sm text-neutral">
                        Bienvenue sur votre compte.
                    </p>
                </div>
                <Menu MenuList={menuList} authUser={user} />

            </div>
            <div className="ml-[30%] w-full">
                {children}
            </div>
        </div>
    )
}