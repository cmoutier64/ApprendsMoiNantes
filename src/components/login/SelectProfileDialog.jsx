import { useState } from "react";
import Title from "../Title";
import Image from "next/image";

export default function SelectProfileDialog({handleLogin, profiles}) {
    const [currentChoice, setCurrentChoice] = useState({});
    const closeModal = () => {
        document.getElementById("profiles_modal").close()
    }

    return (<dialog id="profiles_modal" className="modal">
                    <div className="modal-box">
                        <Title>
                           Choisissez un profil
                        </Title>
    
                        <div className="flex items-center justify-between p-5">
                            {profiles.map((p) => (
                                <div 
                                    key={p.id} 
                                    onClick={() => setCurrentChoice(p)}
                                    className='flex flex-col items-center'
                                >
                                    <Image
                                        src="/profil_icon.svg"
                                        width={80}
                                        height={80}
                                        className={`rounded-full` + (currentChoice?.id === p.id ? ` border-4 border-primary` : '')}
                                        alt="photo de profil"
                                    />
                                    <p className="font-bold">{p.firstname}</p>
                                    <p className="text-accent">({p.role})</p>
                                </div>
                            ))}
                        </div>
                        <div className="modal-action">
                            <button
                                className="btn btn-ghost"
                                onClick={() =>
                                    closeModal()
                                }
                            >
                                Annuler
                            </button>
                            <button
                                className={`btn text-white ` +
                                    (!currentChoice?.id ? 'btn-disabled' : 'btn-primary')
                                }
                                onClick={() => {
                                    handleLogin(currentChoice)
                                    closeModal()
                                }}
                            >
                                Valider
                            </button>
                        </div>
                    </div>
    
                    <form method="dialog" className="modal-backdrop">
                        <button></button>
                    </form>
                </dialog>)
}