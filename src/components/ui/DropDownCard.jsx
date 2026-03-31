"use client"
import { useState, useRef, useEffect } from "react";

export default function DropDownCard({title, content}){ 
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
        <h2 className="text-lg font-bold text-neutral tracking-tight">
          {title}
        </h2>
        <ChevronIcon isOpen={isOpen} />
      </div>

      {/* Contenu avec animation fluide de hauteur */}
      <div 
        className={`transition-all duration-300 ease-in-out ${
          isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="px-6">
          <hr className="border-t border-gray-100 w-full" />
        </div>
        <div className="p-6 text-gray-600 text-lg">
          {content}
        </div>
      </div>
    </div>
    )
}