"use client"

import InputField from "@/components/InputField";
import { useAuthUser } from "@/components/providers/userProvider";
import SelectField from "@/components/SelectField";
import { profileService } from "@/services/ProfileService";
import AddressAutocomplete from "@/components/AddressAutocomplete";
import CityAutocomplete from "@/components/CityAutocomplete";
import { subjectService } from "@/services/SubjectService";
import { userService } from "@/services/UserService";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import MenuTitleLine from "@/components/MenuTitleLine";
import SubjectCardList from "@/components/SubjectCardList";

export default function ProfilPage() {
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

    const [userSubjects, setUserSubjects] = useState({});
    const [subjectOptions, setSubjectOptions] = useState([])
    const [currentSubject, setCurrentSubject] = useState([])
    const [isEdit, setIsEdit] = useState(false);

    const [profilePic, setProfilePic] = useState(null);

    const loadProfilePic = async () => {
        if (!authUser?.profile_id) return;
        const profile = await profileService.fetchProfileById(authUser.profile_id);
        if (profile?.profile_pic) {
            const cacheBustedUrl = profile.profile_pic.includes('?') 
                ? profile.profile_pic 
                : `${profile.profile_pic}?t=${new Date().getTime()}`;
            setProfilePic(cacheBustedUrl);
        }
    };

    const handleProfilePicUpload = async (e) => {
        if (authUser.role === "STUDENT") return;
        const file = e.target.files?.[0];
        if (!file || !authUser?.profile_id) return;

        const formData = new FormData();
        formData.append("file", file);
        formData.append("documentType", "picture");

        try {
            const res = await fetch(`/api/uploads/${authUser.profile_id}`, {
                method: "POST",
                body: formData,
            });

            if (res.ok) {
                const data = await res.json();
                // Ajout d'un cache-buster au cas où le path est le même (même nom de fichier)
                const newPicUrl = data.path.includes('?') ? data.path : `${data.path}?t=${new Date().getTime()}`;

                setProfilePic(newPicUrl);
                router.refresh();

                // Notifier le Header
                window.dispatchEvent(new CustomEvent("profilePicUpdated", { detail: newPicUrl }));
            } else {
                console.error("Erreur lors de l'upload de la photo de profil");
            }
        } catch (error) {
            console.error("Erreur d'upload", error);
        }
    };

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
        console.log(data);
    };

    const loadSubjectOptions = async () => {
        const data = await subjectService.fetchAllSubjects();
        if (data) setSubjectOptions(data)
    };

    const loadUserSubjects = async () => {
        const data = await profileService.fetchProfessorSubjectsById(authUser.profile_id);
        if (data) {
            const subjects = {};
            data?.forEach(({ name, level, price }) => {
                if (!subjects[name]) {
                    subjects[name] = [];
                }
                subjects[name].push({ level, price });
            });
            setUserSubjects(subjects)
        };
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
            lastname: fetchUser.lastname,
            email: fetchUser.email,
        }
        setInitialUser(refreshedUser);
        setUserData(refreshedUser);
    }

    const [studentProfile, setStudentProfile] = useState(null);
    const [studentSubjects, setStudentSubjects] = useState([]);

    const loadStudentData = async () => {
        if (!isStudent || !authUser?.profile_id) return;
        try {
            // Fetch profile for level
            const profile = await profileService.fetchProfileById(authUser.profile_id);
            setStudentProfile(profile);

            // Fetch sessions to get subjects
            const res = await fetch(`/api/profiles/${authUser.profile_id}/sessions`);
            if (res.ok) {
                const sessions = await res.json();
                // Extract unique subject names
                const uniqueSubjects = [...new Set(sessions.map(s => s.subject_name).filter(Boolean))];
                setStudentSubjects(uniqueSubjects);
            }
        } catch (error) {
            console.error("Error loading student data", error);
        }
    };

    useEffect(() => {
        loadUser();
        loadProfilePic();
        if (isStudent) loadStudentData();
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
        <>
            <div>
                <MenuTitleLine> Profil </MenuTitleLine>
                <div className="flex flex-col md:flex-row items-start md:items-center gap-6 md:gap-8 w-full mb-5">
                    {/* Profile Picture */}
                    <div className="relative group rounded-full w-24 h-24 md:w-32 md:h-32 overflow-hidden bg-base-200 border border-gray-100 shrink-0 shadow-sm mx-auto md:mx-0">
                        <img
                            src={profilePic || "/profil_icon.svg"}
                            alt="photo de profil"
                            className="w-full h-full object-cover"
                        />
                        {authUser.role !== "STUDENT" && (
                            <label className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                <i className="fa-solid fa-camera text-white text-3xl mb-1"></i>
                                <span className="text-white text-xs font-medium">Modifier</span>
                                <input
                                    type="file"
                                    className="hidden"
                                    accept="image/png, image/jpeg, image/webp"
                                    onChange={handleProfilePicUpload}
                                />
                            </label>)}
                    </div>

                    {/* Inputs & Buttons side by side */}
                    {isStudent ? (
                        <div className="flex-1 w-full flex flex-col justify-center mt-4 md:mt-0">
                            <h2 className="text-3xl font-extrabold text-slate-800">{studentProfile?.firstname || authUser.firstname}</h2>
                            <p className="text-lg text-gray-500 font-medium mt-1">Profil Enfant</p>
                        </div>
                    ) : (
                        <div className="flex-1 w-full flex flex-col sm:flex-row items-center sm:items-end gap-4">
                            <div className="flex-1 w-full">
                                <InputField
                                    type="text"
                                    label="Prénom"
                                    readOnly={!editing.profile}
                                    value={userData.firstname}
                                    onChange={handleChangeUser("firstname")}
                                />
                            </div>

                            <div className="flex-1 w-full">
                                <InputField
                                    type="text"
                                    label="Nom"
                                    readOnly={!editing.profile}
                                    value={userData.lastname}
                                    onChange={handleChangeUser("lastname")}
                                />
                            </div>

                            {/* Actions block aligned at the end */}
                            <div className="mt-4 sm:mt-0 sm:ml-2 shrink-0 pb-1">
                                {editing.profile ? (
                                    <div className="flex justify-end gap-4 h-[48px] items-center">
                                        <button
                                            onClick={() => cancelEditing("profile")}
                                            className="text-neutral hover:text-black cursor-pointer text-sm font-medium"
                                        >
                                            Annuler
                                        </button>
                                        <button
                                            onClick={() => registerUser("profile")}
                                            className="btn btn-primary text-white shrink-0">
                                            Enregistrer
                                        </button>
                                    </div>
                                )
                                    : (
                                        <div className="h-[48px] flex items-center justify-center">
                                            <Image
                                                src="/edit_icon.svg"
                                                className="cursor-pointer hover:scale-110 transition-transform"
                                                width={40}
                                                height={40}
                                                onClick={() => toggleEditing("profile")}
                                                alt="modify"
                                            />
                                        </div>
                                    )}
                            </div>
                        </div>
                    )}
                </div>

            </div>

            {isStudent && (
                <div>
                    <MenuTitleLine> Mes cours </MenuTitleLine>
                    <div className="flex flex-col gap-6 mt-4">
                        <div>
                            <h4 className="text-lg font-bold text-gray-700 mb-3 flex items-center gap-2">
                                <i className="fa-solid fa-school text-primary"></i>
                                Classe actuelle
                            </h4>
                            <div className="flex flex-wrap gap-3">
                                <div className="px-5 py-3 rounded-full bg-blue-50 border border-blue-100 text-blue-600 font-semibold shadow-sm flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-blue-500/70"></span>
                                    {studentProfile?.level || "Niveau non renseigné"}
                                </div>
                            </div>
                        </div>

                        <div>
                            <h4 className="text-lg font-bold text-gray-700 mb-3 flex items-center gap-2">
                                <i className="fa-solid fa-book text-primary"></i>
                                Matières suivies
                            </h4>
                            {studentSubjects.length > 0 ? (
                                <div className="flex flex-wrap gap-3">
                                    {studentSubjects.map((sub, index) => (
                                        <div key={index} className="px-5 py-3 rounded-full bg-orange-50 border border-orange-100 text-primary font-semibold shadow-sm flex items-center gap-2">
                                            <span className="w-2 h-2 rounded-full bg-primary/70"></span>
                                            {sub}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-gray-500 italic bg-gray-50 p-4 rounded-lg border border-gray-100">
                                    Tu n'as pas encore de cours de prévu. Tes parents peuvent t'inscrire à des sessions !
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {isTeacher && (<div>
                <MenuTitleLine> Matières professeur </MenuTitleLine>
                <SubjectCardList userSubjects={userSubjects} />
            </div>)}
            {!isStudent && (
                <>
                    <div>
                        <MenuTitleLine> Informations de compte </MenuTitleLine>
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
                        <MenuTitleLine> Informations personnelles </MenuTitleLine>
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

                                <CityAutocomplete
                                    value={infos.city}
                                    readOnly={!editing.infos}
                                    onChange={handleChangeInfos("city")}
                                    onSelect={(selected) => setInfos(prev => ({
                                        ...prev,
                                        city: selected.city,
                                        code: selected.code,
                                    }))}
                                />

                                <AddressAutocomplete
                                    value={infos.address}
                                    readOnly={!editing.infos}
                                    onChange={handleChangeInfos("address")}
                                    onSelect={(selected) => setInfos(prev => ({
                                        ...prev,
                                        address: selected.address,
                                        city: selected.city,
                                        code: selected.code,
                                    }))}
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
                </>
            )}
            {authUser.role == "PARENT" && <div>
                <MenuTitleLine> Code PIN parental </MenuTitleLine>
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
        </>
    )
}