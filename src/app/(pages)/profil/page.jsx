"use client"

import InputField from "@/components/InputField";
import { useAuthUser } from "@/components/providers/userProvider";
import SelectField from "@/components/SelectField";
import { profileService } from "@/services/ProfileService";
import { subjectService } from "@/services/SubjectService";
import { userService } from "@/services/UserService";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function ProfilPage () {
    const authUser = useAuthUser();
    const didFetch = useRef(false);
    const router = useRouter();
    
    // STATES
    const isTeacher = authUser.role === "PROFESSOR"
    const isStudent = authUser.role === "STUDENT"
    const [initialUser, setInitialUser] = useState({
        firstname: "",
        lastname: "",
        email: "",
    });
    const [userData, setUserData] = useState(initialUser);

    const [initialInfos, setInitialInfos] = useState({
        tel: "",
        city: "",
        address: "",
        code: "",
        parental_pin: "",
    });
    const [infos, setInfos] = useState(initialInfos);
    const [newInfos, setNewInfos] = useState(false);
    
    const [editing, setEditing] = useState({
        profile: false,
        email: false,
        password: false,
        infos: false,
    });

    const [userSubjects, setUserSubjects] = useState([]);
    const [subjectOptions, setSubjectOptions] = useState ([])
    const [currentSubject, setCurrentSubject] = useState ([])
    const [isEdit, setIsEdit] = useState(false);

    const handleChangeUser = (field) => (e) => {
        setUserData((prev) => ({
            ...prev,
            [field]: e.target.value,
        }));
    };

    const handleChangeInfos = (field) => (e) => {
        setInfos((prev) => ({
            ...prev,
            [field]: e.target.value,
        }));
    };
    

    // LOADERS

    const loadInfos = async () => {
        const data = await userService.fetchUserInfosById(authUser.id);
        if (data) {
            setInfos(data);
            setInitialInfos(data);
        }
            
        else setNewInfos(true)
    };

    const loadSubjectOptions = async () => {
        const data = await subjectService.fetchAllSubjects();
        if (data) setSubjectOptions(data)
        console.log(data)
    };

    const loadUserSubjects = async () => {
        const data = await profileService.fetchProfessorSubjectsById(authUser.profile_id);
        if (data) setUserSubjects(data);
    };
    
    useEffect(() => {
        if (didFetch.current) return
        if (isTeacher) loadUserSubjects();
        loadInfos();
        loadSubjectOptions();
        didFetch.current = true;
    }, [])
    
    const loadUser = async () => {
        const fetchUser = await userService.fetchUserById(authUser.id)
        const refreshedUser = {
            firstname: fetchUser.firstname,
            lastname:  fetchUser.lastname,
            email: fetchUser.email,
        }
        setInitialUser(refreshedUser);
        setUserData(refreshedUser);
    }

    useEffect(() => {
        loadUser();
    }, [authUser]);

    
    // ACTIONS BOUTONS

    const toggleEditing = (field) => setEditing((prev) => ({ ...prev, [field]: !editing[field] }));

    const cancelEditing = (key) => {
        if (key === "infos")
            setInfos(initialInfos);
        else
            setUserData(initialUser);
        toggleEditing(key);
    };


    const registerInfos = async () => {
        if (newInfos) 
            await userService.addUserInfosById(authUser.id, infos);
        else
            await userService.updateUserInfosById(authUser.id, infos)
        
        setInitialInfos(infos);
        toggleEditing("infos")
    };

    const registerUser = async (key) => {
        await userService.updateUserById(authUser.id, userData);

        toggleEditing(key)
        router.refresh();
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
                        value={userData.firstname}
                        onChange={handleChangeUser("firstname")}
                    />

                    <InputField
                        type="text"
                        label="Nom"
                        readOnly={!editing.profile}
                        value={userData.lastname}
                        onChange={handleChangeUser("lastname")}
                    />
                    {editing.profile ? (
                        <div className="flex justify-end gap-4">
                            <button 
                                onClick={() => cancelEditing("profile")}
                                className="px-6 py-2 text-neutral hover:text-black cursor-pointer"
                            >
                                Annuler
                            </button>
                            <button 
                                onClick={() => registerUser("profile")}
                                className="btn btn-primary flex grow-0 text-white">
                                Enregistrer
                            </button>
                        </div>
                        
                        )
                    : !isStudent && (
                        <Image
                            src="/edit_icon.svg"
                            className="cursor-pointer"
                            width={40}
                            height={40}
                            onClick={() => toggleEditing("profile")}
                            alt="modify"
                        /> 
                    )}
                </div>
                {isTeacher && (<div className="flex items-center gap-10">
                    {userSubjects.map((s) => (
                        <div key={s.id} className="card card-xs bg-base-100 shadow-sm">
                            <div className="card-body">
                                <h2 className="card-title">{s.name}</h2>
                                <div className="badge badge-soft badge-primary">{s.level}</div>
                            </div>
                        </div>
                    ))}
                </div>)}
            </div>
            <div>
                <h3 className="text-xl font-bold text-neutral">Informations de compte</h3>
                <div className="grow h-[3px] bg-[#F6F6F6] my-5"></div>
                <div className="w-1/2 flex flex-col gap-5">
                    <InputField
                        type="email"
                        label="Adresse mail"
                        modifiable={!isStudent}
                        value={userData.email}
                        readOnly={!editing.email}
                        onChange={handleChangeUser("email")}
                        handleClick={() => toggleEditing("email")}
                    />
                    {editing.email && (
                        <div className="flex justify-end gap-4">
                            <button 
                                onClick={() => cancelEditing("email")}
                                className="px-6 py-2 text-neutral hover:text-black cursor-pointer"
                            >
                                Annuler
                            </button>
                            <button 
                                onClick={() => registerUser("email")}
                                className="btn btn-primary flex grow-0 text-white"
                            >
                                Enregistrer l'adresse mail
                            </button>
                        </div>
                    )}
                    <InputField
                        type="password"
                        label="Mot de passe"
                        modifiable={!isStudent}
                        readOnly
                        value='***********'
                        handleClick={() => toggleEditing("password")}
                    />
                    {editing.password && (
                        <div className="flex justify-end gap-4">
                            <button 
                                onClick={() => toggleEditing("password")}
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
                <div className="flex flex-col gap-5">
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
                                onClick={() => cancelEditing("infos")}
                                type="button"
                                className="px-6 py-2 text-neutral hover:text-black cursor-pointer"
                            >
                                Annuler
                            </button>
                            <button 
                                onClick={() => registerInfos()}
                                className="btn btn-primary flex grow-0 text-white"
                            >
                                Enregistrer les modifications
                            </button></>
                        ) : !isStudent && (
                            <button 
                                type="button"
                                onClick={() => toggleEditing("infos")}
                                className="btn btn-primary flex grow-0 text-white"
                            >
                               Modifier
                            </button>
                        )}
                    </div>
                </div>
            </div>
            {!isStudent && <div>
                <h3 className="text-xl font-bold text-neutral">Code PIN parental</h3>
                <div className="grow h-[3px]  bg-[#F6F6F6] my-5"></div>
                <p>{infos.parental_pin || `Non renseigné (voir onglet "Enfants")`}</p>
            </div>}
            <dialog id="subject_modal" className="modal">
                <div className="modal-box">
                    <h3 className="font-bold text-lg mb-4">
                        {isEdit ? "Modifier la matière" : "Ajouter une matière"}
                    </h3>

                    <div className="flex flex-col gap-4">
                        <SelectField
                            value={currentSubject.name}
                            options={subjectOptions}
                            onChange={(e) =>
                                setCurrentSubject({
                                ...currentSubject,
                                name: e.target.value
                                })
                            }
                        />
                    </div>

                    <div className="modal-action">
                        <button
                            className="btn btn-ghost"
                            onClick={() =>
                                document.getElementById("subject_modal").close()
                            }
                        >
                            Annuler
                        </button>
                        <button
                            className="btn btn-primary text-white"
                        >
                            Valider
                        </button>
                    </div>
                </div>

                <form method="dialog" className="modal-backdrop">
                    <button></button>
                </form>
            </dialog>
        </div>
    )
}