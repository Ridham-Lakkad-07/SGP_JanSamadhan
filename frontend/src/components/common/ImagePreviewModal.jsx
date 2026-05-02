export function ImagePreviewModal({ imageUrl, altText, onClose }) {
  if (!imageUrl) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
      onClick={onClose}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
          onClose();
        }
      }}
    >
      <div className="relative max-h-[90vh] max-w-[90vw]" onClick={(event) => event.stopPropagation()}>
        <button
          type="button"
          onClick={onClose}
          className="absolute -right-2 -top-2 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 shadow"
        >
          Close
        </button>
        <img
          src={imageUrl}
          alt={altText || 'Complaint image preview'}
          className="max-h-[90vh] max-w-[90vw] rounded-lg border border-slate-200 object-contain"
        />
      </div>
    </div>
  );
}
