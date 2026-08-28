import React from 'react';
import Modal from './Modal';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isDanger?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  isDanger = false,
}) => {
  const footer = (
    <>
      <button className="btn btn-outline" onClick={onClose}>
        {cancelText}
      </button>
      <button 
        className={`btn ${isDanger ? 'btn-danger' : 'btn-primary'}`} 
        onClick={() => {
          onConfirm();
          onClose();
        }}
      >
        {confirmText}
      </button>
    </>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} footer={footer}>
      <p style={{ fontSize: '0.95rem', color: '#1e293b' }}>{message}</p>
    </Modal>
  );
};
export default ConfirmDialog;
