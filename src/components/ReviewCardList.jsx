"use client";

import ReviewCard from "./ReviewCard";

export default function ReviewCardList({ userReviews }) {
    if (!userReviews || userReviews.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center p-8 bg-gray-50 rounded-xl border border-gray-100 mt-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                <p className="text-gray-500 font-medium">Aucun avis pour le moment</p>
                <p className="text-gray-400 text-sm mt-1">Les avis apparaîtront ici une fois qu'une session aura été complétée.</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-4 mt-4">
            {userReviews.map((review, index) => (
                <ReviewCard key={review.id || index} review={review} />
            ))}
        </div>
    );
}
