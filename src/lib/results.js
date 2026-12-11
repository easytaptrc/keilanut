// Resultados de pacientes (antes y después) que la nutrióloga publica en su página de inicio.
import { useEffect, useState } from 'react';
import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc, writeBatch } from 'firebase/firestore';
import { db } from '../firebase';

export function useResults(activeOnly = false) {
  const [state, setState] = useState({ list: [], loading: true });
  useEffect(() => onSnapshot(query(collection(db, 'results'), orderBy('order', 'asc')),
    (s) => setState({ list: s.docs.map((d) => ({ id: d.id, ...d.data() })), loading: false }),
    () => setState({ list: [], loading: false })), []);
  return activeOnly ? { ...state, list: state.list.filter((r) => r.active !== false && r.before && r.after) } : state;
}

const clean = (r) => ({
  before: r.before || null, after: r.after || null,
  caption: String(r.caption || '').trim().slice(0, 80),
  detail: String(r.detail || '').trim().slice(0, 200),
  active: r.active !== false, order: Number(r.order) || 0, updatedAt: serverTimestamp(),
});
export const createResult = (r) => addDoc(collection(db, 'results'), clean(r));
export const updateResult = (id, r) => updateDoc(doc(db, 'results', id), clean(r));
export const deleteResult = (id) => deleteDoc(doc(db, 'results', id));
export async function reorderResults(list) {
  const b = writeBatch(db);
  list.forEach((r, i) => b.update(doc(db, 'results', r.id), { order: (i + 1) * 10 }));
  await b.commit();
}
