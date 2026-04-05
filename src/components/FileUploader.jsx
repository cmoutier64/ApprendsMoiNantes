"use client";

import { useState, useCallback } from "react";

/**
 * Composant FileUploader
 * 
 * @param {string}   label          - Libellé affiché au-dessus de la zone
 * @param {string}   profileId      - ID du profil (pour l'URL de l'API)
 * @param {string}   documentType   - Type de document : "identity", "diploma" ou "picture"
 * @param {string}   accept         - Types MIME acceptés (ex: "image/png, image/jpeg, application/pdf")
 * @param {number}   maxSizeMB      - Taille max en MB (défaut: 5)
 * @param {function} onUploadSuccess - Callback appelé avec le chemin du fichier retourné par l'API
 */
export default function FileUploader({
    statusprops, 
    pathprops,
    label,
    profileId,
    documentType,
    accept = "image/png, image/jpeg, application/pdf",
    maxSizeMB = 5,
    onUploadSuccess,
}) {
    const [file, setFile] = useState(null || pathprops);
    const [status, setStatus] = useState(statusprops); // idle | uploading | success | error
    const [errorMsg, setErrorMsg] = useState("");
    const [dragOver, setDragOver] = useState(false);

    const maxBytes = maxSizeMB * 1024 * 1024;

    const validate = (f) => {
        const acceptedTypes = accept.split(",").map((t) => t.trim());
        if (!acceptedTypes.includes(f.type)) {
            return `Type non autorisé. Formats acceptés : ${accept}`;
        }
        if (f.size > maxBytes) {
            return `Fichier trop lourd (max ${maxSizeMB} MB)`;
        }
        return null;
    };

    const handleFile = useCallback(
        async (f) => {
            const error = validate(f);
            if (error) {
                setErrorMsg(error);
                setStatus("error");
                return;
            }

            if (!profileId) {
                setErrorMsg("Profil non spécifié, impossible d'uploader.");
                setStatus("error");
                return;
            }

            if (!documentType) {
                setErrorMsg("Type de document non spécifié.");
                setStatus("error");
                return;
            }

            setFile(f);
            setErrorMsg("");
            setStatus("uploading");

            const formData = new FormData();
            formData.append("file", f);
            formData.append("documentType", documentType);

            try {
                const res = await fetch(`/api/uploads/${profileId}`, {
                    method: "POST",
                    body: formData,
                });

                const data = await res.json();

                if (!res.ok) {
                    setStatus("error");
                    setErrorMsg(data.error ?? "Erreur lors de l'upload");
                } else {
                    setStatus("success");
                    onUploadSuccess?.(data.path);
                }
            } catch {
                setStatus("error");
                setErrorMsg("Erreur réseau, réessayez.");
            }
        },
        [accept, maxBytes, profileId, documentType, onUploadSuccess]
    );

    const handleInputChange = (e) => {
        if (e.target.files?.[0]) handleFile(e.target.files[0]);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
    };

    const handleReset = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setFile(null);
        setStatus("idle");
        setErrorMsg("");
        onUploadSuccess?.(null);
    };

    // Générer un ID unique pour l'input (basé sur label + documentType)
    const inputId = `file-input-${label || documentType || "default"}`;

    const borderColor =
        status === "success"
            ? "border-success bg-success/5"
            : status === "error"
              ? "border-error bg-error/5"
              : dragOver
                ? "border-primary bg-primary/5"
                : "border-slate-300 hover:border-primary";

    return (
        <div className="flex flex-col gap-2">
            {label && (
                <label className="font-semibold text-slate-700">{label}</label>
            )}

            <div
                className={`w-full border-2 border-dashed ${borderColor} rounded-xl p-8 text-center transition-colors cursor-pointer relative`}
                onDrop={handleDrop}
                onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onClick={() =>
                    status !== "uploading" &&
                    document.getElementById(inputId)?.click()
                }
            >
                <input
                    id={inputId}
                    type="file"
                    className="hidden"
                    accept={accept}
                    onChange={handleInputChange}
                />

                {/* Idle */}
                {status === "idle" && (
                    <div className="flex flex-col items-center gap-3">
                        <div className="p-3 bg-slate-100 rounded-full text-slate-500">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-8 w-8"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                                />
                            </svg>
                        </div>
                        <div className="text-slate-600">
                            <span className="text-primary font-semibold">
                                Cliquez pour ajouter un fichier
                            </span>{" "}
                            ou glissez le ici
                        </div>
                        <p className="text-xs text-slate-400">
                            PDF, PNG, JPG (max {maxSizeMB}MB)
                        </p>
                    </div>
                )}

                {/* Uploading */}
                {status === "uploading" && (
                    <div className="flex flex-col items-center gap-3 text-slate-500">
                        <span className="loading loading-spinner loading-lg text-primary" />
                        <span className="font-medium">
                            Envoi de{" "}
                            <span className="text-primary">{file?.name}</span>
                            ...
                        </span>
                    </div>
                )}

                {/* Success */}
                {status === "success" && (
                    <div className="flex flex-col items-center gap-3 text-success">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-12 w-12"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                        </svg>
                        <span className="font-semibold">Document envoyé !</span>
                        <span className="text-xs text-slate-400 truncate max-w-xs">
                            {file?.name || pathprops}
                        </span>
                        <button
                            className="text-sm underline text-slate-500 hover:text-slate-800"
                            onClick={handleReset}
                        >
                            Changer de fichier
                        </button>
                    </div>
                )}

                {/* Error */}
                {status === "error" && (
                    <div className="flex flex-col items-center gap-3 text-error">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-12 w-12"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                        </svg>
                        <span className="font-semibold">{errorMsg}</span>
                        <button
                            className="text-sm underline text-slate-500 hover:text-slate-800"
                            onClick={handleReset}
                        >
                            Réessayer
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}