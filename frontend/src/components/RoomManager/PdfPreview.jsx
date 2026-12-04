import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

export default function PdfPreview({ file }) {
  const [pdf, setPdf] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [width, setWidth] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [rendering, setRendering] = useState(true);
  const [pageText, setPageText] = useState("");
  const [error, setError] = useState("");
  const container = useRef(null), canvas = useRef(null);
  useEffect(() => {
    const observer = new ResizeObserver(entries => setWidth(Math.floor(entries[0].contentRect.width)));
    observer.observe(container.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    let active = true, task;
    async function load() {
      try {
        const [library, buffer] = await Promise.all([import("pdfjs-dist"), file.arrayBuffer()]);
        if (!active) return;
        library.GlobalWorkerOptions.workerSrc = workerUrl;
        const assets = `${import.meta.env.BASE_URL}pdf-assets/`;
        task = library.getDocument({ data: new Uint8Array(buffer), cMapUrl: assets + "cmaps/", cMapPacked: true,
          standardFontDataUrl: assets + "standard_fonts/", wasmUrl: assets + "wasm/", iccUrl: assets + "iccs/" });
        const document = await task.promise;
        if (active) setPdf(document);
      } catch (error) {
        if (active) setError(error.name === "PasswordException" ? "This PDF needs a password. Download it to open it." : "This PDF could not be previewed. Download it to open it.");
      }
    }
    load();
    return () => { active = false; task?.destroy().catch(() => {}); };
  }, [file]);
  useEffect(() => {
    if (!pdf || !width) return;
    let active = true, task;
    async function render() {
      try {
        const page = await pdf.getPage(pageNumber);
        if (!active) return;
        setRendering(true); setError("");
        const base = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: Math.min(width / base.width * zoom, 2400 / base.height) });
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        canvas.current.width = Math.floor(viewport.width * ratio);
        canvas.current.height = Math.floor(viewport.height * ratio);
        canvas.current.style.width = `${viewport.width}px`;
        canvas.current.style.height = `${viewport.height}px`;
        task = page.render({ canvas: canvas.current, viewport, transform: ratio > 1 ? [ratio, 0, 0, ratio, 0, 0] : undefined });
        await task.promise;
        const text = await page.getTextContent();
        if (active) { setPageText(text.items.map(item => item.str || "").join(" ")); setRendering(false); }
      } catch (error) {
        if (active && error.name !== "RenderingCancelledException") setError("This page could not be previewed. Download the document to view it.");
      }
    }
    render();
    return () => { active = false; task?.cancel(); };
  }, [pdf, pageNumber, width, zoom]);
  function changePage(amount) { setRendering(true); setPageNumber(number => number + amount); }
  function changeZoom(amount) { setRendering(true); setZoom(value => value + amount); }
  return <div className="pdf-preview" ref={container}>
    {error ? <p role="alert">{error}</p> : <>
      {!pdf && <p role="status">Loading PDF...</p>}
      {pdf && <div className="pdf-preview-toolbar"><div><button aria-label="Previous page" disabled={rendering || pageNumber === 1} onClick={() => changePage(-1)}><ChevronLeft size={16} /></button><span role="status">Page {pageNumber} of {pdf.numPages}</span><button aria-label="Next page" disabled={rendering || pageNumber === pdf.numPages} onClick={() => changePage(1)}><ChevronRight size={16} /></button></div><div><button aria-label="Zoom out" disabled={rendering || zoom <= 1} onClick={() => changeZoom(-0.25)}><Minus size={16} /></button><button aria-label="Zoom in" disabled={rendering || zoom >= 3} onClick={() => changeZoom(0.25)}><Plus size={16} /></button></div></div>}
      {pdf && rendering && <p role="status">Rendering page...</p>}
      <div className="pdf-preview-viewport"><canvas ref={canvas} aria-label={`PDF page ${pageNumber}`} data-rendered={pdf && !rendering ? "true" : "false"} /></div>
      <p className="pdf-preview-page-text">{pageText}</p>
    </>}
  </div>;
}
