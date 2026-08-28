import React from 'react';
import { Search } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({ value, onChange, placeholder = 'Search...' }) => {
  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <input
        type="text"
        className="form-control"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ paddingLeft: '2.5rem' }}
      />
      <div 
        style={{ 
          position: 'absolute', 
          left: '0.875rem', 
          top: '50%', 
          transform: 'translateY(-50%)', 
          color: '#94a3b8', 
          pointerEvents: 'none',
          display: 'flex',
          alignItems: 'center'
        }}
      >
        <Search size={18} />
      </div>
    </div>
  );
};
export default SearchBar;
