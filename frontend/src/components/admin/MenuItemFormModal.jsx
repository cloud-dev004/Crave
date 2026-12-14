import { useState, useEffect } from 'react';
import './MenuItemFormModal.css';

export default function MenuItemFormModal({ isOpen, onClose, onSubmit, initialData, isSaving }) {
  const isEditing = !!initialData;
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'lunch',
    isVeg: true,
    imageUrl: '',
    isAvailable: true
  });
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({
          name: initialData.name || '',
          description: initialData.description || '',
          price: initialData.price || '',
          category: initialData.category || 'lunch',
          isVeg: initialData.isVeg ?? true,
          imageUrl: initialData.imageUrl || '',
          isAvailable: initialData.isAvailable ?? true
        });
      } else {
        setFormData({
          name: '',
          description: '',
          price: '',
          category: 'lunch',
          isVeg: true,
          imageUrl: '',
          isAvailable: true
        });
      }
      setError(null);
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleRadioChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);
    
    // Validate
    if (!formData.name.trim()) return setError('Name is required');
    if (!formData.price || isNaN(formData.price) || Number(formData.price) <= 0) return setError('Valid price is required');
    
    onSubmit({
      ...formData,
      price: Number(formData.price)
    });
  };

  return (
    <>
      <div className="overlay" onClick={!isSaving ? onClose : undefined} aria-hidden="true" />
      <div className="modal-container">
        <div className="modal-header">
          <h2 className="modal-title">{isEditing ? 'Edit Menu Item' : 'Add Menu Item'}</h2>
          <button className="modal-close" onClick={!isSaving ? onClose : undefined} disabled={isSaving}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        
        <form className="modal-body" onSubmit={handleSubmit}>
          {error && <div className="form-error mb-4">{error}</div>}
          
          <div className="form-group">
            <label className="form-label" htmlFor="name">Name</label>
            <input 
              className="form-input" 
              id="name" name="name" 
              value={formData.name} 
              onChange={handleChange}
              placeholder="e.g. Chicken Rice"
              disabled={isSaving}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="description">Description</label>
            <textarea 
              className="form-input" 
              id="description" name="description" 
              value={formData.description} 
              onChange={handleChange}
              placeholder="Brief description of the item"
              rows={3}
              disabled={isSaving}
            />
          </div>

          <div className="form-row">
            <div className="form-group flex-1">
              <label className="form-label" htmlFor="price">Price (₹)</label>
              <input 
                className="form-input" 
                id="price" name="price" 
                type="number"
                min="1"
                step="1"
                value={formData.price} 
                onChange={handleChange}
                placeholder="0"
                disabled={isSaving}
              />
            </div>

            <div className="form-group flex-1">
              <label className="form-label" htmlFor="category">Category</label>
              <select 
                className="form-input" 
                id="category" name="category" 
                value={formData.category} 
                onChange={handleChange}
                disabled={isSaving}
              >
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="snacks">Snacks</option>
                <option value="beverages">Beverages</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Type</label>
            <div className="flex gap-4">
              <label className="radio-label">
                <input 
                  type="radio" 
                  name="isVeg" 
                  checked={formData.isVeg === true} 
                  onChange={() => handleRadioChange('isVeg', true)}
                  disabled={isSaving}
                />
                <span className="radio-text flex items-center gap-1"><span className="veg-dot veg"></span> Veg</span>
              </label>
              <label className="radio-label">
                <input 
                  type="radio" 
                  name="isVeg" 
                  checked={formData.isVeg === false} 
                  onChange={() => handleRadioChange('isVeg', false)}
                  disabled={isSaving}
                />
                <span className="radio-text flex items-center gap-1"><span className="veg-dot nonveg"></span> Non-Veg</span>
              </label>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="imageUrl">Image URL (optional)</label>
            <input 
              className="form-input" 
              id="imageUrl" name="imageUrl" 
              value={formData.imageUrl} 
              onChange={handleChange}
              placeholder="https://..."
              disabled={isSaving}
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isSaving}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={isSaving}>
              {isSaving ? 'Saving...' : (isEditing ? 'Save Changes' : 'Add Menu Item')}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
