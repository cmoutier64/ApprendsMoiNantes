"use client";

import { useState, useEffect } from "react";
import { userService } from "@/services/UserService";

export default function ReviewCard({ review }) {
    const [parent, setParent] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchParent = async () => {
            if (review?.parent_id) {
                try {
                    const data = await userService.fetchUserById(review.parent_id);
                    setParent(data?.user || data);
                } catch (error) {
                    console.error("Erreur lors de la récupération du parent:", error);
                }
            }
            setLoading(false);
        };

        fetchParent();
    }, [review?.parent_id]);

    if (!review) return null;

    const renderStars = (rate) => {
        const maxStars = 5;
        const currentRating = Math.min(Math.max(0, rate || 0), maxStars);

        return (
            <div className="flex gap-1 items-center">
                {[...Array(maxStars)].map((_, index) => (
                    <svg
                        key={index}
                        xmlns="http://www.w3.org/2000/svg"
                        className={`h-5 w-5 transition-colors duration-200 ${index < currentRating ? "text-amber-400 fill-amber-400 drop-shadow-sm" : "text-gray-200"
                            }`}
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                ))}
            </div>
        );
    };

    return (
        <div className="flex flex-col p-5 bg-white rounded-2xl border border-gray-100 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all duration-300 hover:-translate-y-1 gap-4 w-full">
            <div className="flex items-center justify-between gap-4 w-full">
                <div className="flex items-center gap-3">
                    <div className="relative h-12 w-12 rounded-full overflow-hidden shrink-0 border border-gray-100 shadow-sm">
                        {loading ? (
                            <div className="w-full h-full animate-pulse bg-gray-200"></div>
                        ) : (
                            <img
                                src={parent?.profile_pic || "/profil_icon.svg"}
                                alt="Profil"
                                className="object-cover w-full h-full"
                            />
                        )}
                    </div>

                    <div className="flex flex-col justify-center">
                        {loading ? (
                            <div className="w-20 h-4 bg-gray-200 animate-pulse rounded"></div>
                        ) : (
                            <p className="font-bold text-gray-800 text-lg">
                                {parent?.firstname || "Utilisateur"}
                            </p>
                        )}
                    </div>
                </div>

                <div>
                    {renderStars(review.rate || review.rating)}
                </div>
            </div>

            <div className="flex flex-col gap-2 bg-gray-50/50 p-4 rounded-xl border border-gray-50">
                <h4 className="font-bold text-primary text-md tracking-wide">
                    {review.title}
                </h4>
                <p className="text-gray-600 text-sm leading-relaxed italic">
                    "{review.description}"
                </p>
            </div>
        </div>
    );
}
