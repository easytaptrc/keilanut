// Resultados (antes y después) que aparecen en la página de inicio.
import { useRef, useState } from 'react';
import { Badge, Field, Icon, Modal, Spinner, useToast } from '../../../components/ui';
import { BeforeAfter } from '../../../components/BeforeAfter';
import { compressImage } from '../../../lib/photos';
import { createResult, deleteResult, reorderResults, updateResult, useResults } from '../../../lib/results';
import { cx } from '../../../lib/utils';
import { Toggle } from './shared';

function PhotoPick({ label, value, onChange }) {
  const toast = useToast();
  const ref = useRef();
  const [busy, setBusy] = useState(false);
  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try { onChange(await compressImage(file, 900, 420_000)); } catch (er) { toast(er.message, 'err'); } finally { setBusy(false); }
  };
  return (
    <div className="field">
      <span>{label}</span>
      <button type="button" className="result-pick" onClick={() => ref.current.click()} disabled={busy}>
        {busy ? <Spinner /> : value ? <img src={value} alt={label} /> : <span><Icon name="camera" size={26} /><br />Subir foto</span>}
      </button>
      <input ref={ref} type="file" accept="image/*" hidden onChange={pick} />
    </div>
  );
}

function ResultForm({ value, onClose }) {
  const toast = useToast();
  const [f, setF] = useState({ before: null, after: null, caption: '', detail: '', active: true, ...value });
  const [ok, setOk] = useState(!!value?.id);
  const [busy, setBusy] = useState(false);
  const save = async () => {
    if (!f.before || !f.after) return toast('Sube la foto de antes y la de después', 'err');
    if (!ok) return toast('Confirma que tienes la autorización del paciente', 'err');
    setBusy(true);
    try {
      if (value?.id) await updateResult(value.id, f); else await createResult({ ...f, order: Date.now() / 1000 });
      toast('Resultado guardado', 'ok'); onClose();
    } catch (e) { toast(e.message, 'err'); } finally { setBusy(false); }
  };
  return (
    <Modal wide title={value?.id ? 'Editar resultado' : 'Nuevo antes y después'} onClose={() => !busy && onClose()}
      footer={<><button className="btn ghost" disabled={busy} onClick={onClose}>Cancelar</button><button className="btn" disabled={busy} onClick={save}>{busy ? <Spinner /> : <Icon name="check" size={16} />} Guardar</button></>}>
      <div className="stack">
        <div className="grid g2">
          <PhotoPick label="Antes" value={f.before} onChange={(before) => setF((x) => ({ ...x, before }))} />
          <PhotoPick label="Después" value={f.after} onChange={(after) => setF((x) => ({ ...x, after }))} />
        </div>
        <p className="tiny muted" style={{ margin: 0 }}>Usa fotos con el mismo encuadre y postura para que la comparación se vea bien. Puedes recortar la cara si el paciente lo prefiere.</p>
        <div className="grid g2">
          <Field label="Título (opcional)"><input className="input" value={f.caption} maxLength={80} onChange={(e) => setF({ ...f, caption: e.target.value })} placeholder="Ej. Ana · 12 semanas" /></Field>
          <Field label="Detalle (opcional)"><input className="input" value={f.detail} maxLength={200} onChange={(e) => setF({ ...f, detail: e.target.value })} placeholder="Ej. −8 kg y −10 cm de cintura" /></Field>
        </div>
        {f.before && f.after && <div className="result-preview"><BeforeAfter before={f.before} after={f.after} /></div>}
        <Toggle label="Mostrar en la página de inicio" checked={f.active !== false} onChange={(v) => setF({ ...f, active: v })} />
        <label className="row nowrap small consent"><input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} /><span>Tengo la autorización del paciente para publicar estas fotos.</span></label>
      </div>
    </Modal>
  );
}

export default function ResultsSettings() {
  const toast = useToast();
  const { list, loading } = useResults();
  const [edit, setEdit] = useState(null);
  const move = async (i, d) => {
    const j = i + d; if (j < 0 || j >= list.length) return;
    const x = [...list]; [x[i], x[j]] = [x[j], x[i]];
    try { await reorderResults(x); } catch (e) { toast(e.message, 'err'); }
  };
  const toggle = async (r) => { try { await updateResult(r.id, { ...r, active: r.active === false }); } catch (e) { toast(e.message, 'err'); } };
  const remove = async (r) => { if (!window.confirm('¿Eliminar este antes y después?')) return; try { await deleteResult(r.id); toast('Resultado eliminado', 'ok'); } catch (e) { toast(e.message, 'err'); } };
  return (
    <div className="stack" style={{ gap: 16 }}>
      <div className="notice small">Aparecen en la página de inicio (diseño de bloques) dentro del teléfono: los visitantes deslizan para comparar el antes y el después. Publica solo fotos con <b>autorización del paciente</b>.</div>
      <div className="card stack">
        <div className="row between">
          <h4 style={{ margin: 0 }}>Antes y después ({list.length})</h4>
          <button type="button" className="btn sm" onClick={() => setEdit({})}><Icon name="plus" size={16} /> Agregar</button>
        </div>
        {loading ? <Spinner /> : !list.length ? <p className="small muted" style={{ margin: 0 }}>Aún no hay resultados. Agrega el primero.</p> : (
          <div className="result-admin-list">
            {list.map((r, i) => (
              <div key={r.id} className={cx('result-admin', r.active === false && 'off')}>
                <div className="pair"><img src={r.before} alt="Antes" /><img src={r.after} alt="Después" /></div>
                <div className="grow" style={{ minWidth: 0 }}>
                  <b className="small">{r.caption || 'Sin título'}</b>
                  {r.detail && <div className="tiny muted">{r.detail}</div>}
                  {r.active === false && <Badge plain>Oculto</Badge>}
                </div>
                <div className="row-tools">
                  <button type="button" className="icon-btn sm" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Subir"><Icon name="arrowUp" size={15} /></button>
                  <button type="button" className="icon-btn sm" disabled={i === list.length - 1} onClick={() => move(i, 1)} aria-label="Bajar"><Icon name="arrowDown" size={15} /></button>
                  <button type="button" className="icon-btn sm" onClick={() => toggle(r)} aria-label={r.active === false ? 'Mostrar' : 'Ocultar'}><Icon name="eye" size={15} /></button>
                  <button type="button" className="icon-btn sm" onClick={() => setEdit(r)} aria-label="Editar"><Icon name="edit" size={15} /></button>
                  <button type="button" className="icon-btn sm danger" onClick={() => remove(r)} aria-label="Eliminar"><Icon name="trash" size={15} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {edit && <ResultForm value={edit.id ? edit : null} onClose={() => setEdit(null)} />}
    </div>
  );
}
