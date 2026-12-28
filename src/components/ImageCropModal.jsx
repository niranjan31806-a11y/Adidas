import { useEffect, useRef, useState } from 'react';
import { X, RotateCw, ZoomIn, ZoomOut, Check, RefreshCw } from 'lucide-react';

const ASPECT_PRESETS = [
  { id: '1:1', label: '1:1 Square', ratio: 1, outW: 1000, outH: 1000 },
  { id: '4:5', label: '4:5 Portrait', ratio: 4 / 5, outW: 960, outH: 1200 },
  { id: '16:9', label: '16:9 Wide', ratio: 16 / 9, outW: 1280, outH: 720 },
];

export default function ImageCropModal({ file, onCancel, onConfirm }) {
  const [imgSrc, setImgSrc] = useState('');
  const [naturalSize, setNaturalSize] = useState({ w: 0, h: 0 });
  const [preset, setPreset] = useState(ASPECT_PRESETS[0]);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0); // degrees: 0, 90, 180, 270
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [exporting, setExporting] = useState(false);

  const dragStartRef = useRef({ x: 0, y: 0, ox: 0, oy: 0 });
  const imgRef = useRef(null);
  const frameRef = useRef(null);

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setImgSrc(url);
    setZoom(1);
    setRotation(0);
    setOffset({ x: 0, y: 0 });
    return () => URL.revokeObjectURL(url);
  }, [file]);

  if (!file) return null;

  const handleImageLoad = (e) => {
    setNaturalSize({
      w: e.currentTarget.naturalWidth,
      h: e.currentTarget.naturalHeight,
    });
  };

  const resetTransform = () => {
    setZoom(1);
    setRotation(0);
    setOffset({ x: 0, y: 0 });
  };

  const handlePointerDown = (e) => {
    e.preventDefault();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    setDragging(true);
    dragStartRef.current = {
      x: clientX,
      y: clientY,
      ox: offset.x,
      oy: offset.y,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragging) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    setOffset({
      x: dragStartRef.current.ox + (clientX - dragStartRef.current.x),
      y: dragStartRef.current.oy + (clientY - dragStartRef.current.y),
    });
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const handleConfirmCrop = async () => {
    if (!imgRef.current || !frameRef.current || !naturalSize.w) return;
    setExporting(true);
    try {
      const frameRect = frameRef.current.getBoundingClientRect();
      const canvas = document.createElement('canvas');
      canvas.width = preset.outW;
      canvas.height = preset.outH;
      const ctx = canvas.getContext('2d');

      // Solid light neutral studio background (#F2F2F2) — zero gradients
      ctx.fillStyle = '#F2F2F2';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const scaleX = canvas.width / frameRect.width;
      const scaleY = canvas.height / frameRect.height;

      // Match cover fit inside preview frame
      const isSwapped = rotation % 180 !== 0;
      const effW = isSwapped ? naturalSize.h : naturalSize.w;
      const effH = isSwapped ? naturalSize.w : naturalSize.h;
      const baseScale = Math.max(frameRect.width / effW, frameRect.height / effH);

      ctx.save();
      ctx.translate(canvas.width / 2 + offset.x * scaleX, canvas.height / 2 + offset.y * scaleY);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(baseScale * zoom * scaleX, baseScale * zoom * scaleY);
      ctx.drawImage(imgRef.current, -naturalSize.w / 2, -naturalSize.h / 2);
      ctx.restore();

      const blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, 'image/jpeg', 0.92)
      );

      if (!blob) {
        setExporting(false);
        return;
      }

      const baseName = (file.name || 'product').replace(/\.[^/.]+$/, '');
      const croppedFile = new File([blob], `${baseName}-cropped.jpg`, {
        type: 'image/jpeg',
      });
      onConfirm(croppedFile);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Crop product image"
    >
      <div className="w-full max-w-xl border border-black bg-white">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5E5E5] px-5 py-3.5">
          <div>
            <p className="label-micro">Image Editor</p>
            <h3 className="text-sm font-extrabold uppercase tracking-[0.1em] text-black">
              Crop Product Image
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel crop"
            className="flex h-8 w-8 items-center justify-center hover:bg-[#F5F5F5]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Aspect Ratio Presets */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E5] bg-[#F5F5F5] px-5 py-3">
          <div className="flex flex-wrap gap-1.5">
            {ASPECT_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPreset(p);
                  setOffset({ x: 0, y: 0 });
                }}
                className={`border px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.08em] transition-colors ${
                  preset.id === p.id
                    ? 'border-black bg-black text-white'
                    : 'border-[#D4D4D4] bg-white text-black hover:border-black'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setRotation((r) => (r + 90) % 360)}
              className="inline-flex items-center gap-1 border border-[#D4D4D4] bg-white px-2.5 py-1.5 text-[10px] font-bold uppercase text-black hover:border-black"
              title="Rotate 90°"
            >
              <RotateCw className="h-3.5 w-3.5" /> Rotate
            </button>
            <button
              type="button"
              onClick={resetTransform}
              className="inline-flex items-center gap-1 border border-[#D4D4D4] bg-white px-2.5 py-1.5 text-[10px] font-bold uppercase text-black hover:border-black"
              title="Reset crop"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>
        </div>

        {/* Crop Viewport */}
        <div className="flex items-center justify-center bg-[#1A1A1A] p-6">
          <div
            ref={frameRef}
            onMouseDown={handlePointerDown}
            onMouseMove={handlePointerMove}
            onMouseUp={handlePointerUp}
            onMouseLeave={handlePointerUp}
            onTouchStart={handlePointerDown}
            onTouchMove={handlePointerMove}
            onTouchEnd={handlePointerUp}
            style={{
              aspectRatio: String(preset.ratio),
              maxHeight: '340px',
              width: preset.ratio >= 1 ? '100%' : 'auto',
              maxWidth: '100%',
            }}
            className={`relative overflow-hidden border-2 border-white bg-[#F2F2F2] select-none ${
              dragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            {imgSrc && (
              <img
                ref={imgRef}
                src={imgSrc}
                alt="Crop preview"
                draggable={false}
                onLoad={handleImageLoad}
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  maxWidth: 'none',
                  maxHeight: 'none',
                  width:
                    naturalSize.w && naturalSize.h
                      ? preset.ratio >= naturalSize.w / naturalSize.h
                        ? '100%'
                        : 'auto'
                      : '100%',
                  height:
                    naturalSize.w && naturalSize.h
                      ? preset.ratio < naturalSize.w / naturalSize.h
                        ? '100%'
                        : 'auto'
                      : 'auto',
                  transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px)) rotate(${rotation}deg) scale(${zoom})`,
                }}
              />
            )}

            {/* Rule-of-thirds flat grid overlay */}
            <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
              {Array.from({ length: 9 }).map((_, idx) => (
                <div key={idx} className="border border-white/35" />
              ))}
            </div>
          </div>
        </div>

        {/* Zoom Slider */}
        <div className="flex items-center gap-3 border-t border-[#E5E5E5] bg-white px-5 py-3.5">
          <ZoomOut className="h-4 w-4 shrink-0 text-[#525252]" />
          <input
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            aria-label="Zoom image"
            className="w-full cursor-pointer accent-black"
          />
          <ZoomIn className="h-4 w-4 shrink-0 text-[#525252]" />
          <span className="w-11 shrink-0 text-right font-mono text-xs font-bold text-black">
            {zoom.toFixed(1)}×
          </span>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-3 border-t border-[#E5E5E5] bg-[#F5F5F5] px-5 py-3.5">
          <p className="text-[11px] text-[#525252]">
            Drag image to reposition &middot; Output {preset.outW}×{preset.outH}px
          </p>
          <div className="flex gap-2">
            <button type="button" onClick={onCancel} className="btn-secondary py-2 px-4 text-[10px]">
              Cancel
            </button>
            <button
              type="button"
              disabled={exporting}
              onClick={handleConfirmCrop}
              className="btn-primary py-2 px-4 text-[10px]"
            >
              <Check className="h-3.5 w-3.5" />
              <span>{exporting ? 'Cropping...' : 'Crop & Upload'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
