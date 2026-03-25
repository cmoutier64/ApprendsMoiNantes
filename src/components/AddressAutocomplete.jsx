"use client";

import React, { useState, useEffect, useRef } from "react";
import InputField from "./InputField";

export default function AddressAutocomplete({
  value,
  onChange,
  onSelect,
  readOnly,
  error,
  errorMessage,
  label = "Adresse",
  placeholder = "27 rue de la Margueritte",
  width = "full",
}) {
  const [suggestions, setSuggestions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef(null);
  const selectedValueRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [wrapperRef]);

  // Fetch from standard api-adresse.data.gouv.fr
  useEffect(() => {
    const fetchAddresses = async () => {
      if (!value || value.length < 3 || readOnly || value === selectedValueRef.current) {
        setSuggestions([]);
        return;
      }
      setLoading(true);
      try {
        const res = await fetch(
          `https://api-adresse.data.gouv.fr/search/?q=${encodeURIComponent(
            value
          )}&limit=5`
        );
        const data = await res.json();
        setSuggestions(data.features || []);
        setIsOpen(true);
      } catch (err) {
        console.error("Erreur lors de la récupération des adresses", err);
      } finally {
        setLoading(false);
      }
    };

    const delayDebounceFn = setTimeout(() => {
      fetchAddresses();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [value, readOnly]);

  const handleSelect = (suggestion) => {
    const { name, postcode, city } = suggestion.properties;
    selectedValueRef.current = name;
    setIsOpen(false);
    onSelect({
      address: name,
      code: postcode,
      city: city,
    });
  };

  return (
    <div className={`relative w-${width}`} ref={wrapperRef}>
      <InputField
        type="text"
        label={label}
        value={value}
        readOnly={readOnly}
        placeholder={placeholder}
        width={width} // Pass full to take the wrapper width
        onChange={(e) => {
          onChange(e);
          setIsOpen(true);
        }}
        error={error}
        errorMessage={errorMessage}
      />
      {isOpen && suggestions.length > 0 && !readOnly && (
        <ul className="absolute z-10 w-full bg-white border border-gray-200 rounded-lg mt-1 shadow-lg max-h-60 overflow-y-auto">
          {loading && (
            <li className="px-4 py-2 text-sm text-gray-500">Chargement...</li>
          )}
          {!loading &&
            suggestions.map((suggestion) => (
              <li
                key={suggestion.properties.id}
                className="px-4 py-3 cursor-pointer hover:bg-gray-100 border-b border-gray-100 last:border-b-0 text-left"
                onClick={() => handleSelect(suggestion)}
              >
                <div className="font-medium text-sm text-gray-800">
                  {suggestion.properties.name}
                </div>
                <div className="text-xs text-gray-500">
                  {suggestion.properties.postcode} {suggestion.properties.city}
                </div>
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}
