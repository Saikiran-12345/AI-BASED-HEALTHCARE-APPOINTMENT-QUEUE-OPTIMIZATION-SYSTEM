import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalItems,
  itemsPerPage,
  onPageChange,
}) => {
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  if (totalPages <= 1) return null;

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 0', borderTop: '1px solid var(--border-color)', marginTop: '1rem' }}>
      <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
        Showing page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> ({totalItems} total items)
      </span>
      
      <div style={{ display: 'inline-flex', gap: '0.25rem' }}>
        <button
          className="btn btn-outline btn-sm"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          style={{ padding: '0.25rem 0.5rem', display: 'flex', alignItems: 'center' }}
        >
          <ChevronLeft size={16} />
        </button>
        
        {Array.from({ length: totalPages }).map((_, idx) => {
          const page = idx + 1;
          const isCurrent = page === currentPage;
          return (
            <button
              key={idx}
              className={`btn btn-sm ${isCurrent ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => onPageChange(page)}
              style={{ minWidth: '32px', padding: '0.25rem' }}
            >
              {page}
            </button>
          );
        })}

        <button
          className="btn btn-outline btn-sm"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          style={{ padding: '0.25rem 0.5rem', display: 'flex', alignItems: 'center' }}
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};
export default Pagination;
