import { useEffect, useRef, useState } from "react";
import { Download, Image, MousePointer2, Pencil, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageHeading } from "./shell";
import { useWorkspace } from "./workspace-context";
export function LayersStudio() {
  const { assets } = useWorkspace();
  const images = assets.filter((a) => a.type.startsWith("image/"));
  const [id, setId] = useState(""),
    [tool, setTool] = useState("pointer"),
    [zoom, setZoom] = useState(100),
    [brightness, setBrightness] = useState(100),
    [contrast, setContrast] = useState(100),
    [saturation, setSaturation] = useState(100),
    [size, setSize] = useState(8);
  const ref = useRef<HTMLCanvasElement>(null),
    drawing = useRef(false);
  const asset = images.find((a) => a.id === id);
  function render() {
    const canvas = ref.current;
    if (!canvas || !asset) return;
    const url = URL.createObjectURL(asset.blob);
    const image = new window.Image();
    image.onload = () => {
      canvas.width = image.width;
      canvas.height = image.height;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
        ctx.drawImage(image, 0, 0);
        ctx.filter = "none";
      }
      URL.revokeObjectURL(url);
    };
    image.src = url;
  }
  useEffect(() => {
    render();
  }, [asset, brightness, contrast, saturation]);
  function draw(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = ref.current,
      ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || tool !== "brush" || !drawing.current) return;
    const rect = canvas.getBoundingClientRect();
    ctx.fillStyle = getComputedStyle(canvas).getPropertyValue("--destructive");
    ctx.beginPath();
    ctx.arc(
      ((e.clientX - rect.left) * canvas.width) / rect.width,
      ((e.clientY - rect.top) * canvas.height) / rect.height,
      (size * canvas.width) / rect.width,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  return (
    <>
      <PageHeading
        title="Layers Studio"
        description="Refine your reference with local color adjustments and annotations."
      />
      <div className="workspace-grid">
        <section className="control-panel">
          <div className="field">
            <label htmlFor="layer-image">Source image</label>
            <select
              id="layer-image"
              className="form-input"
              value={id}
              onChange={(e) => setId(e.target.value)}
            >
              <option value="">Choose an uploaded image</option>
              {images.map((a) => (
                <option value={a.id} key={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
          <div className="segmented" role="group" aria-label="Editing tools">
            <Button
              variant={tool === "pointer" ? "secondary" : "ghost"}
              title="Pointer"
              aria-label="Pointer tool"
              aria-pressed={tool === "pointer"}
              onClick={() => setTool("pointer")}
            >
              <MousePointer2 />
            </Button>
            <Button
              variant={tool === "brush" ? "secondary" : "ghost"}
              title="Annotation brush"
              aria-label="Annotation brush"
              aria-pressed={tool === "brush"}
              onClick={() => setTool("brush")}
            >
              <Pencil />
            </Button>
            <Button
              variant="ghost"
              title="Reset image"
              aria-label="Reset image"
              onClick={() => {
                setBrightness(100);
                setContrast(100);
                setSaturation(100);
                render();
              }}
            >
              <RotateCcw />
            </Button>
          </div>
          {[
            ["Brightness", brightness, setBrightness],
            ["Contrast", contrast, setContrast],
            ["Saturation", saturation, setSaturation],
            ["Brush size", size, setSize],
          ].map(([label, value, setter]) => (
            <div className="field" key={String(label)}>
              <label htmlFor={`adjust-${label}`}>
                {String(label)} · {Number(value)}
              </label>
              <input
                id={`adjust-${label}`}
                className="w-full accent-primary"
                type="range"
                min={label === "Brush size" ? 1 : 0}
                max={label === "Brush size" ? 30 : 200}
                value={Number(value)}
                onChange={(e) => {
                  if (typeof setter === "function") setter(Number(e.target.value));
                }}
              />
            </div>
          ))}
          <div className="engine-notice">
            AI layer decomposition, regional editing and upscaling await your engine. Annotations
            and color adjustments run locally.
          </div>
          <Button
            className="w-full"
            disabled={!asset}
            onClick={() => {
              ref.current?.toBlob((blob) => {
                if (!blob) {
                  toast.error("Could not export image.");
                  return;
                }
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = "studio-edited.png";
                a.click();
                URL.revokeObjectURL(url);
              });
            }}
          >
            <Download />
            Export edited image
          </Button>
        </section>
        <section className="preview-panel">
          <div className="preview-header">
            <span>Local image editor</span>
            <div className="flex items-center gap-2">
              <Button
                size="icon"
                variant="ghost"
                title="Zoom out"
                aria-label="Zoom out"
                onClick={() => setZoom(Math.max(25, zoom - 25))}
              >
                <ZoomOut />
              </Button>
              <span role="status" aria-live="polite" aria-label={`Zoom ${zoom}%`}>{zoom}%</span>
              <Button
                size="icon"
                variant="ghost"
                title="Zoom in"
                aria-label="Zoom in"
                onClick={() => setZoom(Math.min(200, zoom + 25))}
              >
                <ZoomIn />
              </Button>
            </div>
          </div>
          <div className={`preview-area editor-preview zoom-${zoom}`}>
            {asset ? (
              <canvas
                ref={ref}
                className={tool === "brush" ? "editor-canvas brush" : "editor-canvas"}
                role="img"
                aria-label="Editable image canvas. Use the brush tool with a pointer to annotate; color controls are keyboard accessible."
                onPointerDown={(e) => {
                  drawing.current = true;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  draw(e);
                }}
                onPointerMove={draw}
                onPointerUp={() => {
                  drawing.current = false;
                }}
              />
            ) : (
              <div className="preview-empty">
                <Image />
                <h3>Select an image to begin</h3>
                <p>Uploaded images are available in your Asset Library.</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
