import React, { useState, useEffect } from 'react';
import InputField from '@/components/InputField';
import AddressAutocomplete from '@/components/AddressAutocomplete';
import CityAutocomplete from '@/components/CityAutocomplete';
import { userService } from "@/services/UserService";
import { subjectService } from "@/services/SubjectService";
import { useAuthUser } from '@/components/providers/userProvider';
import toast from 'react-hot-toast';


export default function PersonalInfoStep({ onNext, onPrevious }) {
    const authUser = useAuthUser();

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

    // Loaders
    const loadInfos = async () => {
        const data = await userService.fetchUserInfosById(authUser.id);
        if (data) {
            setInfos(data);
            setInitialInfos(data);
        }

        else setNewInfos(true)
    };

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

    // Handlers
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

    const handleChangeTel = (e) => {
        const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
        const groups = digits.match(/.{1,2}/g) || [];
        setInfos((prev) => ({
            ...prev,
            tel: groups.join(' '),
        }));
    };

    const handleChangeCode = (e) => {
        const digits = e.target.value.replace(/\D/g, '').slice(0, 5);
        //const groups = digits.match(/.{1,2}/g) || [];
        setInfos((prev) => ({
            ...prev,
            code: digits,
        }));
    };



    const [submitting, setSubmitting] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});

    useEffect(() => {
        loadUser();
        loadInfos();
    }, [authUser]);

    const handleNextStep = async () => {
        const errors = {};

        if (!infos.address) errors.address = "Ce champ est obligatoire.";
        if (!infos.city) errors.city = "Ce champ est obligatoire.";

        if (!infos.code) {
            errors.code = "Veuillez saisir un code postal.";
        } else if (infos.code.toString().length !== 5) {
            errors.code = "Doit contenir 5 chiffres.";
        }

        if (!infos.tel) {
            errors.tel = "Veuillez saisir un numéro.";
        } else if (infos.tel.replace(/\s/g, '').length < 10) {
            errors.tel = "Numéro invalide.";
        }

        setFieldErrors(errors);

        if (Object.keys(errors).length > 0) {
            toast.error("Veuillez corriger les champs en rouge.");
            return;
        }

        try {
            setSubmitting(true);

            // Format infos to number for code if necessary, or just send as string
            let payload = {
                ...infos,
            };

            if (newInfos) {
                await userService.addUserInfosById(authUser.id, payload);
            } else {
                await userService.updateUserInfosById(authUser.id, payload);
            }

            setSubmitting(false);
            onNext();
        } catch (error) {
            console.error(error);
            setSubmitting(false);
            toast.error("Une erreur est survenue lors de l'enregistrement de vos informations.");
        }
    };

    return (
        <div className="w-full mx-auto animate-fade-in">
            <h3 className="text-xl text-center font-bold mb-6">
                Étape 2 : Informations personnelles
            </h3>

            <div className="bg-white p-6 rounded-xl">
                <p className="text-accent mb-6 text-center">
                    Renseignez vos coordonnées, votre adresse, et d'autres informations d'identité.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <InputField
                        type="text"
                        label="Prénom"
                        readOnly={true}
                        value={userData.firstname}
                        onChange={handleChangeUser("firstname")}
                    />

                    <InputField
                        type="text"
                        label="Nom"
                        readOnly={true}
                        value={userData.lastname}
                        onChange={handleChangeUser("lastname")}
                    />

                    <div className='col-span-2 grid grid-cols-3 gap-4'>

                        <AddressAutocomplete
                            value={infos.address}
                            readOnly={false}
                            onChange={handleChangeInfos("address")}
                            onSelect={(selected) => setInfos(prev => ({
                                ...prev,
                                address: selected.address,
                                city: selected.city,
                                code: selected.code,
                            }))}
                            error={!!fieldErrors.address}
                            errorMessage={fieldErrors.address}
                        />

                        <CityAutocomplete
                            value={infos.city}
                            readOnly={false}
                            width='70%'
                            onChange={handleChangeInfos("city")}
                            onSelect={(selected) => setInfos(prev => ({
                                ...prev,
                                city: selected.city,
                                code: selected.code,
                            }))}
                            error={!!fieldErrors.city}
                            errorMessage={fieldErrors.city}
                        />


                        <InputField
                            type="tel"
                            label="Code postal"
                            value={infos.code}
                            readOnly={false}
                            width="1/2"
                            placeholder="75000"
                            onChange={handleChangeCode}
                            error={!!fieldErrors.code}
                            errorMessage={fieldErrors.code}
                        />
                    </div>

                    <InputField
                        type="tel"
                        label="Numéro de téléphone"
                        value={infos.tel}
                        width='1/2'
                        readOnly={false}
                        placeholder="06 00 00 00 00"
                        onChange={handleChangeTel}
                        error={!!fieldErrors.tel}
                        errorMessage={fieldErrors.tel}
                    />
                </div>

                <div className="flex justify-between mt-8 pt-4 border-t border-base-200">
                    <button onClick={onPrevious} className="btn btn-outline" disabled={submitting}>
                        Retour
                    </button>
                    <button onClick={handleNextStep} className="btn btn-primary text-white px-8" disabled={submitting}>
                        {submitting ? <span className="loading loading-spinner"></span> : "Suivant"}
                    </button>
                </div>
            </div>
        </div>
    );
}
