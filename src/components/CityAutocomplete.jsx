"use client";

import React, { useState, useEffect, useRef } from "react";
import InputField from "./InputField";

export default function CityAutocomplete({
  value,
  onChange,
  onSelect,
  readOnly,
  error,
  errorMessage,
  label = "Ville",
  placeholder = "Paris",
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

  // Fetch from standard geo.api.gouv.fr
  useEffect(() => {
    const fetchCities = async () => {
      // Pour éviter de faire une requête à chaque lettre au tout début
      if (!value || value.length < 2 || readOnly || value === selectedValueRef.current) {
        setSuggestions([]);
        return;
      }
      setLoading(true);
      try {
        const res = await fetch(
          `https://geo.api.gouv.fr/communes?nom=${encodeURIComponent(
            value
          )}&fields=departement,codesPostaux&boost=population&limit=5`
        );
        const data = await res.json();
        
        // Formatter les données : s'il y a plusieurs codes postaux pour une ville, 
        // on peut soit les regrouper, soit créer une entrée par code postal.
        // Ici, on va créer une ligne par code postal pour que l'utilisateur 
        // puisse choisir le bon arrondissement ou la bonne distribution.
        const formattedSuggestions = [];
        data.forEach(city => {
          city.codesPostaux.forEach(cp => {
            formattedSuggestions.push({
              nom: city.nom,
              codePostal: cp,
              departement: city.departement ? city.departement.nom : ""
            });
          });
        });
        
        // On limite à 7 suggestions max après développement des codes postaux
        setSuggestions(formattedSuggestions.slice(0, 7));
        setIsOpen(true);
      } catch (err) {
        console.error("Erreur lors de la récupération des villes", err);
      } finally {
        setLoading(false);
      }
    };

    const delayDebounceFn = setTimeout(() => {
      fetchCities();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [value, readOnly]);

  const handleSelect = (suggestion) => {
    selectedValueRef.current = suggestion.nom;
    setIsOpen(false);
    onSelect({
      city: suggestion.nom,
      code: suggestion.codePostal,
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
        width={width}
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
            suggestions.map((suggestion, index) => (
              <li
                key={`${suggestion.nom}-${suggestion.codePostal}-${index}`}
                className="px-4 py-3 cursor-pointer hover:bg-gray-100 border-b border-gray-100 last:border-b-0 text-left"
                onClick={() => handleSelect(suggestion)}
              >
                <div className="font-medium text-sm text-gray-800">
                  {suggestion.nom}
                </div>
                <div className="text-xs text-gray-500">
                  {suggestion.codePostal} {suggestion.departement ? `- ${suggestion.departement}` : ""}
                </div>
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}
