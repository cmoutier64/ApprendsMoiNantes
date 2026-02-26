"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { userService } from "@/services/UserService";
import Image from "next/image";
import Title from "@/components/Title";
import SelectProfileDialog from "@/components/login/SelectProfileDialog";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [profiles, setProfiles] = useState([]);


  async function handleLogin(profile) {
    await userService.login({ 
          id: profile.owner_id,
          profile_id: profile.id,
          role: profile.role,
          firstname: profile.firstname,
          lastname: profile.lastname,
          email,
          password
    });
    router.push("/")
  }

  const openProfilesModal = async () => {
    const datas = await userService.preLogin(email, password);
    if (datas) {
      if (datas.length === 1)
        handleLogin(datas[0])
      else {
        setProfiles(datas)
        document.getElementById("profiles_modal").showModal()
      }
    }
  };


  return (<>
    <div className="flex min-h-screen flex-row"> 
      <div className="relative w-1/2">
      <Image 
        className="object-content p-10" 
        src="/login_chara.svg"
        fill
        alt="mathiou icon"
      />
      <div className="absolute inset-0 bg-neutral/2"></div>
    </div>
      <div className="flex flex-col w-1/2 bg-white p-30">
        <Title>Se connecter</Title>
        <div className="flex flex-col gap-2">
          <button className="btn bg-base-100 text-primary border-neutral">
            <img src="/icons/google.svg" alt="Google logo" className="w-4 h-4"/>
            Continuer avec Google
          </button>
          <button className="btn bg-base-100 text-primary border-neutral">
            <img src="/icons/x.svg" alt="X logo" className="w-4 h-4"/>
            Continuer avec X
          </button>
        </div>
        <div className="flex items-center my-6">
          <div className="grow h-px bg-accent"></div>
          <span className="px-3">OU</span>
          <div className="grow h-px bg-accent"></div>
        </div>
        <div className="flex flex-col gap-5">
          <div>
            <label>
              Adresse email
            </label>
            <input
              type="email"
              placeholder="example@email.com"
              className="input input-bordered input-neutral w-full"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label>
              Mot de passe
            </label>
            <input
              type="password"
              placeholder="••••••••"
              className="input input-bordered input-neutral w-full"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <div className="flex justify-end mb-4 text-sm">
            <button
              onClick={() => toast("Mot de passe oublié ?")}
              className="hover:underline cursor-pointer"
            >
              Mot de passe oublié ?
            </button>
          </div>
          </div>

          

          <div>
            <button
              onClick={openProfilesModal}
              className="btn btn-primary flex grow-0 text-white"
            >
              Se connecter
            </button>
            <button
              onClick={() => router.push("/signup")}
              className="hover:underline text-sm cursor-pointer"
            >
              Vous n'avez pas de compte ? Créez-en un.
            </button>
          </div>
        </div>
      </div>
    </div>
    <SelectProfileDialog handleLogin={handleLogin} profiles={profiles}/>
    </>
  );
}
