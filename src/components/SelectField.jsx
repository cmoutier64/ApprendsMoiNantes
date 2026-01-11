export default function SelectField({
  label,
  className = "",
  value,
  onChange = () => {},
  options = [],
  ...props
}) {
  return (
    <div>
      {label && (
        <label className="block text-sm font-medium text-neutral mb-2">
          {label}
        </label>
      )}

      <div className="select select-lg w-full focus-within:outline-primary rounded-lg">
        <select
          {...props}
          value={value}
          onChange={onChange}
          className={`
            bg-white
            ${className}
          `}
        > 
          <option value="" disabled hidden>Sélectionner un élément</option>
          {options.map((opt) => (
            <option key={opt.id || opt} value={opt.id || opt}>
              {opt.name || opt}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
