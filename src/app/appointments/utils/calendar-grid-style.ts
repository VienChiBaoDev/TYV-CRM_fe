import type { CSSProperties } from "react"

import {
  CALENDAR_HEADER_ROW_H,
  CALENDAR_HOUR_ROW_MIN_H,
  CLINIC_VISIBLE_HOUR_COUNT,
  getCalendarRowCount,
} from "../constants/calendar"

/**
 * Chiều cao lưới = phần thân card (100%), không phải 100dvh.
 * 11 ô (07–18) vừa khung nhìn; 17 ô tới 24:00 cuộn xuống.
 * Sàn 3rem/ô: màn thấp cuộn sớm chứ không bẹp hàng.
 */
export function calendarGridStyle(
  columnCount: number,
  minColumnPx: number
): CSSProperties {
  const totalHours = getCalendarRowCount()
  const visibleHours = CLINIC_VISIBLE_HOUR_COUNT
  const header = CALENDAR_HEADER_ROW_H
  const hourMin = CALENDAR_HOUR_ROW_MIN_H

  return {
    gridTemplateColumns: `72px repeat(${columnCount}, minmax(${minColumnPx}px, 1fr))`,
    gridTemplateRows: `${header} minmax(0, 1fr)`,
    height: `max(calc(${header} + (100% - ${header}) * ${totalHours} / ${visibleHours}), calc(${header} + ${hourMin} * ${totalHours}))`,
  }
}

export function calendarBlockStyle(
  startMin: number,
  endMin: number,
  startHour: number,
  endHour: number,
  leftPercent: number,
  widthPercent: number,
  laneGapPx = 2
): CSSProperties {
  const gridStart = startHour * 60
  const spanMin = (endHour - startHour) * 60
  return {
    top: `calc(100% * ${startMin - gridStart} / ${spanMin})`,
    height: `calc(100% * ${endMin - startMin} / ${spanMin})`,
    left: `calc(${leftPercent}% + ${laneGapPx / 2}px)`,
    width: `calc(${widthPercent}% - ${laneGapPx}px)`,
  }
}
