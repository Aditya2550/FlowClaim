import { ExternalLink, FileText } from "lucide-react";
import Modal from "./Modal.jsx";
import { isPdfReceipt, resolveReceiptUrl } from "../../utils/receiptUrl.js";

export default function ReceiptPreviewModal({
  open,
  onClose,
  receiptUrl,
  title = "Receipt preview",
}) {
  const fullUrl = resolveReceiptUrl(receiptUrl);
  const isPdf = isPdfReceipt(fullUrl);

  return (
    <Modal open={open && Boolean(fullUrl)} onClose={onClose} title={title} size="lg">
      <div className="space-y-4">
        <div className="rounded-xl border border-surface-200 bg-surface-100 overflow-hidden flex items-center justify-center min-h-[300px] max-h-[65vh]">
          {isPdf ? (
            <iframe
              src={fullUrl}
              title={title}
              className="w-full h-[60vh] bg-white"
            />
          ) : (
            <img
              src={fullUrl}
              alt={title}
              className="max-w-full max-h-[65vh] object-contain"
            />
          )}
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <span className="inline-flex items-center gap-1.5 text-xs text-surface-500">
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            {isPdf ? "PDF receipt document" : "Image receipt"}
          </span>
          <a
            href={fullUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-700 hover:text-forest-900 transition-colors"
          >
            Open in new tab
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </Modal>
  );
}

