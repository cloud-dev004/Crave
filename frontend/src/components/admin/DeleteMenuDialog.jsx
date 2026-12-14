import React from 'react';

export default function DeleteMenuDialog({ isOpen, onClose, onConfirm, itemName, isDeleting }) {
  if (!isOpen) return null;

  return (
    <>
      <div className="overlay" onClick={!isDeleting ? onClose : undefined} aria-hidden="true" />
      <div className="modal-container" style={{ maxWidth: '400px' }}>
        <div className="modal-header">
          <h2 className="modal-title">Delete Menu Item</h2>
        </div>
        <div className="modal-body">
          <p className="text-primary mb-2">Are you sure you want to delete <strong>{itemName}</strong>?</p>
          <p className="text-secondary text-sm">
            This removes the item from the active menu. Historical orders will not be affected.
          </p>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={onClose} disabled={isDeleting}>Cancel</button>
            <button 
              className="btn btn-primary" 
              style={{ background: 'var(--accent-red)' }} 
              onClick={onConfirm} 
              disabled={isDeleting}
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
