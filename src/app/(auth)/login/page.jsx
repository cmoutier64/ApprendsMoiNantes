"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { userService } from "@/services/UserService";
import Link from "next/link";
import Image from "next/image";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleLogin() {
    await userService.login(email, password);
    router.push("/")
  }


  return (
    <div className="flex items-center justify-center bg-base-200">
      <div className="card shadow-lg bg-base-100">
        <div className="card-body">
          <h2 className="text-center text-2xl font-bold mb-4">Connexion</h2>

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

          <div className="flex justify-between mb-4 text-sm">
            <button
              onClick={() => router.push("/signup")}
              className="text-blue-500 hover:underline cursor-pointer"
            >
              Créer un compte
            </button>
            <button
              onClick={() => toast("Mot de passe oublié ?")}
              className="text-blue-500 hover:underline cursor-pointer"
            >
              Mot de passe oublié ?
            </button>
          </div>

          <button
            onClick={handleLogin}
            className="btn btn-primary w-full"
          >
            Se connecter
          </button>
        </div>
      </div>
    </div>
  );
}
