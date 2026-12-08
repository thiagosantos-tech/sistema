// ============================================================================
// CONEXÃO COM O FIREBASE
// Todo o sistema usa um único projeto: erefif-20e2c.
//   - Secretaria e Biblioteca: coleções originais (oficios, books, loans...).
//   - Pedagógico: coleções com prefixo "ped_" (copiadas do antigo projeto do
//     site Pedagógico, que ficou bloqueado como cópia de segurança).
// Só entra quem tem conta no Firebase Authentication, e as Regras do Firestore
// liberam cada setor apenas para as contas daquele setor (firestore.rules).
// ============================================================================
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.0.0/firebase-app.js';
import {
    getFirestore, collection, doc, getDocs, addDoc, updateDoc, deleteDoc, serverTimestamp
} from 'https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js';
import {
    getAuth, signInWithEmailAndPassword, signOut, EmailAuthProvider, reauthenticateWithCredential, updatePassword
} from 'https://www.gstatic.com/firebasejs/11.0.0/firebase-auth.js';

const configEref = {
    apiKey: 'AIzaSyC9Re8fIJitOsmiThVx0V2SAuTJjLf3hTg',
    authDomain: 'erefif-20e2c.firebaseapp.com',
    projectId: 'erefif-20e2c',
    storageBucket: 'erefif-20e2c.firebasestorage.app',
    messagingSenderId: '883192289689',
    appId: '1:883192289689:web:e64e163b0d968d655d1b08'
};

const app = initializeApp(configEref);
const db = getFirestore(app);

// "eref" e "ped" são nomes lógicos usados pelas telas; os dois ficam no mesmo banco.
export const bancos = {
    eref: { db, prefixo: '' },
    ped: { db, prefixo: 'ped_' }
};

export const auth = getAuth(app);

export const fs = { collection, doc, getDocs, addDoc, updateDoc, deleteDoc, serverTimestamp };
export const authApi = { signInWithEmailAndPassword, signOut, EmailAuthProvider, reauthenticateWithCredential, updatePassword };
