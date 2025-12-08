"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { userService } from "@/services/UserService";
import Image from "next/image";
import Title from "@/components/Title";

export default function LoginPage() {
  const router = useRouter();
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");

  const [toggleRole, setToggleRole] = useState(false);

  async function handleLogin() {
    const role = !toggleRole ? "PARENT" : "PROFESSEUR"
    await userService.signup({firstname, lastname, email, password, repeatPassword, role})
    
    router.push("/");
    
  }

  function toggle() {
    setToggleRole(!toggleRole);
  }
  return (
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
        <Title>Créer un compte</Title>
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
          <div className="flex gap-5">
            <span className={`transition-colors duration-500 ${!toggleRole ? "text-primary" : "text-accent"}`}>
              Compte Parent
            </span>
            <input 
              type="checkbox"
              className="toggle input-primary border-neutral"
              checked={toggleRole}
              onChange={toggle}
            />
            <span className={`transition-colors  duration-500 ${toggleRole ? "text-primary" : "text-accent"}`}>
              Compte Professeur
            </span>
          </div>

          <div className="flex flex-row gap-10">
              <label className="w-full">
                Nom
              
              <input
                type="text"
                placeholder="NOM"
                className="input input-bordered grow input-neutral"
                value={lastname}
                onChange={(e) => setLastname(e.target.value)}
              />
              </label>

              <label className="w-full">
                Prénom
              
                <input
                  type="text"
                  placeholder="Prénom"
                  className="input input-bordered input-neutral"
                  value={firstname}
                  onChange={(e) => setFirstname(e.target.value)}
                />
              </label>
          </div>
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
          </div>

          <div>
            <label>
              Répéter mot de passe
            </label>
            <input
              type="password"
              placeholder="••••••••"
              className="input input-bordered input-neutral w-full"
              value={repeatPassword}
              onChange={(e) => setRepeatPassword(e.target.value)}
            />
          </div>
          <div>
            <button
              onClick={handleLogin}
              className="btn btn-primary flex grow-0 text-white"
            >
              Créer un compte
            </button>
            <button
              onClick={() => router.push("/login")}
              className="hover:underline text-sm cursor-pointer"
            >
              Vous avez déjà un compte ? Connectez-vous.
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
