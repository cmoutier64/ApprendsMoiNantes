"use client";

import InputField from "@/components/InputField";
import MenuTitleLine from "@/components/MenuTitleLine";
import { useAuthUser } from "@/components/providers/userProvider";
import SelectField from "@/components/SelectField";
import { levelService } from "@/services/LevelService";
import { profileService } from "@/services/ProfileService";
import { userService } from "@/services/UserService";
import Image from "next/image";
import { useEffect, useState } from "react";

export default function ChildsProfil() {
    const { id } = useAuthUser();

    const [childs, setChilds] = useState([]);
    const [isEdit, setIsEdit] = useState(false);
    const [levelOptions, setLevelOptions] = useState([]);
    const [parentalPin, setParentalPin] = useState("");
    const [isParentalPinSet, setIsParentalPinSet] = useState(null);
    const [currentChild, setCurrentChild] = useState({
        firstname: "",
        level: ""
    });

    const loadLevelOptions = async () => {
        const data = await levelService.fetchAllLevels();
        if (data) {
            setLevelOptions(data)
        }
    };

    const loadChilds = async () => {
        const data = await userService.fetchProfilesByParentId(id);
        if (data) {
            const students = data.filter((c) => c.role === 'STUDENT')
            setChilds(students)
        }
    };

    const loadParentalPin = async () => {
        const data = await userService.fetchUserInfosById(id);
        if (!data) {
            await userService.addUserInfosById(id, {})
            setIsParentalPinSet(false);
        } else {
            if (!data.parental_pin) {
                setIsParentalPinSet(false);
            } else {
                setIsParentalPinSet(true);
            }
        }
    };


    useEffect(() => {
        loadChilds();
        loadParentalPin();
        loadLevelOptions();
    }, []);

    const registerParentalPin = async () => {
        await userService.updateUserInfosById(id, { parental_pin: parentalPin })
        setIsParentalPinSet(true);
    }

    const openDeleteModal = (child) => {
        setCurrentChild(child);
        document.getElementById("child_del_modal").showModal();
    };

    const openAddModal = () => {
        setIsEdit(false);
        setCurrentChild({ firstname: "", level: "" });
        document.getElementById("child_modal").showModal();
    };

    const openEditModal = (child) => {
        setIsEdit(true);
        setCurrentChild(child);
        document.getElementById("child_modal").showModal();
    };

    const handleDelete = async () => {
        await profileService.deleteProfileById(currentChild.id);

        await loadChilds();
        document.getElementById("child_del_modal").close();
    };

    const handleSave = async () => {
        if (isEdit) {
            await profileService.updateProfileById(currentChild.id, {
                firstname: currentChild.firstname,
                level_id: currentChild.level,
                owner_id: id
            });
        } else {
            await userService.addChildOnParentId(id, {
                firstname: currentChild.firstname,
                level_id: currentChild.level,
            });
        }

        await loadChilds();
        document.getElementById("child_modal").close();
    };

    return (
        <>
            <MenuTitleLine> Gestion des profils enfants </MenuTitleLine>
            {isParentalPinSet === null ? (
                <div className="flex justify-center items-center h-64">
                    <span className="loading loading-spinner text-primary loading-lg"></span>
                </div>
            ) : isParentalPinSet === false ? (
                <div className="bg-white rounded-lg shadow-md p-10 flex flex-col items-center text-center gap-6">
                    <div className="w-28 h-28 rounded-full bg-primary/25 flex items-center justify-center">
                        <Image
                            src="/dashboard/menu/children.svg"
                            alt="Sécurité"
                            width={100}
                            height={100}
                        />
                    </div>

                    <div className="flex flex-col gap-2 max-w-lg">
                        <h2 className="text-xl font-bold text-neutral">
                            Code parental requis
                        </h2>
                        <p className="text-accent font-medium">
                            avant d'ajouter un profil enfant/eleve , vous devez defenir un code parental afin de proteger l'acces a votre compte profil parent
                        </p>
                    </div>

                    <InputField
                        type="text"
                        label="Définir un code parental (4 chiffres)"
                        placeholder="ex : 1234"
                        value={parentalPin}
                        onChange={(e) =>
                            setParentalPin(e.target.value)
                        }
                        width="[100vw]"
                    />

                    <button
                        onClick={async () => {
                            if (parentalPin && parentalPin.length === 4) {
                                await registerParentalPin();
                            }
                        }}
                        className={`btn btn-primary text-white ${parentalPin.length !== 4 ? "btn-disabled" : ""}`}
                    >
                        Valider le code parental
                    </button>
                </div>
            ) : childs.length > 0 ? (
                <div className="flex flex-col gap-10">
                    <div className="flex flex-wrap justify-around gap-6">
                        {childs.map((c) => (
                            <div
                                key={c.id}
                                className="flex flex-col w-[30%] shadow-lg hover:shadow-xl/15 transition-shadow duration-300 rounded-lg p-5 gap-4"
                            >
                                <button
                                    className="absolute self-end hover:text-error cursor-pointer material-symbols-outlined"
                                    onClick={() => openDeleteModal(c)}
                                >
                                    <i className="fa-solid fa-trash"></i>
                                </button>
                                <p className="text-lg font-bold text-neutral">
                                    {c.firstname}
                                </p>
                                <p className="text-md font-bold text-accent">
                                    Niveau :
                                    <span className="text-neutral">{c.level}</span>
                                </p>
                                <button
                                    className="btn btn-sm btn-primary text-white"
                                    onClick={() => openEditModal(c)}
                                >
                                    Modifier
                                </button>
                            </div>
                        ))}
                    </div>

                    <button
                        onClick={openAddModal}
                        className="self-center btn btn-lg btn-primary rounded-full text-3xl text-white"
                    >
                        +
                    </button>
                </div>
            ) : (
                <div className="bg-white rounded-lg shadow-md p-10 flex flex-col items-center text-center gap-6">
                    <div className="w-28 h-28 rounded-full bg-primary/25 flex items-center justify-center">
                        <Image
                            src="/dashboard/menu/children.svg"
                            alt="Aucun enfant"
                            width={100}
                            height={100}
                        />
                    </div>

                    <div className="flex flex-col gap-2 max-w-md">
                        <h2 className="text-xl font-bold text-neutral">
                            Votre liste est vide.
                        </h2>
                        <p className="text-accent">
                            Ajoutez un profil enfant pour suivre des cours.
                        </p>
                    </div>
                    <button
                        onClick={openAddModal}
                        className="btn btn-primary text-white"
                    >
                        Ajouter un enfant
                    </button>
                </div>
            )}




            <dialog id="child_del_modal" className="modal">
                <div className="modal-box">
                    <h3 className="font-bold text-lg mb-4">
                        Supprimer l'enfant ?
                    </h3>

                    <div className="modal-action">
                        <button
                            className="btn btn-ghost"
                            onClick={() =>
                                document.getElementById("child_del_modal").close()
                            }
                        >
                            Annuler
                        </button>
                        <button
                            className="btn btn-error text-white"
                            onClick={handleDelete}
                        >
                            Supprimer
                        </button>
                    </div>
                </div>

                <form method="dialog" className="modal-backdrop">
                    <button></button>
                </form>
            </dialog>

            <dialog id="child_modal" className="modal">
                <div className="modal-box">
                    <h3 className="font-bold text-lg mb-4">
                        {isEdit ? "Modifier l’enfant" : "Ajouter un enfant"}
                    </h3>

                    <div className="flex flex-col gap-4">
                        <InputField
                            type="text"
                            placeholder="Prénom"
                            value={currentChild.firstname}
                            onChange={(e) =>
                                setCurrentChild({
                                    ...currentChild,
                                    firstname: e.target.value
                                })
                            }
                        />

                        <SelectField
                            value={currentChild.level}
                            options={levelOptions}
                            onChange={(e) =>
                                setCurrentChild({
                                    ...currentChild,
                                    level: e.target.value
                                })
                            }
                        />
                    </div>

                    <div className="modal-action">
                        <button
                            className="btn btn-ghost"
                            onClick={() =>
                                document.getElementById("child_modal").close()
                            }
                        >
                            Annuler
                        </button>
                        <button
                            className="btn btn-primary text-white"
                            onClick={handleSave}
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
    );
}
