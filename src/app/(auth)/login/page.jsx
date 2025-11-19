"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { userService } from "@/services/UserService";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [user, setUser] = useState({});
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  
  // Fonction pour vérifier la connexion
  const checkLogin = async () => {
    const user = await userService.fetchLogin();
    if (user) setAuthUser(user);
  };

  useEffect(() => {
    checkLogin(); // check token existant à chaque mount
  }, []);

  async function handleLogin() {
    try {
      console.log(email, password)
      await userService.login(email, password);
      router.push("/")
    } catch (err) {
      console.error(err);
    }
  }


  return (
    <div className="flex items-center justify-center bg-base-200">
      <Link href="/signup">
        <button className="btn btn-primary">
          Aller à l'autre vue
        </button>
      </Link>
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
              onClick={() => toast("Créer un compte")}
              className="text-blue-500 hover:underline"
            >
              Créer un compte
            </button>
            <button
              onClick={() => toast("Mot de passe oublié ?")}
              className="text-blue-500 hover:underline"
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
      {user && (
        <div
          key={user.id}
          className="card bg-base-100 shadow-md hover:shadow-xl transition-shadow duration-300"
        >
          <div className="card-body">
            <h2 className="card-title text-lg font-bold">
              {user.firstname} {user.lastname}
            </h2>
            <div>
              <p className="text-gray-300">Email: {user.email}</p>
            </div>
            <p className="badge badge-outline mt-2">{user.role}</p>
          </div>
        </div>
      )}
    </div>
  );
}
