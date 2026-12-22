import { useEffect, useRef, useState } from 'react';
import ConfirmButton from '../../components/ConfirmButton.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useLive } from '../../hooks/useLive.js';
import { api } from '../../lib/api.js';
import { rs } from '../../lib/format.js';
import { preparePhoto } from '../../lib/image.js';
import { Thumb } from '../menu/MenuItem.jsx';

const TAGS = ['', 'Popular', 'Spicy', "Chef's pick", 'New'];

function ItemForm({ initial, cats, onSave, onCancel }) {
  const toast = useToast();
  const fileInput = useRef(null);
  const [form, setForm] = useState({
    name: initial.name ?? '',
    desc: initial.desc ?? '',
    price: initial.price ?? '',
    cat: initial.cat ?? cats[0] ?? '',
    tag: initial.tag ?? '',
    veg: initial.veg ?? false,
    image: initial.image ?? '',
  });
  const [photo, setPhoto] = useState(null); // a new photo chosen but not saved yet: { blob, url }
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  // Free the preview address when it is replaced or the form closes.
  useEffect(() => () => photo && URL.revokeObjectURL(photo.url), [photo]);

  async function pick(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      const blob = await preparePhoto(file);
      setPhoto({ blob, url: URL.createObjectURL(blob) });
    } catch (err) {
      toast(err.message);
    } finally {
      setBusy(false);
    }
  }

  const removePhoto = () => {
    setPhoto(null);
    setForm((f) => ({ ...f, image: '' }));
  };

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    await onSave(
      {
        name: form.name.trim(),
        desc: form.desc.trim(),
        price: Math.round(Number(form.price)),
        cat: form.cat,
        tag: form.tag,
        veg: form.veg,
        image: form.image.trim(),
      },
      photo?.blob ?? null,
    );
    setBusy(false);
  }

  const shown = photo ? photo.url : form.image;
  const link = form.image.startsWith('https://') ? form.image : '';

  return (
    <form className="form" onSubmit={submit}>
      <div className="g2">
        <div>
          <label className="fld" htmlFor="f-name">
            Dish name
          </label>
          <input id="f-name" type="text" required maxLength={80} value={form.name} onChange={set('name')} autoFocus />
        </div>
        <div>
          <label className="fld" htmlFor="f-price">
            Price (Rs)
          </label>
          <input id="f-price" type="number" required min="0" step="10" value={form.price} onChange={set('price')} />
        </div>
      </div>
      <div>
        <label className="fld" htmlFor="f-desc">
          Description
        </label>
        <input id="f-desc" type="text" maxLength={240} value={form.desc} onChange={set('desc')} />
      </div>

      <div>
        <span className="fld">Photo</span>
        <div className="photo">
          <Thumb item={{ name: form.name || '?', image: shown }} className="sm" />
          <div className="photo-actions">
            <button type="button" className="btn sm" onClick={() => fileInput.current?.click()} disabled={busy}>
              {shown ? 'Change photo' : 'Choose photo'}
            </button>
            {shown && (
              <button type="button" className="btn sm" onClick={removePhoto}>
                Remove photo
              </button>
            )}
            <input
              ref={fileInput}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={pick}
              hidden
              aria-label="Choose a photo file"
            />
          </div>
        </div>
        <label className="fld" htmlFor="f-img" style={{ marginTop: 10 }}>
          Or paste a photo link (starts with https://)
        </label>
        <input
          id="f-img"
          type="url"
          placeholder="https://..."
          value={link}
          onChange={(e) => {
            setPhoto(null);
            setForm((f) => ({ ...f, image: e.target.value }));
          }}
        />
      </div>

      <div className="g2">
        <div>
          <label className="fld" htmlFor="f-cat">
            Category
          </label>
          <select id="f-cat" value={form.cat} onChange={set('cat')}>
            {cats.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="fld" htmlFor="f-tag">
            Label
          </label>
          <select id="f-tag" value={form.tag} onChange={set('tag')}>
            {TAGS.map((t) => (
              <option key={t} value={t}>
                {t || 'None'}
              </option>
            ))}
          </select>
        </div>
      </div>
      <label className="opt">
        <input type="checkbox" checked={form.veg} onChange={set('veg')} /> Vegetarian
      </label>
      <div className="btns">
        <button className="btn primary sm" type="submit" disabled={busy}>
          {busy ? 'Saving...' : 'Save dish'}
        </button>
        <button className="btn sm" type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function AdminMenu() {
  const menu = useLive(api.menu, ['menu']);
  const toast = useToast();
  const [editing, setEditing] = useState(null); // 'new' | dish id | null
  const [newCat, setNewCat] = useState('');

  if (menu.loading) return <p className="state">Loading...</p>;
  if (!menu.data) return <p className="state err">{menu.error?.message ?? 'Could not load the menu'}</p>;

  const { items, settings } = menu.data;
  const cats = settings.cats;

  /** Run an API call, refresh the list and report any error. Returns true on success. */
  async function run(action, success) {
    try {
      await action();
      await menu.reload();
      if (success) toast(success);
      return true;
    } catch (err) {
      toast(err.message);
      return false;
    }
  }

  async function save(values, photoBlob) {
    const ok = await run(async () => {
      const item =
        editing === 'new' ? await api.staff.createItem(values) : await api.staff.updateItem(editing, values);
      if (photoBlob) await api.staff.uploadPhoto(item.id, photoBlob);
    }, 'Dish saved');
    if (ok) setEditing(null);
  }

  async function addCategory(e) {
    e.preventDefault();
    const name = newCat.trim();
    if (!name) return;
    if (await run(() => api.staff.addCategory(name), 'Category added')) setNewCat('');
  }

  return (
    <>
      <div className="rowhead">
        <h2>Menu</h2>
        <button className="btn primary sm" onClick={() => setEditing('new')}>
          Add dish
        </button>
      </div>

      <div className="cats">
        {cats.map((c) => {
          const count = items.filter((i) => i.cat === c).length;
          return (
            <span className="chip" key={c}>
              {c} <span className="muted">{count}</span>
              {count === 0 && cats.length > 1 && (
                <button
                  className="x"
                  aria-label={`Remove category ${c}`}
                  onClick={() => run(() => api.staff.deleteCategory(c), 'Category removed')}
                >
                  {'×'}
                </button>
              )}
            </span>
          );
        })}
      </div>
      <form className="addcat" onSubmit={addCategory}>
        <input
          type="text"
          placeholder="New category"
          aria-label="New category name"
          maxLength={40}
          value={newCat}
          onChange={(e) => setNewCat(e.target.value)}
        />
        <button className="btn sm" type="submit">
          Add
        </button>
      </form>

      {editing === 'new' && <ItemForm initial={{}} cats={cats} onSave={save} onCancel={() => setEditing(null)} />}

      {cats.map((cat) => {
        const dishes = items.filter((i) => i.cat === cat);
        if (!dishes.length) return null;
        return (
          <section key={cat}>
            <h3 className="grp">{cat}</h3>
            {dishes.map((m) =>
              editing === m.id ? (
                <ItemForm key={m.id} initial={m} cats={cats} onSave={save} onCancel={() => setEditing(null)} />
              ) : (
                <div className={`arow${m.avail ? '' : ' off'}`} key={m.id}>
                  <div className="ainfo">
                    <Thumb item={m} className="xs" />
                    <span className={`dot${m.veg ? ' v' : ''}`} />
                    <b>{m.name}</b>
                    <span className="muted">{rs(m.price)}</span>
                    {m.tag && <span className="tag">{m.tag}</span>}
                  </div>
                  <label className="switch">
                    <input
                      type="checkbox"
                      checked={m.avail}
                      onChange={(e) => run(() => api.staff.updateItem(m.id, { avail: e.target.checked }))}
                    />
                    <span>{m.avail ? 'Available' : 'Sold out'}</span>
                  </label>
                  <button className="btn sm" onClick={() => setEditing(m.id)}>
                    Edit
                  </button>
                  <ConfirmButton
                    label="Delete"
                    confirmLabel="Tap to confirm"
                    onConfirm={() => run(() => api.staff.deleteItem(m.id), 'Dish deleted')}
                  />
                </div>
              ),
            )}
          </section>
        );
      })}
    </>
  );
}
