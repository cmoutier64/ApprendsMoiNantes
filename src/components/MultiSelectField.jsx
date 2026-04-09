"use client";
import React, { useState, useRef, useEffect } from "react";

export default function MultiSelectField({
  placeholder = "des éléments",
  options = [],
  values = [], // tableau des valeurs sélectionnées
  onChange = () => { },
  containerClassName = "",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleOption = (val) => {
    const newVal = values.includes(val)
      ? values.filter((v) => v !== val)
      : [...values, val];
    onChange(newVal);
  };

  return (
    <div className={`relative ${containerClassName}`} ref={wrapperRef}>
      <div
        className="select select-lg w-full focus-within:outline-primary rounded-lg bg-white flex items-center cursor-pointer overflow-hidden p-0 px-8"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="truncate w-full text-left">
          {values.length === 0 ? (
            <span className="text-gray-400">Sélectionner {placeholder}</span>
          ) : (
            <span className="font-medium text-primary">{values.length} sélectionné(s)</span>
          )}
        </div>
      </div>

      {/* Badges */}
      {values.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {values.map((val) => (
            <span key={val} className="badge badge-primary text-white gap-1 py-3 px-3">
              {val}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-3 w-3 cursor-pointer hover:opacity-75"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleOption(val);
                }}
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </span>
          ))}
        </div>
      )}

      {isOpen && (
        <ul className="absolute z-10 w-[200px] bg-white border border-gray-200 rounded-lg mt-1 shadow-lg max-h-60 overflow-y-auto">
          {options.map((opt) => {
            const val = opt.name || opt;
            const isSelected = values.includes(val);
            return (
              <li
                key={opt.id || val}
                className="px-4 py-3 cursor-pointer hover:bg-gray-100 flex items-center gap-2"
                onClick={() => toggleOption(val)}
              >
                <input
                  type="checkbox"
                  className="checkbox checkbox-sm checkbox-primary"
                  readOnly
                  checked={isSelected}
                />
                <span>{val}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
