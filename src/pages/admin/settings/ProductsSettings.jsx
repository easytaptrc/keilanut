// Productos recomendados: alta, edición, foto, categoría, orden y visibilidad.
import { useRef, useState } from 'react';
import { Badge, Field, Icon, Modal, Spinner, useToast } from '../../../components/ui';
import { compressImage } from '../../../lib/photos';
import { createProduct, deleteProduct, groupProducts, mergeProductSettings, reorderProducts, updateProduct, useProducts } from '../../../lib/products';
import { cx } from '../../../lib/utils';
import { LinesInput, SaveBar, Toggle, savePart } from './shared';

const EMPTY = { name: '', brand: '', category: '', note: '', where: '', link: '', image: null, active: true };

function ProductForm({ value, categories, onClose, onSaved }) {
  const toast = useToast();
  const [f, setF] = useState({ ...EMPTY, category: categories[0] || '', ...value });
  const [busy, setBusy] = useState(false);
  const ref = useRef();
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e?.target ? e.target.value : e }));
  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try { setF((x) => ({ ...x, image: null })); const image = await compressImage(file); setF((x) => ({ ...x, image })); } catch (er) { toast(er.message, 'err'); }
  };
  const save = async () => {
    if (!f.name.trim()) return toast('Escribe el nombre del producto', 'err');
    if (f.link && !/^https:\/\/\S+$/i.test(f.link.trim())) return toast('El enlace debe empezar con https://', 'err');
    setBusy(true);
    try {
      if (value?.id) await updateProduct(value.id, f); else await createProduct({ ...f, order: Date.now() / 1000 });
      toast(value?.id ? 'Producto actualizado' : 'Producto agregado', 'ok'); onSaved?.(); onClose();
    } catch (er) { toast(er.message, 'err'); } finally { setBusy(false); }
  };
  return (
    <Modal title={value?.id ? 'Editar producto' : 'Nuevo producto recomendado'} onClose={() => !busy && onClose()}
      footer={<><button className="btn ghost" disabled={busy} onClick={onClose}>Cancelar</button><button className="btn" disabled={busy} onClick={save}>{busy ? <Spinner /> : <Icon name="check" size={16} />} Guardar</button></>}>
      <div className="stack">
        <div className="product-photo-edit">
          {f.image ? <img src={f.image} alt="" /> : <div className="ph"><Icon name="image" size={32} /></div>}
          <div className="stack" style={{ gap: 6 }}>
            <button type="button" className="btn light sm" onClick={() => ref.current.click()}><Icon name="upload" size={16} /> {f.image ? 'Cambiar foto' : 'Subir foto'}</button>
            {f.image && <button type="button" className="btn link xs" style={{ color: 'var(--danger)', alignSelf: 'flex-start' }} onClick={() => setF((x) => ({ ...x, image: null }))}>Quitar foto</button>}
            <span className="tiny muted">Foto del producto (se ajusta sola).</span>
          </div>
          <input ref={ref} type="file" accept="image/*" hidden onChange={pick} />
        </div>
        <div className="grid g2">
          <Field label="Producto" required><input className="input" value={f.name} onChange={set('name')} maxLength={120} placeholder="Ej. Yogurt griego natural" /></Field>
          <Field label="Marca"><input className="input" value={f.brand} onChange={set('brand')} maxLength={80} placeholder="Ej. Chobani" /></Field>
          <Field label="Categoría"><select className="select" value={f.category} onChange={set('category')}>{[...new Set([...categories, f.category].filter(Boolean))].map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Dónde comprarlo"><input className="input" value={f.where} onChange={set('where')} maxLength={120} placeholder="Ej. Costco, Walmart, HEB" /></Field>
          <Field label="Por qué lo recomiendo / cómo usarlo" className="span2"><textarea className="textarea" rows={2} value={f.note} onChange={set('note')} maxLength={400} placeholder="Ej. Alto en proteína y sin azúcar. 1 taza = 1 porción." /></Field>
          <Field label="Enlace (opcional)" hint="Página para comprarlo; debe empezar con https://" className="span2"><input className="input" value={f.link} onChange={set('link')} maxLength={300} placeholder="https://…" /></Field>
        </div>
        <Toggle label="Visible para mis pacientes" checked={f.active !== false} onChange={(v) => setF((x) => ({ ...x, active: v }))} />
      </div>
    </Modal>
  );
}

export default function ProductsSettings({ pub }) {
  const toast = useToast();
  const { list, loading } = useProducts();
  const [cfg, setCfg] = useState(() => mergeProductSettings(pub.products));
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [edit, setEdit] = useState(null);
  const [q, setQ] = useState('');
  const upd = (patch) => { setCfg((c) => ({ ...c, ...patch })); setDirty(true); };

  const saveCfg = async () => {
    setBusy(true);
    try { await savePart('public', { products: { ...cfg, categories: cfg.categories.map((c) => c.trim()).filter(Boolean) } }); setDirty(false); toast('Ajustes de productos guardados', 'ok'); }
    catch (e) { toast(e.message, 'err'); } finally { setBusy(false); }
  };
  const move = async (p, dir) => {
    const same = list.filter((x) => (x.category || 'Otros') === (p.category || 'Otros'));
    const i = same.findIndex((x) => x.id === p.id), j = i + dir;
    if (j < 0 || j >= same.length) return;
    const reordered = [...list];
    const a = reordered.findIndex((x) => x.id === same[i].id), b = reordered.findIndex((x) => x.id === same[j].id);
    [reordered[a], reordered[b]] = [reordered[b], reordered[a]];
    try { await reorderProducts(reordered); } catch (e) { toast(e.message, 'err'); }
  };
  const toggle = async (p) => { try { await updateProduct(p.id, { ...p, active: p.active === false }); } catch (e) { toast(e.message, 'err'); } };
  const remove = async (p) => { if (!window.confirm(`¿Eliminar “${p.name}”?`)) return; try { await deleteProduct(p.id); toast('Producto eliminado', 'ok'); } catch (e) { toast(e.message, 'err'); } };

  const shown = list.filter((p) => !q.trim() || `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q.toLowerCase()));
  const groups = groupProducts(shown, cfg.categories);

  return (
    <div className="stack" style={{ gap: 16 }}>
      <div className="notice small">Los productos aparecen en la <b>Dieta</b> de tus pacientes (con foto, marca y tu nota) y en el <b>PDF con tu diseño</b>. Puedes apagarlos sin borrarlos y ordenarlos dentro de cada categoría.</div>
      <div className="card stack">
        <div className="row between">
          <h4 style={{ margin: 0 }}>Mis productos ({list.length})</h4>
          <button type="button" className="btn sm" onClick={() => setEdit({})}><Icon name="plus" size={16} /> Agregar producto</button>
        </div>
        {list.length > 6 && <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar producto, marca o categoría…" aria-label="Buscar producto" />}
        {loading ? <Spinner /> : !list.length ? <p className="small muted" style={{ margin: 0 }}>Aún no tienes productos. Agrega el primero con su foto.</p> : groups.map(([cat, items]) => (
          <div key={cat} className="stack" style={{ gap: 8 }}>
            <div className="eyebrow">{cat}</div>
            <div className="product-admin-list">
              {items.map((p, i) => (
                <div key={p.id} className={cx('product-admin', p.active === false && 'off')}>
                  {p.image ? <img src={p.image} alt="" /> : <div className="ph"><Icon name="image" size={22} /></div>}
                  <div className="grow" style={{ minWidth: 0 }}>
                    <b className="small">{p.name}</b>
                    <div className="tiny muted">{[p.brand, p.where].filter(Boolean).join(' · ')}</div>
                    {p.active === false && <Badge plain>Oculto</Badge>}
                  </div>
                  <div className="row-tools">
                    <button type="button" className="icon-btn sm" disabled={i === 0} onClick={() => move(p, -1)} aria-label="Subir"><Icon name="arrowUp" size={15} /></button>
                    <button type="button" className="icon-btn sm" disabled={i === items.length - 1} onClick={() => move(p, 1)} aria-label="Bajar"><Icon name="arrowDown" size={15} /></button>
                    <button type="button" className="icon-btn sm" onClick={() => toggle(p)} aria-label={p.active === false ? 'Mostrar' : 'Ocultar'} title={p.active === false ? 'Mostrar' : 'Ocultar'}><Icon name="eye" size={15} /></button>
                    <button type="button" className="icon-btn sm" onClick={() => setEdit(p)} aria-label="Editar"><Icon name="edit" size={15} /></button>
                    <button type="button" className="icon-btn sm danger" onClick={() => remove(p)} aria-label="Eliminar"><Icon name="trash" size={15} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="card stack">
        <h4 style={{ margin: 0 }}>Cómo se muestran</h4>
        <div className="grid g2">
          <Field label="Título de la sección"><input className="input" value={cfg.title} onChange={(e) => upd({ title: e.target.value })} /></Field>
          <Field label="Texto de introducción"><input className="input" value={cfg.intro} onChange={(e) => upd({ intro: e.target.value })} /></Field>
        </div>
        <Field label="Categorías (una por renglón, en este orden)"><LinesInput rows={6} value={cfg.categories} onChange={(categories) => upd({ categories })} /></Field>
        <Toggle label="Mostrar también las hojas de marcas de mis PDF (lácteos, cereales, aderezos, guía visual)" checked={cfg.showBrandSheets !== false} onChange={(v) => upd({ showBrandSheets: v })} />
      </div>
      <SaveBar onSave={saveCfg} busy={busy} dirty={dirty} />
      {edit && <ProductForm value={edit.id ? edit : null} categories={cfg.categories} onClose={() => setEdit(null)} />}
    </div>
  );
}
