const auth = { currentUser: JSON.parse(sessionStorage.getItem('__mockUser') || 'null'), authStateReady: async () => {} };
export function getAuth() { return auth; }
export async function signInWithEmailAndPassword(a, email, senha) {
  if (senha !== 'teste123') { const e = new Error('bad'); e.code = 'auth/invalid-credential'; throw e; }
  a.currentUser = { email }; sessionStorage.setItem('__mockUser', JSON.stringify(a.currentUser)); return { user: a.currentUser };
}
export const EmailAuthProvider = { credential: (email, senha) => ({ email, senha }) };
export async function reauthenticateWithCredential(user, cred) {
  if (cred.senha !== 'teste123') { const e = new Error('bad'); e.code = 'auth/invalid-credential'; throw e; }
  return { user };
}
export async function updatePassword(user, nova) { (globalThis.__SENHAS ||= []).push([user.email, nova.length]); }
export async function signOut(a) { a.currentUser = null; sessionStorage.removeItem('__mockUser'); }
