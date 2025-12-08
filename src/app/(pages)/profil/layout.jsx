import Image from "next/image";

export default function Profil({children}) {
    return (
        <div className="flex min-h-screen w-full flex-row">
            <div className="bg-black w-3/10 ">

            </div>
            <div className="bg-red-800 w-7/10">
                {children}
            </div>
        </div>
    )
}