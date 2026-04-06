import { useState, useMemo } from "react";
import Title from "../Title";
import Image from "next/image";
import InputField from "../InputField";
import { userService } from "@/services/UserService";

export default function SelectProfileDialog({ handleLogin, profiles = [] }) {
    const [currentChoice, setCurrentChoice] = useState(null)
    const [parentalPin, setParentalPin] = useState("")

    const closeModal = () => {
        document.getElementById("profiles_modal")?.close();
        setParentalPin("")

    }


    const hasStudents = useMemo(
        () => profiles.some((p) => p.role === "STUDENT"),
        [profiles]
    )

    const requiresParentalPin = hasStudents && currentChoice?.role !== "STUDENT"

    const verifyParentalPin = () =>
        userService.verifyParentalPin(
            profiles[0]?.owner_id,
            parentalPin
        );

    const handleValidate = async () => {
        if (requiresParentalPin) {
            const isValid = await verifyParentalPin()
            if (!isValid) return;
        }

        handleLogin(currentChoice)
        closeModal()
    };

    return (
        <dialog id="profiles_modal" className="modal">
            <div className="modal-box">
                <Title>Choisissez un profil</Title>

                <div className="flex items-center justify-between p-5">
                    {profiles.map((p) => (

                        <div
                            key={p.id}
                            onClick={() => setCurrentChoice(p)}
                            className="flex flex-col items-center cursor-pointer"
                        >
                            <Image
                                src="/profil_icon.svg"
                                width={80}
                                height={80}
                                className={
                                    "rounded-full " +
                                    (currentChoice?.id === p.id
                                        ? "border-4 border-primary"
                                        : "")
                                }
                                alt="photo de profil"
                            />
                            <p className="font-bold">{p.firstname}</p>
                            <p className="text-accent">({p.role === "STUDENT" ? "Enfant" : p.role === "PARENT" ? "Parent" : p.role === "ADMIN" ? "Admin" : p.role})</p>
                        </div>
                    ))}
                </div>

                {!currentChoice || requiresParentalPin && (
                    <InputField
                        type="password"
                        label="Saisissez votre code parental (4 chiffres)"
                        placeholder="ex : 1234"
                        maxLength={4}

                        value={parentalPin}
                        onChange={(e) => setParentalPin(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && parentalPin.length === 4) {
                                handleValidate();
                            }
                        }}
                    />
                )}

                <div className="modal-action">
                    <button
                        className="btn btn-ghost"
                        onClick={closeModal}
                    >
                        Annuler
                    </button>

                    <button
                        className={`btn btn-primary text-white ${!currentChoice ||
                                (requiresParentalPin &&
                                    parentalPin.length !== 4)
                                ? "btn-disabled"
                                : ""
                            }`}
                        disabled={!currentChoice || (requiresParentalPin && parentalPin.length !== 4)}
                        onClick={handleValidate}
                        
                    >
                        Valider
                    </button>
                </div>
            </div>

            <form method="dialog" className="modal-backdrop">
                <button />
            </form>
        </dialog>
    );
}