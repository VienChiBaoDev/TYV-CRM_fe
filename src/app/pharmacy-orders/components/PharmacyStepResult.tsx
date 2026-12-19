import { useState } from "react"
import Lightbox from "yet-another-react-lightbox"
import Zoom from "yet-another-react-lightbox/plugins/zoom"
import "yet-another-react-lightbox/styles.css"

import { formatDatetimeVi } from "@/lib/date-vi"
import type { PharmacyStepResult as PharmacyStepResultData } from "../services/pharmacy-order-api"

function ImageGrid({ urls, alt }: { urls: string[]; alt: string }) {
  const [index, setIndex] = useState<number | null>(null)
  return (
    <>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
        {urls.map((url, i) => (
          <button
            key={url}
            type="button"
            onClick={() => setIndex(i)}
            className="aspect-square overflow-hidden rounded-md border border-slate-200"
            aria-label={`Xem ảnh ${i + 1}`}
          >
            <img
              src={url}
              alt={alt}
              className="h-full w-full object-cover"
              referrerPolicy="no-referrer"
            />
          </button>
        ))}
      </div>
      <Lightbox
        open={index !== null}
        close={() => setIndex(null)}
        index={index ?? 0}
        slides={urls.map((src) => ({ src }))}
        plugins={[Zoom]}
      />
    </>
  )
}

interface PharmacyStepResultProps {
  result: PharmacyStepResultData
}

export function PharmacyStepResult({ result }: PharmacyStepResultProps) {
  return (
    <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-semibold text-slate-700">
          {result.performers.map((p) => p.fullName).join(", ")}
        </span>
        <span className="text-slate-500">
          Hoàn thành {formatDatetimeVi(result.submittedAt)}
        </span>
      </div>
      {result.note ? (
        <p className="text-slate-600">Ghi chú: {result.note}</p>
      ) : null}
      <ImageGrid
        urls={result.images.map((img) => img.imageUrl)}
        alt="Ảnh minh chứng bước"
      />
    </div>
  )
}
