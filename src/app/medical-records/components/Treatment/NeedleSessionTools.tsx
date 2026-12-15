import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { Check, Minus, Pause, Play, Plus, RotateCcw } from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"

// Chỉ là công cụ trên màn hình cho bác sĩ, không lưu: đóng form là mất số liệu
const CHECK_INTERVAL_MS = 10 * 60_000
const NEAR_END_MS = 60_000

// Dùng chung 1 AudioContext, mở khoá lúc bấm "Bắt đầu" để Safari không chặn bíp về sau
let audioCtx: AudioContext | null = null

function unlockAudio() {
  try {
    audioCtx ??= new AudioContext()
    void audioCtx.resume()
  } catch {
    // trình duyệt không hỗ trợ âm thanh thì thôi, vẫn còn nháy đỏ + toast
  }
}

/** Phát `count` tiếng bíp ngắn liên tiếp */
function beep(count: number) {
  try {
    audioCtx ??= new AudioContext()
    const ctx = audioCtx
    void ctx.resume()
    for (let i = 0; i < count; i++) {
      const at = ctx.currentTime + i * 0.3
      const osc = ctx.createOscillator()
      osc.frequency.value = 880
      osc.connect(ctx.destination)
      osc.start(at)
      osc.stop(at + 0.18)
    }
  } catch {
    // trình duyệt chặn âm thanh thì thôi, vẫn còn nháy đỏ + toast
  }
}

function formatClock(ms: number) {
  const totalSec = Math.ceil(ms / 1000)
  const mm = String(Math.floor(totalSec / 60)).padStart(2, "0")
  const ss = String(totalSec % 60).padStart(2, "0")
  return `${mm}:${ss}`
}

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  })
}

function Counter({
  label,
  value,
  canDecrease,
  canIncrease = true,
  onChange,
}: {
  label: string
  value: number
  canDecrease: boolean
  canIncrease?: boolean
  onChange: (next: number) => void
}) {
  return (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <div className="mt-1 flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-8"
          disabled={!canDecrease}
          onClick={() => onChange(value - 1)}
          aria-label={`Giảm ${label.toLowerCase()}`}
        >
          <Minus className="size-4" />
        </Button>
        <span className="w-10 text-center text-2xl font-bold text-emerald-900 tabular-nums">
          {value}
        </span>
        <Button
          type="button"
          size="icon"
          className="size-8 bg-emerald-800 text-white hover:bg-emerald-900"
          disabled={!canIncrease}
          onClick={() => onChange(value + 1)}
          aria-label={`Tăng ${label.toLowerCase()}`}
        >
          <Plus className="size-4" />
        </Button>
      </div>
    </div>
  )
}

export function NeedleSessionTools({
  defaultMinutes,
}: {
  defaultMinutes: number
}) {
  const [inserted, setInserted] = useState(0)
  const [removed, setRemoved] = useState(0)
  const remainingNeedles = inserted - removed

  const [minutes, setMinutes] = useState(defaultMinutes)
  const [endAt, setEndAt] = useState<number | null>(null)
  const [pausedLeftMs, setPausedLeftMs] = useState<number | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [lastCheckAt, setLastCheckAt] = useState<number | null>(null)
  const [checkCount, setCheckCount] = useState(0)

  const running = endAt !== null
  const leftMs = running
    ? Math.max(0, endAt - now)
    : (pausedLeftMs ?? minutes * 60_000)
  const checkDue =
    running && now - (lastCheckAt ?? startedAt ?? now) >= CHECK_INTERVAL_MS
  const nearEnd = running && leftMs <= NEAR_END_MS
  const alerting = checkDue || nearEnd

  useEffect(() => {
    if (endAt === null) return
    const id = window.setInterval(() => {
      const t = Date.now()
      setNow(t)
      if (t >= endAt) {
        setEndAt(null)
        setPausedLeftMs(0)
        beep(5)
        toast.warning("Hết giờ lưu kim, rút kim cho người bệnh.")
      }
    }, 1000)
    return () => window.clearInterval(id)
  }, [endAt])

  // Bíp đúng lúc vừa chuyển sang trạng thái cảnh báo, không bíp lặp mỗi giây
  useEffect(() => {
    if (checkDue) beep(2)
  }, [checkDue])

  useEffect(() => {
    if (nearEnd) beep(3)
  }, [nearEnd])

  const start = () => {
    unlockAudio()
    const t = Date.now()
    const ms = pausedLeftMs || minutes * 60_000
    setNow(t)
    setEndAt(t + ms)
    setPausedLeftMs(null)
    setStartedAt((prev) => prev ?? t)
  }

  const pause = () => {
    setPausedLeftMs(leftMs)
    setEndAt(null)
  }

  const reset = () => {
    setEndAt(null)
    setPausedLeftMs(null)
    setStartedAt(null)
    setLastCheckAt(null)
    setCheckCount(0)
  }

  const markChecked = () => {
    const t = Date.now()
    setNow(t)
    setLastCheckAt(t)
    setCheckCount((count) => count + 1)
  }

  return (
    <div className="grid gap-3 md:grid-cols-2">
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
        <h3 className="text-sm font-bold text-emerald-900">Đếm kim</h3>
        <Counter
          label="Số kim đã châm"
          value={inserted}
          canDecrease={inserted > removed}
          onChange={setInserted}
        />
        <Counter
          label="Số kim đã rút"
          value={removed}
          canDecrease={removed > 0}
          canIncrease={removed < inserted}
          onChange={setRemoved}
        />
        {inserted > 0 ? (
          <p
            role="status"
            className={cn(
              "rounded-md px-3 py-2 text-xs font-bold",
              remainingNeedles > 0
                ? "bg-red-50 text-red-700"
                : "bg-emerald-50 text-emerald-700"
            )}
          >
            {remainingNeedles > 0
              ? `Còn ${remainingNeedles} kim trên người bệnh`
              : "Đã rút hết kim"}
          </p>
        ) : null}
      </section>

      <section
        className={cn(
          "relative space-y-3 rounded-xl border bg-white p-4",
          alerting ? "border-red-400" : "border-slate-200"
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-emerald-900">
            Đồng hồ lưu kim
          </h3>
          {alerting ? (
            <span role="alert" className="text-xs font-bold text-red-600">
              {nearEnd ? "Sắp hết giờ lưu kim" : "Đến giờ kiểm tra người bệnh"}
            </span>
          ) : null}
        </div>
        <p
          className={cn(
            "text-4xl font-bold tabular-nums",
            leftMs === 0 || nearEnd ? "text-red-600" : "text-emerald-900"
          )}
          aria-live="polite"
        >
          {formatClock(leftMs)}
        </p>
        <div className="flex flex-wrap items-end gap-2">
          <label className="text-xs text-slate-500">
            Thời gian (phút)
            <Input
              type="number"
              min={1}
              max={180}
              value={minutes}
              disabled={running || pausedLeftMs !== null}
              onChange={(event) =>
                setMinutes(Math.max(1, Number(event.target.value) || 1))
              }
              className="mt-1 h-9 w-24 bg-white"
            />
          </label>
          {running ? (
            <Button type="button" variant="outline" onClick={pause}>
              <Pause className="size-4" /> Tạm dừng
            </Button>
          ) : (
            <Button
              type="button"
              className="bg-emerald-800 text-white hover:bg-emerald-900"
              disabled={pausedLeftMs === 0}
              onClick={start}
            >
              <Play className="size-4" />
              {pausedLeftMs ? "Tiếp tục" : "Bắt đầu"}
            </Button>
          )}
          <Button type="button" variant="outline" onClick={reset}>
            <RotateCcw className="size-4" /> Đặt lại
          </Button>
        </div>

        <div className="border-t border-slate-100 pt-3">
          <p className="mb-2 text-xs font-bold text-slate-700">
            Kiểm tra người bệnh (nhắc mỗi 10 phút)
          </p>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <Button
              type="button"
              size="sm"
              onClick={markChecked}
              className={cn(
                "text-white",
                checkDue
                  ? "animate-pulse bg-red-600 hover:bg-red-700"
                  : "bg-emerald-800 hover:bg-emerald-900"
              )}
            >
              <Check className="size-4" />
              {checkDue ? "Đến giờ kiểm tra BN" : "Đã kiểm tra BN"}
            </Button>
            {lastCheckAt ? (
              <span>
                Lần gần nhất {formatTime(lastCheckAt)} · {checkCount} lần
              </span>
            ) : (
              <span>Chưa kiểm tra lần nào</span>
            )}
          </div>
        </div>
        {/* để cuối để không ăn space-y; lớp nháy đỏ riêng để chữ và nút không nhấp nháy theo */}
        {alerting ? (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 animate-pulse rounded-xl bg-red-500/15"
          />
        ) : null}
      </section>
    </div>
  )
}
