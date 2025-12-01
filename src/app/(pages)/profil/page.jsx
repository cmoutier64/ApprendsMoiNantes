import Image from "next/image";

export default function Profil() {
    return (<>
        <Image 
            src="/chara.svg"
            width={400}
            height={400}
            alt="profil icon"
        />
        <Image 
            src="/chara1.svg"
            width={400}
            height={400}
            alt="profil icon"
        />
        <p>PROFIL</p>
    </>)
}