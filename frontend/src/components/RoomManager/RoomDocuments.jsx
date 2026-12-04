import { useEffect, useRef, useState } from "react";
import { FileText, Upload, Eye, Download, Trash2, Image } from "lucide-react";
import Modal from "../global/Modal";
import documentsApi from "../../api/roomDocumentApi";
import "./RoomDocuments.css";
import PdfPreview from "./PdfPreview";

const allowedTypes = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
const fileSize = size => size < 1024 * 1024 ? `${Math.max(1, Math.round(size / 1024))} KB` : `${(size / (1024 * 1024)).toFixed(1)} MB`;
function saveFile(url, name) {
  const link = document.createElement("a");
  link.href = url; link.download = name;
  document.body.appendChild(link); link.click(); link.remove();
}
export default function RoomDocuments({ roomId }) {
  const [documents, setDocuments] = useState([]);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [preview, setPreview] = useState(null);
  const picker = useRef(null);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  useEffect(() => {
    let active = true;
    documentsApi.list(roomId).then(res => {
      if (!active) return;
      if (res.success) { setDocuments(res.data); setError(""); }
      else setError(res.message);
      setLoading(false);
    });
    return () => { active = false; };
  }, [roomId, attempt]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview.url); }, [preview]);
  async function upload(event) {
    event.preventDefault();
    if (busy) return;
    setError(""); setMessage("");
    if (!files.length) { setError("Choose a document to upload."); return; }
    if (files.length > 3) { setError("Upload up to 3 documents at a time."); return; }
    if (files.some(file => !allowedTypes.includes(file.type))) { setError("Choose PDF, JPG, PNG or WEBP files."); return; }
    if (files.some(file => file.size > 10 * 1024 * 1024)) { setError("Each document must be 10 MB or smaller."); return; }
    if (documents.length + files.length > 20) { setError("A room can store up to 20 documents. Remove a document to make space."); return; }
    setBusy(true);
    const res = await documentsApi.upload(roomId, files);
    if (!mounted.current) return;
    if (res.success) { setDocuments(res.data); setFiles([]); picker.current.value = ""; setMessage("Documents saved to this room."); }
    else setError(res.message);
    setBusy(false);
  }
  async function open(entry, download = false) {
    if (busy) return;
    setBusy(true); setError(""); setMessage("");
    try {
      const blob = await documentsApi.file(roomId, entry._id);
      if (!mounted.current) return;
      const url = URL.createObjectURL(blob);
      if (download) { saveFile(url, entry.name); setTimeout(() => URL.revokeObjectURL(url), 1000); }
      else setPreview({ ...entry, url, blob });
    } catch (error) { if (mounted.current) setError(error.message || "Unable to load the document."); }
    finally { if (mounted.current) setBusy(false); }
  }
  async function remove(entry) {
    if (busy || !window.confirm(`Remove ${entry.name} from this room? This cannot be undone.`)) return;
    setBusy(true); setError(""); setMessage("");
    const res = await documentsApi.remove(roomId, entry._id);
    if (!mounted.current) return;
    if (res.success) { setDocuments(res.data); setMessage("Document removed."); }
    else setError(res.message);
    setBusy(false);
  }
  return <section className="room-documents" aria-labelledby="room-documents-title" aria-busy={busy}>
    <div className="room-documents-heading surface-heading"><span><FileText size={18} aria-hidden="true" /></span><div><h2 id="room-documents-title">Room documents <span>{documents.length}/20</span></h2><p>Agreements, inspections and paperwork. Private to you.</p></div></div>
    {loading ? <p role="status">Loading documents...</p> : <>
      <form className="room-documents-upload" onSubmit={upload}>
        <label htmlFor="room-document-files"><Upload size={18} aria-hidden="true" /> Choose room documents</label>
        <input ref={picker} id="room-document-files" type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.webp" disabled={busy || documents.length >= 20} onChange={event => { setFiles(Array.from(event.target.files)); setMessage(""); setError(""); }} />
        <p>PDF, JPG, PNG or WEBP. Up to 10 MB each, 3 files per upload.</p>
        {files.length > 0 && <p className="room-documents-selection">Selected: {files.map(file => file.name).join(", ")}</p>}
        <button type="submit" className="room-documents-upload-button" disabled={busy || !files.length}>{busy ? "Working..." : "Upload documents"}</button>
      </form>
      {!documents.length && !error && <div className="room-documents-empty"><FileText size={28} aria-hidden="true" /><p>No documents yet</p><span>Upload room paperwork here to find it later, even after a tenant moves out.</span></div>}
      <ul className="room-document-list">{documents.map(entry => {
        const FileIcon = entry.mimeType.startsWith("image/") ? Image : FileText;
        return <li key={entry._id}><div className="room-document-icon"><FileIcon size={19} aria-hidden="true" /></div><div className="room-document-info"><strong>{entry.name}</strong><span>{entry.mimeType === "application/pdf" ? "PDF" : "Image"} · {fileSize(entry.size)} · {new Date(entry.uploadedAt).toLocaleDateString()}</span></div><div className="room-document-actions"><button type="button" disabled={busy} onClick={() => open(entry)} aria-label={`View ${entry.name}`} title="View"><Eye size={16} aria-hidden="true" /></button><button type="button" disabled={busy} onClick={() => open(entry, true)} aria-label={`Download ${entry.name}`} title="Download"><Download size={16} aria-hidden="true" /></button><button type="button" disabled={busy} onClick={() => remove(entry)} aria-label={`Remove ${entry.name}`} title="Remove" className="room-document-remove"><Trash2 size={16} aria-hidden="true" /></button></div></li>;
      })}</ul>
    </>}
    {error && <p className="room-documents-error" role="alert">{error} <button type="button" disabled={busy} onClick={() => { setFiles([]); setMessage(""); setLoading(true); setAttempt(a => a + 1); }}>Reload documents</button></p>}
    {message && <p className="room-documents-message" role="status">{message}</p>}
    {preview && <Modal isOpen onClose={() => setPreview(null)} title={preview.name}><div className="room-document-preview">{preview.mimeType.startsWith("image/") ? <img src={preview.url} alt={preview.name} /> : <PdfPreview key={preview._id} file={preview.blob} />}<p>If the preview is unavailable, download the document to open it.</p><button className="room-documents-upload-button" onClick={() => saveFile(preview.url, preview.name)}><Download size={16} aria-hidden="true" /> Download document</button></div></Modal>}
  </section>;
}
