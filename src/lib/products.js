// Productos recomendados: los da de alta la nutrióloga en Ajustes y los ven sus pacientes (dieta y PDF).
import { useEffect, useState } from 'react';
import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc, writeBatch } from 'firebase/firestore';
import { db } from '../firebase';

export const DEFAULT_PRODUCT_SETTINGS = {
  title: 'Productos recomendados',
  intro: 'Son las marcas con mejor contenido nutricional. Úsalas como guía cuando hagas tus compras.',
  categories: ['Lácteos', 'Cereales y panes', 'Proteínas', 'Aderezos y salsas', 'Snacks', 'Bebidas', 'Suplementos', 'Extras'],
  showBrandSheets: true,
};
export const mergeProductSettings = (p) => ({ ...DEFAULT_PRODUCT_SETTINGS, ...(p || {}), categories: p?.categories?.length ? p.categories : DEFAULT_PRODUCT_SETTINGS.categories });

/** Productos en tiempo real (activeOnly: solo los visibles para pacientes) */
export function useProducts(activeOnly = false) {
  const [state, setState] = useState({ list: [], loading: true });
  useEffect(() => onSnapshot(query(collection(db, 'products'), orderBy('order', 'asc')),
    (s) => setState({ list: s.docs.map((d) => ({ id: d.id, ...d.data() })), loading: false }),
    () => setState({ list: [], loading: false })), []);
  return activeOnly ? { ...state, list: state.list.filter((p) => p.active !== false) } : state;
}

const clean = (p) => ({
  name: String(p.name || '').trim().slice(0, 120), brand: String(p.brand || '').trim().slice(0, 80),
  category: String(p.category || '').trim().slice(0, 60), note: String(p.note || '').trim().slice(0, 400),
  where: String(p.where || '').trim().slice(0, 120), link: /^https:\/\/\S+$/i.test(String(p.link || '').trim()) ? String(p.link).trim().slice(0, 300) : '',
  image: p.image || null, active: p.active !== false, order: Number(p.order) || 0, updatedAt: serverTimestamp(),
});
export const createProduct = (p) => addDoc(collection(db, 'products'), clean(p));
export const updateProduct = (id, p) => updateDoc(doc(db, 'products', id), clean(p));
export const deleteProduct = (id) => deleteDoc(doc(db, 'products', id));
export async function reorderProducts(list) {
  const b = writeBatch(db);
  list.forEach((p, i) => b.update(doc(db, 'products', p.id), { order: (i + 1) * 10 }));
  await b.commit();
}

/** Agrupa por categoría respetando el orden de categorías de Ajustes */
export function groupProducts(list, categories) {
  const groups = new Map(categories.map((c) => [c, []]));
  for (const p of list) { const c = p.category || 'Otros'; if (!groups.has(c)) groups.set(c, []); groups.get(c).push(p); }
  return [...groups.entries()].filter(([, items]) => items.length);
}
