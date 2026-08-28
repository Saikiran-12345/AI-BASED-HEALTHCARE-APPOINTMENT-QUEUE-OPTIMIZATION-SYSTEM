import React from 'react';

export interface FilterOption {
  label: string;
  value: string | number;
}

interface FilterProps {
  label?: string;
  value: string | number;
  onChange: (value: string) => void;
  options: FilterOption[];
  allLabel?: string;
}

export const FilterPanel: React.FC<FilterProps> = ({
  label,
  value,
  onChange,
  options,
  allLabel = 'All',
}) => {
  return (
    <div style={{ width: '100%' }}>
      {label && <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>{label}</label>}
      <select 
        className="form-control" 
        value={value} 
        onChange={(e) => onChange(e.target.value)}
        style={{ padding: '0.5rem 0.75rem', fontSize: '0.875rem' }}
      >
        <option value="">{allLabel}</option>
        {options.map((opt, idx) => (
          <option key={idx} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
};
export default FilterPanel;
