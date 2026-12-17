import { doc, getDoc, setDoc, updateDoc, increment, serverTimestamp, arrayUnion, arrayRemove } from 'firebase/firestore';
import { getDB } from './firebase';

export interface UserAddress {
  id: string;
  label: 'Home' | 'Work' | 'College' | 'Other';
  name: string;
  phone: string;
  street: string; // Used for Flat/House No
  fullAddress: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  distance?: string; // Optional calculated distance string e.g. '0 m', '1.5 km'
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  dob?: string;
  anniversary?: string;
  gender?: 'Male' | 'Female' | 'Other';
  phoneNumber?: string;
  address?: UserAddress; // Legacy, kept for backward compatibility with checkout
  savedAdrockets?: UserAddress[];
  totalSavings: number;
  wishlist: string[];
  createdAt?: any;
  updatedAt?: any;
}

/**
 * Fetches the user profile from Firestore. Creates a default one if it doesn't exist.
 */
export const getUserProfile = async (uid: string, email: string, displayName: string): Promise<UserProfile> => {
  const db = getDB();
  const userRef = doc(db, 'users', uid);
  const userSnap = await getDoc(userRef);

  if (userSnap.exists()) {
    return userSnap.data() as UserProfile;
  }

  // Create default profile
  const defaultProfile: UserProfile = {
    uid,
    email,
    displayName,
    totalSavings: 0,
    wishlist: [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(userRef, defaultProfile);
  return defaultProfile;
};

/**
 * Updates user personal info and address.
 */
export const updateUserProfile = async (uid: string, data: Partial<UserProfile>) => {
  const db = getDB();
  const userRef = doc(db, 'users', uid);
  
  await updateDoc(userRef, {
    ...data,
    updatedAt: serverTimestamp()
  });
};

/**
 * Saves a new address to the user's savedAdrockets array.
 */
export const saveUserAddress = async (uid: string, address: UserAddress) => {
  const db = getDB();
  const userRef = doc(db, 'users', uid);
  
  await updateDoc(userRef, {
    savedAdrockets: arrayUnion(address),
    updatedAt: serverTimestamp()
  });
};

/**
 * Adds savings to the user's total.
 */
export const addSavings = async (uid: string, amount: number) => {
  const db = getDB();
  const userRef = doc(db, 'users', uid);
  
  await updateDoc(userRef, {
    totalSavings: increment(amount),
    updatedAt: serverTimestamp()
  });
};

/**
 * Syncs the local wishlist with Firestore when user logs in.
 */
export const syncWishlistToFirestore = async (uid: string, localWishlist: string[]) => {
  const db = getDB();
  const userRef = doc(db, 'users', uid);
  const userSnap = await getDoc(userRef);
  
  if (userSnap.exists()) {
    const data = userSnap.data() as UserProfile;
    const cloudWishlist = data.wishlist || [];
    
    // Combine arrays and remove duplicates
    const mergedWishlist = Array.from(new Set([...cloudWishlist, ...localWishlist]));
    
    if (mergedWishlist.length > cloudWishlist.length) {
      await updateDoc(userRef, {
        wishlist: mergedWishlist,
        updatedAt: serverTimestamp()
      });
    }
    return mergedWishlist;
  }
  return localWishlist;
};

/**
 * Toggle a single item in the Firestore wishlist.
 */
export const toggleWishlistItemInFirestore = async (uid: string, productId: string, isAdding: boolean) => {
  const db = getDB();
  const userRef = doc(db, 'users', uid);
  
  await updateDoc(userRef, {
    wishlist: isAdding ? arrayUnion(productId) : arrayRemove(productId),
    updatedAt: serverTimestamp()
  });
};
