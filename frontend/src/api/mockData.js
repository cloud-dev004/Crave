/**
 * CRAVE — Mock Data Adapter
 * Provides realistic demo data when the backend is not running.
 * Real API can be connected by swapping USE_MOCK_DATA to false
 * and ensuring VITE_API_URL points to the live backend.
 */

// Toggle this to false when real backend is ready
export const USE_MOCK_DATA = false;

/* ---- Canteen Status ---- */
export const mockCanteenStatus = {
  queue: 'Low',        // Low | Medium | High
  kitchen: 'Normal',   // Normal | Busy
  pickup: 'Fast',      // Fast | Delayed
  estimatedMinutes: 8,
};

/* ---- Menu Items ---- */
export const mockMenuItems = [
  {
    _id: 'mi1',
    name: 'Chicken Rice',
    description: 'Tender chicken pieces cooked with aromatic spices and basmati rice.',
    price: 90,
    category: 'lunch',
    isVeg: false,
    isAvailable: true,
    prepTime: 8,
    imageUrl: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400&q=75',
  },
  {
    _id: 'mi2',
    name: 'Masala Dosa',
    description: 'Crispy dosa with spiced potato filling, served with sambar and chutney.',
    price: 60,
    category: 'breakfast',
    isVeg: true,
    isAvailable: true,
    prepTime: 6,
    imageUrl: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=400&q=75',
  },
  {
    _id: 'mi3',
    name: 'Veg Meals',
    description: 'Full South Indian thali with rice, sambar, rasam, kootu, and papad.',
    price: 80,
    category: 'lunch',
    isVeg: true,
    isAvailable: true,
    prepTime: 10,
    imageUrl: 'https://images.unsplash.com/photo-1626132647523-66b29f189177?w=400&q=75',
  },
  {
    _id: 'mi4',
    name: 'Sandwich',
    description: 'Grilled vegetable sandwich with cheese, onion, tomato, and mint chutney.',
    price: 55,
    category: 'snacks',
    isVeg: true,
    isAvailable: true,
    prepTime: 5,
    imageUrl: 'https://images.unsplash.com/photo-1539252554453-80ab65ce3586?w=400&q=75',
  },
  {
    _id: 'mi5',
    name: 'Chicken Noodles',
    description: 'Wok-tossed egg noodles with chicken, veggies, and a savory soy sauce blend.',
    price: 70,
    category: 'lunch',
    isVeg: false,
    isAvailable: true,
    prepTime: 8,
    imageUrl: 'https://images.unsplash.com/photo-1618449840665-9ed506d73a34?w=400&q=75',
  },
  {
    _id: 'mi6',
    name: 'Idli Sambar',
    description: 'Soft steamed rice cakes served with fresh sambar and coconut chutney.',
    price: 40,
    category: 'breakfast',
    isVeg: true,
    isAvailable: true,
    prepTime: 5,
    imageUrl: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&q=75',
  },
  {
    _id: 'mi7',
    name: 'Lime Juice',
    description: 'Fresh squeezed lime with a hint of ginger, served chilled.',
    price: 25,
    category: 'beverages',
    isVeg: true,
    isAvailable: true,
    prepTime: 2,
    imageUrl: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400&q=75',
  },
  {
    _id: 'mi8',
    name: 'Poha',
    description: 'Flattened rice cooked with mustard seeds, curry leaves, onion, and lemon.',
    price: 30,
    category: 'breakfast',
    isVeg: true,
    isAvailable: false,  // sold out
    prepTime: 5,
    imageUrl: 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=400&q=75',
  },
  {
    _id: 'mi9',
    name: 'Masala Tea',
    description: 'Strong CTC tea brewed with ginger, cardamom, and fresh milk.',
    price: 20,
    category: 'beverages',
    isVeg: true,
    isAvailable: true,
    prepTime: 3,
    imageUrl: 'https://images.unsplash.com/photo-1597318181409-cf64d0b5d8a2?w=400&q=75',
  },
  {
    _id: 'mi10',
    name: 'Fried Rice',
    description: 'Egg fried rice with mixed vegetables and soy sauce.',
    price: 65,
    category: 'lunch',
    isVeg: false,
    isAvailable: true,
    prepTime: 10,
    imageUrl: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=400&q=75',
  },
  {
    _id: 'mi11',
    name: 'Veg Biryani',
    description: 'Fragrant basmati rice with seasonal veggies and biryani spices.',
    price: 70,
    category: 'lunch',
    isVeg: true,
    isAvailable: true,
    prepTime: 12,
    imageUrl: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=400&q=75',
  },
  {
    _id: 'mi12',
    name: 'Cold Coffee',
    description: 'Chilled coffee with milk and ice cream — the perfect pick-me-up.',
    price: 45,
    category: 'beverages',
    isVeg: true,
    isAvailable: true,
    prepTime: 3,
    imageUrl: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&q=75',
  },
];

/* ---- Mock Auth ---- */
export const mockUsers = [
  {
    _id: 'u1',
    name: 'John Doe',
    rollNumber: 'MCA2024001',
    email: 'john@college.edu',
    role: 'student',
  },
  {
    _id: 'u2',
    name: 'Admin',
    rollNumber: 'ADMIN001',
    email: 'admin@college.edu',
    role: 'admin',
  },
];

export function mockLogin(rollNumber, password) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const user = mockUsers.find(
        (u) => u.rollNumber.toLowerCase() === rollNumber.toLowerCase()
      );
      if (user && password.length >= 4) {
        resolve({ token: 'mock_jwt_token_' + user._id, user });
      } else {
        reject(new Error('Invalid roll number or password'));
      }
    }, 900);
  });
}

export function mockGetMenu(filters = {}) {
  return new Promise((resolve) => {
    setTimeout(() => {
      let items = [...mockMenuItems];
      if (filters.category && filters.category !== 'all') {
        items = items.filter((i) => i.category === filters.category);
      }
      if (filters.isVeg === true) {
        items = items.filter((i) => i.isVeg);
      }
      if (filters.isVeg === false) {
        items = items.filter((i) => !i.isVeg);
      }
      if (filters.available) {
        items = items.filter((i) => i.isAvailable);
      }
      if (filters.maxPrice) {
        items = items.filter((i) => i.price <= filters.maxPrice);
      }
      resolve(items);
    }, 600);
  });
}

/* ---- Mock Admin Methods ---- */
export function mockAddMenu(itemData) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newItem = {
        ...itemData,
        _id: 'mi' + Date.now(),
        isAvailable: itemData.isAvailable ?? true
      };
      mockMenuItems.push(newItem);
      resolve(newItem);
    }, 600);
  });
}

export function mockUpdateMenu(id, itemData) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const index = mockMenuItems.findIndex((i) => i._id === id);
      if (index === -1) return reject(new Error('Item not found'));
      mockMenuItems[index] = { ...mockMenuItems[index], ...itemData };
      resolve(mockMenuItems[index]);
    }, 600);
  });
}

export function mockDeleteMenu(id) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const index = mockMenuItems.findIndex((i) => i._id === id);
      if (index === -1) return reject(new Error('Item not found'));
      mockMenuItems.splice(index, 1);
      resolve({ message: 'Deleted' });
    }, 600);
  });
}

export function mockUpdateAvailability(id, isAvailable) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const index = mockMenuItems.findIndex((i) => i._id === id);
      if (index === -1) return reject(new Error('Item not found'));
      mockMenuItems[index].isAvailable = isAvailable;
      resolve(mockMenuItems[index]);
    }, 400);
  });
}
