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

/** Chiều cao tối thiểu cột ngày (khớp nhánh min của `calendarGridStyle`). */
export const CALENDAR_COLUMN_BODY_MIN_HEIGHT = `calc(${CALENDAR_HOUR_ROW_MIN_H} * ${getCalendarRowCount()})`

/** Cục overlay: % trên cột (Win không ổn với `calc(100% * phút / span)`). */
export function calendarBlockStyle(
  topPercent: number,
  heightPercent: number,
  leftPercent: number,
  widthPercent: number,
  laneGapPx = 2
): CSSProperties {
  return {
    top: `${topPercent}%`,
    height: `${heightPercent}%`,
    left: `calc(${leftPercent}% + ${laneGapPx / 2}px)`,
    width: `calc(${widthPercent}% - ${laneGapPx}px)`,
    minHeight: "2px",
  }
}
