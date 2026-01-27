import {
    signInAnonymously as firebaseSignInAnonymously,
    onAuthStateChanged as firebaseOnAuthStateChanged,
    GoogleAuthProvider,
    signInWithPopup,
    signOut as firebaseSignOut,
    User
} from 'firebase/auth';
import {
    collection,
    doc,
    addDoc,
    deleteDoc,
    updateDoc,
    onSnapshot,
    query,
    orderBy,
    Timestamp
} from 'firebase/firestore';
import { auth, db } from './firebase.config';
import { Profile, Beneficiary } from '../components/types';

/**
 * Sign in user anonymously
 */
export const signInAnonymously = async () => {
    try {
        const userCredential = await firebaseSignInAnonymously(auth);
        return userCredential;
    } catch (error) {
        console.error("Error signing in anonymously:", error);
        throw error;
    }
};

/**
 * Sign in with Google popup
 */
export const signInWithGoogle = async () => {
    try {
        const provider = new GoogleAuthProvider();
        const result = await signInWithPopup(auth, provider);
        return result;
    } catch (error) {
        console.error("Error signing in with Google:", error);
        throw error;
    }
};

/**
 * Sign out current user
 */
export const signOut = async () => {
    try {
        await firebaseSignOut(auth);
    } catch (error) {
        console.error("Error signing out:", error);
        throw error;
    }
};

/**
 * Get current authenticated user
 */
export const getCurrentUser = (): User | null => {
    return auth.currentUser;
};

/**
 * Listen for authentication state changes
 */
export const onAuthStateChanged = (callback: (user: User | null) => void) => {
    return firebaseOnAuthStateChanged(auth, callback);
};

/**
 * Get reference to user's profiles collection
 */
const getProfilesRef = (userId: string) => {
    return collection(db, 'users', userId, 'profiles');
};

/**
 * Subscribe to real-time profile updates
 */
export const subscribeToProfiles = (
    userId: string,
    callback: (profiles: Profile[]) => void
) => {
    const profilesRef = getProfilesRef(userId);
    const q = query(profilesRef, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
        const profiles: Profile[] = [];
        snapshot.forEach((doc) => {
            const data = doc.data();
            profiles.push({
                id: doc.id,
                name: data.name,
                address: data.address,
                beneficiaries: data.beneficiaries,
                createdAt: data.createdAt?.toDate(),
                updatedAt: data.updatedAt?.toDate()
            });
        });
        callback(profiles);
    }, (error) => {
        console.error("Error fetching profiles:", error);
        // Log detailed error information for debugging
        if (error instanceof Error) {
            console.error("Error details:", {
                code: (error as any).code,
                message: error.message,
                stack: error.stack
            });
        }
    });

    return unsubscribe;
};

/**
 * Create a new profile in Firestore
 */
export const createProfile = async (
    userId: string,
    profile: Omit<Profile, 'id'>
) => {
    try {
        const profilesRef = getProfilesRef(userId);
        const docRef = await addDoc(profilesRef, {
            ...profile,
            createdAt: Timestamp.now(),
            updatedAt: Timestamp.now()
        });
        return docRef.id;
    } catch (error) {
        console.error("Error creating profile:", error);
        throw error;
    }
};

/**
 * Delete a profile from Firestore
 */
export const deleteProfile = async (userId: string, profileId: string) => {
    try {
        const profileRef = doc(db, 'users', userId, 'profiles', profileId);
        await deleteDoc(profileRef);
    } catch (error) {
        console.error("Error deleting profile:", error);
        throw error;
    }
};

/**
 * Update an existing profile in Firestore
 */
export const updateProfile = async (
    userId: string,
    profileId: string,
    data: Partial<Omit<Profile, 'id'>>
) => {
    try {
        const profileRef = doc(db, 'users', userId, 'profiles', profileId);
        await updateDoc(profileRef, {
            ...data,
            updatedAt: Timestamp.now()
        });
    } catch (error) {
        console.error("Error updating profile:", error);
        throw error;
    }
};
