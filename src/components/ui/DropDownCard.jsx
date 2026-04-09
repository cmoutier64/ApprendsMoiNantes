"use client"
import { useState, useRef, useEffect } from "react";

export default function DropDownCard({title, content, avatar}){ 
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    const toggleDropdown = () => setIsOpen(!isOpen);
    useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const ChevronIcon = ({ isOpen }) => (
  <svg
    className={`w-6 h-6 text-[#2a3441] transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
  </svg>
);
    return(
        <div 
      ref={dropdownRef} 
      className="bg-white rounded-2xl shadow-md hover:shadow-lg transition-shadow duration-300 w-full overflow-hidden border border-slate-100"
    >
      {/* En-tête cliquable */}
      <div 
        onClick={toggleDropdown}
        className="p-6 cursor-pointer flex justify-between items-center bg-white hover:bg-slate-50 transition-colors select-none"
        role="button"
        tabIndex={0}
      >
        <div className="flex items-center gap-4">
          {avatar && (
            <img 
              src={avatar} 
              alt="Profil" 
              className="h-10 w-10 rounded-full border-2 border-neutral object-cover" 
            />
          )}
          <h2 className="text-lg font-bold text-neutral tracking-tight">
            {title}
          </h2>
        </div>
        <ChevronIcon isOpen={isOpen} />
      </div>

      {/* Contenu avec animation fluide de hauteur */}
      <div 
        className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
          isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div className="px-6">
            <hr className="border-t border-gray-100 w-full" />
          </div>
          <div className="p-4 sm:p-6 bg-slate-50/50">
            {content}
          </div>
        </div>
      </div>
    </div>
    )
}