"use client";

import { useState, useRef, useEffect } from "react";

/**
 * Reusable Tab Menu Component
 * 
 * @param {Array} tabs - Array of objects { id: string, label: string, content: React.ReactNode }
 * @param {string} defaultTabId - (Optional) ID of the default active tab
 */
export default function TabMenu({ tabs, defaultTabId }) {
    const [activeTab, setActiveTab] = useState(defaultTabId || tabs[0]?.id);
    const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });
    const tabRefs = useRef({});

    useEffect(() => {
        const activeTabElement = tabRefs.current[activeTab];
        if (activeTabElement) {
            setIndicatorStyle({
                left: activeTabElement.offsetLeft,
                width: activeTabElement.offsetWidth
            });
        }
    }, [activeTab, tabs]);

    return (
        <div className="w-full">
            <div className="relative border-b border-gray-200">
                <div className="flex gap-8">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            ref={(el) => (tabRefs.current[tab.id] = el)}
                            onClick={() => setActiveTab(tab.id)}
                            className={`pb-4 text-lg font-semibold hover:cursor-pointer transition-colors duration-300 ${
                                activeTab === tab.id ? "text-primary" : "text-accent hover:text-neutral"
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div 
                    className="absolute bottom-0 h-0.5 bg-primary transition-all duration-300 ease-in-out"
                    style={{
                        left: `${indicatorStyle.left}px`,
                        width: `${indicatorStyle.width}px`
                    }}
                />
            </div>

            <div className="mt-6">
                {tabs.map((tab) => (
                    activeTab === tab.id && (
                        <div key={tab.id} className="animate-fadeIn">
                            {tab.content}
                        </div>
                    )
                ))}
            </div>
        </div>
    );
}
