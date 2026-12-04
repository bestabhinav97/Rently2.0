import { useRef, useState, useEffect } from "react";
import { toast } from "react-toastify";
import { API_BASE, request, json } from "../../api/client";
import "./HouseImages.css";
import { Camera } from "lucide-react";
export default function HouseImages({ houseId, images = [], setImages }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selected, setSelected] = useState([]);
  const [busy, setBusy] = useState(false);
  const input = useRef(null);
  useEffect(() => () => selected.forEach(item => URL.revokeObjectURL(item.url)), [selected]);
  const active = images[Math.min(activeIndex, images.length - 1)];
  function select(event) {
    const files = [...event.target.files];
    event.target.value = "";
    if (images.length + files.length > 3) { toast.error("Upload up to 3 photos total"); return; }
    if (files.some(file => !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024)) { toast.error("Choose JPG, PNG or WEBP images up to 5 MB each"); return; }
    setSelected(files.map(file => ({ file, url: URL.createObjectURL(file) })));
  }
  async function upload() {
    if (busy || !selected.length) return;
    setBusy(true);
    const body = new FormData(); selected.forEach(item => body.append("images", item.file));
    const data = await request(`/house/uploadImages/${houseId}`, { method: "PATCH", body });
    if (data.success) { setImages(data.data); setSelected([]); setActiveIndex(0); toast.success("Photos saved"); }
    else toast.error(data.message);
    setBusy(false);
  }
  async function remove() {
    if (busy || !window.confirm("Delete this property photo?")) return;
    setBusy(true);
    const data = await request(`/house/deleteImage/${houseId}`, json("PATCH", { imagePath: active }));
    if (data.success) { setImages(data.data); setActiveIndex(0); }
    else toast.error(data.message);
    setBusy(false);
  }
  return <div className="house-images">
    {active ? <div className="cover-container"><img src={`${API_BASE}${active}`} alt="Property" className="cover-image" /><div className="cover-overlay"><span className="image-counter">{activeIndex + 1} / {images.length}</span><button className="delete-cover-btn" disabled={busy} onClick={remove} aria-label="Delete image">&times;</button></div>{images.length > 1 && <><button className="nav-btn nav-btn--prev" onClick={() => setActiveIndex(i => (i - 1 + images.length) % images.length)} aria-label="Previous photo">&lsaquo;</button><button className="nav-btn nav-btn--next" onClick={() => setActiveIndex(i => (i + 1) % images.length)} aria-label="Next photo">&rsaquo;</button></>}</div> : <button className="empty-cover" disabled={busy} onClick={() => input.current.click()}><span className="empty-cover-icon"><Camera size={22} /></span><span className="empty-cover-title">Add property photos</span><span className="empty-cover-sub">Up to 3 photos, 5 MB each</span></button>}
    {images.length > 0 && <div className="thumbnail-strip">{images.map((photo, i) => <button key={photo} aria-label={`Show photo ${i + 1}`} className={`thumbnail-btn ${i === activeIndex ? "thumbnail-btn--active" : ""}`} onClick={() => setActiveIndex(i)}><img src={`${API_BASE}${photo}`} alt="" className="thumbnail-image" /></button>)}{images.length < 3 && <button className="add-thumbnail" disabled={busy} onClick={() => input.current.click()} aria-label="Add photo">+</button>}</div>}
    {!!selected.length && <div className="upload-preview"><div className="preview-images-row">{selected.map(item => <img key={item.url} src={item.url} alt="Selected photo" className="preview-image" />)}</div><button className="upload-btn" disabled={busy} onClick={upload}>{busy ? "Saving..." : "Save photos"}</button><button disabled={busy} onClick={() => setSelected([])}>Cancel</button></div>}
    <input type="file" accept="image/jpeg,image/png,image/webp" multiple ref={input} hidden onChange={select} />
  </div>;
}
