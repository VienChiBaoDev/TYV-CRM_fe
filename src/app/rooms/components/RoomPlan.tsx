import { useNow } from "@/app/dashboard/hooks/use-now"

import type { RoomBoardItem } from "../types/room"
import {
  buildOccupantTooltip,
  formatStayDuration,
  shortDoctorName,
  shortenPersonName,
  type PlanSlot,
} from "../utils/room-plan"

/** Kích thước bản vẽ (đơn vị SVG). Chiều cao giãn theo số chỗ. */
const WIDTH = 232
const MIN_HEIGHT = 150
const DOOR = { x: 98, width: 36 }
const STAY_BADGE_WIDTH = 36
const STAY_BADGE_HEIGHT = 12
const CHAIR_BOTTOM_SPACE = 82

/* Giường nằm ngang sát tường: cột trái gối bên trái, cột phải gối bên phải. */
const BED = {
  width: 72,
  height: 34,
  top: 14,
  rowPitch: 55,
  leftX: 10,
  rightX: 150,
}
/* Ghế: lưới 4 cột. */
const CHAIR = { radius: 12, top: 30, rowPitch: 54, columns: [34, 88, 142, 196] }
/* Bàn khám: ghế bệnh nhân xếp hàng trước bàn. */
const DESK_CHAIR = {
  radius: 13,
  top: 82,
  rowPitch: 54,
  spacing: 40,
  perRow: 4,
  centerX: 88,
}

function RoomShell({ height }: { height: number }) {
  const bottom = height - 3
  return (
    <>
      <rect
        x="3"
        y="3"
        width={WIDTH - 6}
        height={height - 6}
        rx="6"
        className="fill-stone-50 stroke-slate-400"
        strokeWidth="4"
      />
      {/* Cửa sổ ở tường trên. */}
      <rect
        x="81"
        y="1"
        width="70"
        height="5"
        rx="2"
        className="fill-sky-200"
      />
      {/* Cửa ra hành lang ở tường dưới, có đường mở cửa. */}
      <rect
        x={DOOR.x}
        y={bottom - 3}
        width={DOOR.width}
        height="6"
        className="fill-slate-100"
      />
      <line
        x1={DOOR.x}
        y1={bottom - 1}
        x2={DOOR.x}
        y2={bottom - 35}
        className="stroke-slate-400"
        strokeWidth="2"
      />
      <path
        d={`M${DOOR.x} ${bottom - 35} A34 34 0 0 1 ${DOOR.x + 34} ${bottom - 1}`}
        className="fill-none stroke-slate-300"
        strokeWidth="1"
        strokeDasharray="3 2"
      />
    </>
  )
}

function SlotNumber({
  cx,
  cy,
  slot,
}: {
  cx: number
  cy: number
  slot: PlanSlot
}) {
  return (
    <>
      <circle
        cx={cx}
        cy={cy}
        r="5.5"
        className={slot.occupant ? "fill-rose-600" : "fill-green-600"}
      />
      <text
        x={cx}
        y={cy + 2.5}
        textAnchor="middle"
        className="fill-white text-[7px] font-bold"
      >
        {slot.number}
      </text>
    </>
  )
}

/** Đồng hồ nằm trong nhãn để mỗi nhịp chỉ cập nhật thời gian của khách. */
export function StayTime({
  enteredAt,
  position,
}: {
  enteredAt: string
  position?: { x: number; y: number }
}) {
  const now = useNow(1000)
  const duration = formatStayDuration(enteredAt, now)
  if (!position) {
    return (
      <span className="inline-block shrink-0 rounded-full bg-rose-100 px-1.5 py-0.5 text-[11px] leading-none font-semibold whitespace-nowrap text-rose-950 tabular-nums">
        {duration}
      </span>
    )
  }

  return (
    <g transform={`translate(${position.x},${position.y})`}>
      <rect
        x={-STAY_BADGE_WIDTH / 2}
        y={-STAY_BADGE_HEIGHT / 2}
        width={STAY_BADGE_WIDTH}
        height={STAY_BADGE_HEIGHT}
        rx={STAY_BADGE_HEIGHT / 2}
        strokeWidth={0.65}
        className="fill-rose-100 stroke-rose-200"
      />
      <text
        textAnchor="middle"
        dominantBaseline="central"
        textLength={duration.length > 7 ? STAY_BADGE_WIDTH - 7 : undefined}
        lengthAdjust="spacingAndGlyphs"
        className="fill-rose-950 text-[8px] font-semibold tabular-nums"
      >
        {duration}
      </text>
    </g>
  )
}

/** Giường nhìn từ trên: khung, gối, chăn (có người) hoặc viền nét đứt (trống). */
function BedShape({
  slot,
  x,
  y,
  pillowLeft,
}: {
  slot: PlanSlot
  x: number
  y: number
  pillowLeft: boolean
}) {
  const busy = Boolean(slot.occupant)
  const pillowX = pillowLeft ? 3 : BED.width - 16
  const blanketX = pillowLeft ? 19 : 3
  const textX = blanketX + 25
  return (
    <g transform={`translate(${x},${y})`}>
      <title>{buildOccupantTooltip(slot)}</title>
      <rect
        width={BED.width}
        height={BED.height}
        rx="5"
        strokeWidth="1.5"
        strokeDasharray={busy ? undefined : "4 3"}
        className={
          busy ? "fill-white stroke-rose-400" : "fill-green-50 stroke-green-400"
        }
      />
      <rect
        x={pillowX}
        y="4"
        width="13"
        height="26"
        rx="3"
        className="fill-slate-100 stroke-slate-200"
      />
      <SlotNumber cx={pillowX + 6.5} cy={17} slot={slot} />
      {slot.occupant ? (
        <>
          <rect
            x={blanketX}
            y="3"
            width="50"
            height="28"
            rx="4"
            className="fill-rose-100"
          />
          <text
            x={textX}
            y="15"
            textAnchor="middle"
            className="fill-rose-900 text-[7.5px] font-bold"
          >
            {shortenPersonName(slot.occupant.patient.fullName)}
          </text>
          <text
            x={textX}
            y="25"
            textAnchor="middle"
            className="fill-rose-800 text-[6.5px]"
          >
            {shortDoctorName(slot.occupant.doctorName)}
          </text>
          <StayTime
            position={{ x: textX, y: BED.height + 9 }}
            enteredAt={slot.occupant.roomEnteredAt}
          />
        </>
      ) : (
        <text
          x={textX}
          y="20"
          textAnchor="middle"
          className="fill-green-600 text-[8.5px] font-semibold"
        >
          Trống
        </text>
      )}
    </g>
  )
}

/** Ghế tròn: có người thì tô hồng + chữ cái đầu; tên rút gọn bên dưới. */
function ChairShape({
  slot,
  cx,
  cy,
  radius,
  nameMaxLength,
}: {
  slot: PlanSlot
  cx: number
  cy: number
  radius: number
  nameMaxLength?: number
}) {
  const occupant = slot.occupant
  const initials = occupant
    ? occupant.patient.fullName
        .trim()
        .split(/\s+/)
        .slice(-2)
        .map((word) => word.charAt(0))
        .join("")
        .toUpperCase()
    : ""
  return (
    <g>
      <title>{buildOccupantTooltip(slot)}</title>
      <circle
        cx={cx}
        cy={cy}
        r={radius}
        strokeWidth="1.5"
        strokeDasharray={occupant ? undefined : "4 3"}
        className={
          occupant
            ? "fill-rose-100 stroke-rose-400"
            : "fill-green-50 stroke-green-400"
        }
      />
      <text
        x={cx}
        y={cy + 3}
        textAnchor="middle"
        className={
          occupant
            ? "fill-rose-900 text-[8px] font-bold"
            : "fill-green-600 text-[7px] font-semibold"
        }
      >
        {occupant ? initials : slot.number}
      </text>
      <text
        x={cx}
        y={cy + radius + 9}
        textAnchor="middle"
        className={
          occupant
            ? "fill-rose-900 text-[7px] font-semibold"
            : "fill-green-600 text-[7px]"
        }
      >
        {occupant
          ? shortenPersonName(occupant.patient.fullName, nameMaxLength)
          : "Trống"}
      </text>
      {occupant ? (
        <StayTime
          position={{ x: cx, y: cy + radius + 19 }}
          enteredAt={occupant.roomEnteredAt}
        />
      ) : null}
    </g>
  )
}

function BedLayout({ slots }: { slots: PlanSlot[] }) {
  return (
    <>
      {slots.map((slot, index) => {
        const left = index % 2 === 0
        const row = Math.floor(index / 2)
        const y = BED.top + row * BED.rowPitch
        return (
          <g key={slot.key}>
            {/* Tủ đầu giường giữa hai hàng, sát tường. */}
            {row > 0 ? (
              <rect
                x={left ? 10 : WIDTH - 22}
                y={y - 13}
                width="12"
                height="10"
                rx="2"
                className="fill-stone-200 stroke-stone-300"
              />
            ) : null}
            <BedShape
              slot={slot}
              x={left ? BED.leftX : BED.rightX}
              y={y}
              pillowLeft={left}
            />
          </g>
        )
      })}
    </>
  )
}

function ChairLayout({ slots }: { slots: PlanSlot[] }) {
  return (
    <>
      {slots.map((slot, index) => (
        <ChairShape
          key={slot.key}
          slot={slot}
          cx={CHAIR.columns[index % CHAIR.columns.length]}
          cy={
            CHAIR.top +
            Math.floor(index / CHAIR.columns.length) * CHAIR.rowPitch
          }
          radius={CHAIR.radius}
        />
      ))}
    </>
  )
}

function DeskLayout({ slots }: { slots: PlanSlot[] }) {
  return (
    <>
      <circle
        cx={DESK_CHAIR.centerX}
        cy="20"
        r="9"
        className="fill-slate-200 stroke-slate-300"
      />
      <text
        x={DESK_CHAIR.centerX}
        y="23"
        textAnchor="middle"
        className="fill-slate-600 text-[7px]"
      >
        BS
      </text>
      <rect
        x="40"
        y="32"
        width="96"
        height="26"
        rx="4"
        className="fill-stone-100 stroke-stone-300"
      />
      <text
        x={DESK_CHAIR.centerX}
        y="48"
        textAnchor="middle"
        className="fill-slate-400 text-[7px]"
      >
        bàn khám
      </text>
      {/* Giường khám sát tường phải (trang trí). */}
      <rect
        x="172"
        y="18"
        width="48"
        height="92"
        rx="6"
        className="fill-slate-50 stroke-slate-200"
      />
      <rect
        x="176"
        y="22"
        width="40"
        height="14"
        rx="3"
        className="fill-slate-100 stroke-slate-200"
      />
      <text
        x="196"
        y="76"
        textAnchor="middle"
        className="fill-slate-400 text-[7px]"
      >
        giường khám
      </text>
      {slots.map((slot, index) => {
        const row = Math.floor(index / DESK_CHAIR.perRow)
        const inRow = Math.min(
          slots.length - row * DESK_CHAIR.perRow,
          DESK_CHAIR.perRow
        )
        const col = index % DESK_CHAIR.perRow
        const cx =
          DESK_CHAIR.centerX + (col - (inRow - 1) / 2) * DESK_CHAIR.spacing
        return (
          <ChairShape
            key={slot.key}
            slot={slot}
            cx={cx}
            cy={DESK_CHAIR.top + row * DESK_CHAIR.rowPitch}
            radius={DESK_CHAIR.radius}
            nameMaxLength={10}
          />
        )
      })}
    </>
  )
}

/** Chiều cao bản vẽ: đủ chỗ cho mọi giường/ghế và khoảng mở cửa. */
function getPlanHeight(room: RoomBoardItem, count: number): number {
  const style = room.drawStyle
  if (style === "DESK") {
    const rows = Math.ceil(count / DESK_CHAIR.perRow)
    return Math.max(
      MIN_HEIGHT,
      DESK_CHAIR.top + (rows - 1) * DESK_CHAIR.rowPitch + CHAIR_BOTTOM_SPACE
    )
  }
  if (style === "CHAIR") {
    const rows = Math.ceil(count / CHAIR.columns.length)
    return Math.max(
      MIN_HEIGHT,
      CHAIR.top + (rows - 1) * CHAIR.rowPitch + CHAIR_BOTTOM_SPACE
    )
  }
  const rows = Math.ceil(count / 2)
  return Math.max(MIN_HEIGHT, BED.top + rows * BED.rowPitch + 40)
}

interface RoomPlanProps {
  room: RoomBoardItem
  slots: PlanSlot[]
}

/** Sơ đồ thu nhỏ của một phòng nhìn từ trên xuống; kiểu vẽ theo loại phòng. */
export function RoomPlan({ room, slots }: RoomPlanProps) {
  const height = getPlanHeight(room, slots.length)
  const style = room.drawStyle

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${height}`}
      className="block h-auto w-full"
      role="img"
      aria-label={`Sơ đồ ${room.name}`}
    >
      <RoomShell height={height} />
      {slots.length === 0 ? (
        <text
          x={WIDTH / 2}
          y={height / 2}
          textAnchor="middle"
          className="fill-slate-400 text-[10px]"
        >
          {room.roomType.hasBeds ? "Chưa có giường" : "Chưa có chỗ"}
        </text>
      ) : style === "DESK" ? (
        <DeskLayout slots={slots} />
      ) : style === "CHAIR" ? (
        <ChairLayout slots={slots} />
      ) : (
        <BedLayout slots={slots} />
      )}
    </svg>
  )
}
