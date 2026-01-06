"use client"

import InputField from "@/components/InputField";
import { useAuthUser } from "@/components/providers/userProvider";
import { userService } from "@/services/UserService";
import Image from "next/image";
import { userAgent } from "next/server";
import { useEffect, useState } from "react";

export default function ProfilPage () {
    const authUser = useAuthUser();
    const [userData, setUserData] = useState({
        firstname: authUser.firstname,
        lastname:  authUser.lastname,
        email: authUser.email,
    });

    const handleChangeUser = (field) => (e) => {
        setUserData((prev) => ({
            ...prev,
            [field]: e.target.value,
        }));
    };

    const [emailModifiable, setEmailModifiable] = useState(false);
    const [passwordModifiable, setPasswordModifiable] = useState(false);
    const [profileModifiable, setProfileModifiable] = useState(false);
    const [infosModifiable, setInfosModifiable] = useState(false);
    const [infos, setInfos] = useState({
        tel: "",
        city: "",
        address: "",
        code: "",
    });
    const [newInfos, setNewInfos] = useState(false)

    const handleChangeInfos = (field) => (e) => {
        setInfos((prev) => ({
            ...prev,
            [field]: e.target.value,
        }));
    };

    const loadInfos = async () => {
        const data = await userService.fetchUserInfosById(authUser.id);
        if (data) setInfos(data);
        else setNewInfos(true)
    };

    useEffect(() => {
        loadInfos();
    }, []);
    

    const [editing, setEditing] = useState({
        profile: false,
        email: false,
        password: false,
        infos: false,
    });


    const enableEditing = (key) => {
        setEditing((prev) => ({
            ...prev,
            [key]: true,
        }));
    };

    const disableEditing = (key) => {
        setEditing((prev) => ({
            ...prev,
            [key]: false,
        }));
    };

    const handleSaveInfos = async () => {
        console.log(infos, newInfos)
        if (newInfos) 
            await userService.addUserInfosById(authUser.id, infos);
        else
            await userService.updateUserInfosById(authUser.id, infos)
    };

    return (
        <div className="bg-white p-6 rounded-lg flex flex-col gap-15">
            <div>
                <h3 className="text-xl font-bold text-neutral">Profil</h3>
                <div className="grow h-[3px]  bg-[#F6F6F6] my-5"></div>
                <div className="flex items-center gap-15">
                    <Image
                        src="/profil_icon.svg"
                        width={160}
                        height={160}
                        alt="photo de profil"
                    />
                    <InputField
                        type="text"
                        label="Prénom"
                        readOnly={!editing.profile}
                        defaultValue={userData.firstname}
                        onChange={handleChangeUser("firstname")}
                    />

                    <InputField
                        type="text"
                        label="Nom"
                        readOnly={!editing.profile}
                        defaultValue={userData.lastname}
                        onChange={handleChangeUser("lastname")}
                    />
                    {editing.profile ? (
                        <div className="flex justify-end gap-4">
                            <button 
                                onClick={() => disableEditing("profile")}
                                className="px-6 py-2 text-neutral hover:text-black cursor-pointer"
                            >
                                Annuler
                            </button>
                            <button className="btn btn-primary flex grow-0 text-white">
                                Enregistrer les modifications
                            </button>
                        </div>
                        )
                    : (
                        <Image
                            src="/edit_icon.svg"
                            className="cursor-pointer"
                            width={40}
                            height={40}
                            onClick={() => enableEditing("profile")}
                            alt="modify"
                        /> 
                    )}
                </div>
            </div>
            <div>
                <h3 className="text-xl font-bold text-neutral">Informations de compte</h3>
                <div className="grow h-[3px] bg-[#F6F6F6] my-5"></div>
                <div className="w-1/2 flex flex-col gap-5">
                    <InputField
                        type="email"
                        label="Adresse mail"
                        modifiable
                        defaultValue={userData.email}
                        readOnly={!editing.email}
                        onChange={handleChangeUser("email")}
                        handleClick={() => enableEditing("email")}
                    />
                    {editing.email && (
                        <div className="flex justify-end gap-4">
                            <button 
                                onClick={() => disableEditing("email")}
                                className="px-6 py-2 text-neutral hover:text-black cursor-pointer"
                            >
                                Annuler
                            </button>
                            <button 
                                onClick={() => registerEmail()}
                                className="btn btn-primary flex grow-0 text-white"
                            >
                                Enregistrer l'adresse mail
                            </button>
                        </div>
                    )}
                    <InputField
                        type="password"
                        label="Mot de passe"
                        modifiable
                        readOnly
                        defaultValue='***********'
                        handleClick={() => enableEditing("password")}
                    />
                    {editing.password && (
                        <div className="flex justify-end gap-4">
                            <button 
                                onClick={() => disableEditing("password")}
                                className="px-6 py-2 text-neutral hover:text-black cursor-pointer"
                            >
                                Annuler
                            </button>
                            <button className="btn btn-primary flex grow-0 text-white">
                                Enregistrer le mot de passe
                            </button>
                        </div>
                    )}
                </div>
            </div>
            <div>
                <h3 className="text-xl font-bold text-neutral">Informations personnelles</h3>
                <div className="grow h-[3px]  bg-[#F6F6F6] my-5"></div>

                <form className="flex flex-col gap-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-5">

                        <InputField
                            type="tel"
                            label="Téléphone"
                            value={infos.tel}
                            readOnly={!editing.infos}
                            placeholder="06 12 3..."
                            onChange={handleChangeInfos("tel")}
                        />

                        <InputField
                            type="text"
                            label="Ville"
                            value={infos.city}
                            readOnly={!editing.infos}
                            placeholder="Paris"
                            onChange={handleChangeInfos("city")}
                        />

                        <InputField
                            type="text"
                            label="Adresse"
                            value={infos.address}
                            readOnly={!editing.infos}
                            placeholder="27 rue de la Margueritte"
                            onChange={handleChangeInfos("address")}
                        />

                        <InputField
                            type="number"
                            label="Code postal"
                            value={infos.code}
                            readOnly={!editing.infos}
                            placeholder="12345"
                            onChange={handleChangeInfos("code")}
                        />
                    </div>

                    <div className="flex justify-end gap-4">
                
                    
                        {editing.infos ? (
                            <><button
                                onClick={() => disableEditing("infos")}
                                type="button"
                                className="px-6 py-2 text-neutral hover:text-black cursor-pointer"
                            >
                                Annuler
                            </button>
                            <button 
                                onClick={() => handleSaveInfos()}
                                className="btn btn-primary flex grow-0 text-white"
                            >
                                Enregistrer les modifications
                            </button></>
                        ) : (
                            <button 
                                type="button"
                                onClick={() => enableEditing("infos")}
                                className="btn btn-primary flex grow-0 text-white"
                            >
                               Modifier
                            </button>
                        )}
                    </div>
                </form>
            </div>
        </div>
    )
}