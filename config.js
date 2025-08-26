// Firebase Configuration File - LIVE CONFIGURATION
// School ERP System - Firebase Integration

// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, signInWithEmailAndPassword, signOut, createUserWithEmailAndPassword, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, addDoc, getDocs, doc, updateDoc, deleteDoc, query, where, orderBy, serverTimestamp } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyDkD35Iz8kyOciFl14-WtXKySjdgnHE_eU",
    authDomain: "schoolerp-a02fe.firebaseapp.com",
    projectId: "schoolerp-a02fe",
    storageBucket: "schoolerp-a02fe.firebasestorage.app",
    messagingSenderId: "1022096546756",
    appId: "1:1022096546756:web:dc6dfd7b4529000621a291",
    measurementId: "G-G9DMXPBLK3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// Export Firebase services for use in other modules
export { app, analytics, auth, db, storage };
export {
    signInWithEmailAndPassword,
    signOut,
    createUserWithEmailAndPassword,
    onAuthStateChanged,
    collection,
    addDoc,
    getDocs,
    doc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    serverTimestamp,
    ref,
    uploadBytes,
    getDownloadURL
};

// Database collections structure for Firestore
export const COLLECTIONS = {
    STUDENTS: 'students',
    STAFF: 'staff',
    MARKS: 'marks',
    CERTIFICATES: 'certificates',
    USERS: 'users'
};

// Default admin user (create this manually in Firebase Auth Console)
export const DEFAULT_ADMIN = {
    email: 'admin@school.com',
    password: 'admin123',
    displayName: 'School Administrator'
};