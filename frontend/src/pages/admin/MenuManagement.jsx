import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getMenuApi, addMenuApi, updateMenuApi, deleteMenuApi, updateAvailabilityApi } from '../../api/menu.api.js';
import { useToast } from '../../context/ToastContext.jsx';
import MenuItemFormModal from '../../components/admin/MenuItemFormModal.jsx';
import DeleteMenuDialog from '../../components/admin/DeleteMenuDialog.jsx';
import './MenuManagement.css';

export default function MenuManagement() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Filters
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [availFilter, setAvailFilter] = useState('all'); // 'all', 'available', 'soldout'

  // Modals
  const [isFormOpen, setIsFormOpen] = useState(searchParams.get('action') === 'add');
  const [editingItem, setEditingItem] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  
  const [deleteItem, setDeleteItem] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const { show: showToast } = useToast();

  useEffect(() => {
    loadMenu();
  }, []);

  async function loadMenu() {
    try {
      setLoading(true);
      const data = await getMenuApi();
      setMenu(data);
    } catch (err) {
      console.error(err);
      showToast('Failed to load menu.', 'error');
    } finally {
      setLoading(false);
    }
  }

  // Filtered menu
  const filteredMenu = menu.filter(item => {
    if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
    if (availFilter === 'available' && !item.isAvailable) return false;
    if (availFilter === 'soldout' && item.isAvailable) return false;
    if (searchQuery) {
      return item.name.toLowerCase().includes(searchQuery.toLowerCase());
    }
    return true;
  });

  const handleOpenAdd = () => {
    setEditingItem(null);
    setIsFormOpen(true);
    setSearchParams({}); // Clear query params if any
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (formData) => {
    try {
      setIsSaving(true);
      if (editingItem) {
        await updateMenuApi(editingItem._id, formData);
        showToast('Menu item updated successfully.', 'success');
      } else {
        await addMenuApi(formData);
        showToast('Menu item added successfully.', 'success');
      }
      setIsFormOpen(false);
      loadMenu();
    } catch (err) {
      console.error(err);
      showToast('Failed to save menu item.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteItem) return;
    try {
      setIsDeleting(true);
      await deleteMenuApi(deleteItem._id);
      showToast('Menu item deleted.', 'success');
      setDeleteItem(null);
      loadMenu();
    } catch (err) {
      console.error(err);
      showToast('Failed to delete menu item.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleAvailability = async (item) => {
    try {
      const newAvail = !item.isAvailable;
      // Optimistic update
      setMenu(prev => prev.map(m => m._id === item._id ? { ...m, isAvailable: newAvail } : m));
      await updateAvailabilityApi(item._id, newAvail);
      showToast(`Item marked as ${newAvail ? 'Available' : 'Sold Out'}.`, 'success');
    } catch (err) {
      console.error(err);
      // Revert
      setMenu(prev => prev.map(m => m._id === item._id ? { ...m, isAvailable: item.isAvailable } : m));
      showToast('Failed to update availability.', 'error');
    }
  };

  return (
    <div className="menu-management page-enter">
      <header className="menu-header mb-6">
        <div>
          <h2 className="text-primary font-bold">Menu Management</h2>
          <p className="text-secondary mt-1">Manage today's food catalog.</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAdd}>+ Add Menu Item</button>
      </header>

      <section className="menu-filters surface p-4 mb-6">
        <div className="search-bar">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-muted">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input 
            type="text" 
            placeholder="Search food..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-groups">
          <div className="filter-group scroll-x">
            <button className={`filter-btn ${categoryFilter === 'all' ? 'active' : ''}`} onClick={() => setCategoryFilter('all')}>All</button>
            <button className={`filter-btn ${categoryFilter === 'breakfast' ? 'active' : ''}`} onClick={() => setCategoryFilter('breakfast')}>Breakfast</button>
            <button className={`filter-btn ${categoryFilter === 'lunch' ? 'active' : ''}`} onClick={() => setCategoryFilter('lunch')}>Lunch</button>
            <button className={`filter-btn ${categoryFilter === 'snacks' ? 'active' : ''}`} onClick={() => setCategoryFilter('snacks')}>Snacks</button>
            <button className={`filter-btn ${categoryFilter === 'beverages' ? 'active' : ''}`} onClick={() => setCategoryFilter('beverages')}>Beverages</button>
          </div>

          <div className="filter-separator hide-mobile"></div>

          <div className="filter-group scroll-x">
            <button className={`filter-btn ${availFilter === 'all' ? 'active' : ''}`} onClick={() => setAvailFilter('all')}>All</button>
            <button className={`filter-btn ${availFilter === 'available' ? 'active' : ''}`} onClick={() => setAvailFilter('available')}>Available</button>
            <button className={`filter-btn ${availFilter === 'soldout' ? 'active' : ''}`} onClick={() => setAvailFilter('soldout')}>Sold Out</button>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="flex-col gap-4">
          {[1,2,3,4].map(i => <div key={i} className="skeleton" style={{ height: '80px', width: '100%' }} />)}
        </div>
      ) : filteredMenu.length === 0 ? (
        <div className="surface p-10 text-center flex-col items-center justify-center gap-4">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <line x1="9" y1="3" x2="9" y2="21" />
          </svg>
          <div>
            <p className="text-primary font-medium">No menu items found.</p>
            {searchQuery || categoryFilter !== 'all' || availFilter !== 'all' ? (
              <p className="text-secondary text-sm mt-1">Try clearing your filters.</p>
            ) : (
              <p className="text-secondary text-sm mt-1">Your menu is empty.</p>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="menu-table-container hide-mobile surface">
            <table className="menu-table">
              <thead>
                <tr>
                  <th>Food</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMenu.map(item => (
                  <tr key={item._id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="menu-item-img-sm">
                          {item.imageUrl ? <img src={item.imageUrl} alt={item.name} /> : <div className="img-placeholder">🍲</div>}
                        </div>
                        <span className="font-medium text-primary">{item.name}</span>
                      </div>
                    </td>
                    <td className="capitalize text-secondary">{item.category}</td>
                    <td className="font-medium">₹{item.price}</td>
                    <td>
                      <span className="flex items-center gap-1 text-sm text-secondary">
                        <span className={`veg-dot ${item.isVeg ? 'veg' : 'nonveg'}`}></span> {item.isVeg ? 'Veg' : 'Non-Veg'}
                      </span>
                    </td>
                    <td>
                      <button 
                        className={`status-toggle ${item.isAvailable ? 'available' : 'soldout'}`}
                        onClick={() => handleToggleAvailability(item)}
                        title="Click to toggle"
                      >
                        {item.isAvailable ? 'Available' : 'Sold Out'}
                      </button>
                    </td>
                    <td>
                      <div className="flex justify-end gap-2">
                        <button className="btn-icon" onClick={() => handleOpenEdit(item)} title="Edit">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 20h9" />
                            <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                          </svg>
                        </button>
                        <button className="btn-icon text-red hover:text-red hover:bg-red-soft" onClick={() => setDeleteItem(item)} title="Delete">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="menu-cards-container hide-desktop">
            {filteredMenu.map(item => (
              <div key={item._id} className="menu-card surface">
                <div className="menu-card-header">
                  <div className="menu-card-img">
                    {item.imageUrl ? <img src={item.imageUrl} alt={item.name} /> : <div className="img-placeholder">🍲</div>}
                  </div>
                  <div className="menu-card-info">
                    <h3 className="font-bold text-primary">{item.name}</h3>
                    <div className="text-xs text-secondary capitalize flex items-center gap-1 mt-1">
                      {item.category} • <span className={`veg-dot ${item.isVeg ? 'veg' : 'nonveg'}`} style={{ transform: 'scale(0.8)' }}></span> {item.isVeg ? 'Veg' : 'Non-Veg'}
                    </div>
                    <div className="font-semibold mt-1">₹{item.price}</div>
                  </div>
                </div>
                <div className="menu-card-actions">
                  <button 
                    className={`status-toggle ${item.isAvailable ? 'available' : 'soldout'} flex-1 justify-center`}
                    onClick={() => handleToggleAvailability(item)}
                  >
                    {item.isAvailable ? 'Available' : 'Sold Out'}
                  </button>
                  <button className="btn btn-secondary flex-1" onClick={() => handleOpenEdit(item)}>Edit</button>
                  <button className="btn-icon" onClick={() => setDeleteItem(item)}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <MenuItemFormModal 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        onSubmit={handleFormSubmit}
        initialData={editingItem}
        isSaving={isSaving}
      />

      <DeleteMenuDialog 
        isOpen={!!deleteItem}
        onClose={() => setDeleteItem(null)}
        onConfirm={handleDeleteConfirm}
        itemName={deleteItem?.name}
        isDeleting={isDeleting}
      />
    </div>
  );
}
