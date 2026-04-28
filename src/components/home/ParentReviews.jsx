"use client";

import { useEffect, useState } from "react";
import ReviewCard from "@/components/ReviewCard";
import { reviewService } from "@/services/ReviewService";

export default function ParentReviews() {
    const [reviews, setReviews] = useState([]);

    useEffect(() => {
        const fetchReviews = async () => {
            const data = await reviewService.fetchTopReviews();
            if (data && data.length > 0) {
                setReviews(data);
            }
        };
        fetchReviews();
    }, []);

    if (reviews.length === 0) return null;

    return (
        <section className="w-full mx-auto px-6 space-y-8 pt-8 rounded-2x mb-2">
            <div data-aos="fade-down" className="w-full mx-auto px-6 space-y-8 pt-8 rounded-2xl">
                <h2 className="section-title justify-center animate-fade-in-up text-center mb-8">Les parents témoignent</h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
                    {reviews.map((review, index) => (
                        <div 
                            key={review.id} 
                            data-aos="fade-up" 
                            data-aos-delay={index * 150} 
                            className="flex"
                        >
                            <ReviewCard review={review} />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}