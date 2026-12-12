import { Component, type ErrorInfo, type ReactNode } from "react"

interface Props {
  children: ReactNode
  /** Đổi giá trị này (ví dụ khi dữ liệu dashboard mới về) thì thử vẽ lại ô đã lỗi. */
  resetKey?: unknown
}

interface State {
  failed: boolean
}

/**
 * Bọc thân của từng ô: một ô vẽ lỗi chỉ thay bằng thẻ báo lỗi, không làm vỡ cả dashboard.
 * Phải là class vì React chỉ bắt lỗi khi vẽ qua `getDerivedStateFromError`.
 */
export class WidgetErrorBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Dashboard widget render failed", error, info.componentStack)
  }

  componentDidUpdate(prev: Props) {
    if (this.state.failed && prev.resetKey !== this.props.resetKey) {
      this.setState({ failed: false })
    }
  }

  render() {
    if (this.state.failed) {
      return (
        <div
          role="alert"
          className="h-full rounded-[14px] border bg-card p-5 text-sm text-muted-foreground"
        >
          Không hiển thị được ô này.
        </div>
      )
    }
    return this.props.children
  }
}
