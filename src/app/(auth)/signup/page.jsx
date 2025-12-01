"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { userService } from "@/services/UserService";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");

  async function handleSignup() {
    await userService.login(email, password);
    router.push("/")
  }


  return (
    <div className="flex items-center justify-center bg-base-200">
      <div className="card shadow-lg bg-base-100">
        <div className="card-body">
          <h2 className="text-center text-2xl font-bold mb-4">Création de compte</h2>
          <div className="mb-4">
            <label className="label">
              <span className="label-text">Prénom</span>
            </label>
            <input
              type="text"
              placeholder="Prénom"
              className="input input-bordered input-primary w-full"
              value={firstname}
              onChange={(e) => setFirstname(e.target.value)}
            />
          </div>
          <div className="mb-4">
            <label className="label">
              <span className="label-text">Nom</span>
            </label>
            <input
              type="text"
              placeholder="Nom"
              className="input input-bordered input-primary w-full"
              value={lastname}
              onChange={(e) => setLastname(e.target.value)}
            />
          </div>
          <div className="mb-4">
            <label className="label">
              <span className="label-text">Adresse email</span>
            </label>
            <input
              type="email"
              placeholder="example@email.com"
              className="input input-bordered input-primary w-full"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="mb-2">
            <label className="label">
              <span className="label-text">Mot de passe</span>
            </label>
            <input
              type="password"
              placeholder="••••••••"
              className="input input-bordered input-primary w-full"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="mb-2">
            <label className="label">
              <span className="label-text">Répéter mot de passe</span>
            </label>
            <input
              type="password"
              placeholder="••••••••"
              className="input input-bordered input-primary w-full"
              value={repeatPassword}
              onChange={(e) => setRepeatPassword(e.target.value)}
            />
          </div>

          <div className="flex justify-between mb-4 text-sm">
            <button
              onClick={() => router.push("/login")}
              className="text-blue-500 hover:underline cursor-pointer"
            >
              Déja un compte la team?
            </button>
            <button
              onClick={() => toast("Mot de passe oublié ?")}
              className="text-blue-500 hover:underline cursor-pointer"
            >
              Mot de passe oublié ?
            </button>
          </div>

          <button
            onClick={handleSignup}
            className="btn btn-primary w-full"
          >
            Créer un compte
          </button>
        </div>
      </div>
    </div>
  );
}
