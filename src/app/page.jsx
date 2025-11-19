"use client"

import { useEffect, useState } from "react";
import { userService } from "@/services/UserService";

export default function Home() {
  const [users, setUsers] = useState([])
  const [authUser, setAuthUser] = useState({})

  // Fonction pour vérifier la connexion
  const checkLogin = async () => {
    const user = await userService.fetchLogin();
    if (user) setAuthUser(user);
  };

  // Fonction pour charger tous les utilisateurs
  const loadAllUsers = async () => {
    const allUsers = await userService.fetchAllUsers();
    if (allUsers) setUsers(allUsers);
  };

  useEffect(() => {
    checkLogin(); // check token existant à chaque mount
  }, []);

  return (
   <div className="p-6">
      {authUser && (     
      <div
        key={authUser.id}
        className="card bg-base-100 shadow-md hover:shadow-xl transition-shadow duration-300 mb-5"
      >
        <div className="card-body">
          <h2 className="card-title text-lg font-bold">
            {authUser.firstname} {authUser.lastname}
          </h2>
          <div>
            <p className="text-gray-300">Email: {authUser.email}</p>
          </div>
          <p className="badge badge-outline mt-2">{authUser.role}</p>
        </div>
      </div>)}
      <div className="flex justify-center items-center">
        <button
          onClick={loadAllUsers}
          className="mb-6 btn btn-sm btn-primary"
        >
          Charger users
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {users.map((user) => (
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
                <p className="text-gray-300">Password: {user.password}</p>
              </div>
              <p className="text-gray-500">ID: {user.id}</p>
              <p className="badge badge-outline mt-2">{user.role}</p>
            </div>
          </div>
        ))}
        {users.map((user) => (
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
                <p className="text-gray-300">Password: {user.password}</p>
              </div>
              <p className="text-gray-500">ID: {user.id}</p>
              <p className="badge badge-outline mt-2">{user.role}</p>
            </div>
          </div>
        ))}
        {users.map((user) => (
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
                <p className="text-gray-300">Password: {user.password}</p>
              </div>
              <p className="text-gray-500">ID: {user.id}</p>
              <p className="badge badge-outline mt-2">{user.role}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
