import ActivityKit
import AppIntents
import Foundation
import SwiftUI
import WidgetKit

// MARK: - Models

enum TimerState: String, Codable, Hashable {
  case active
  case paused
  case finished
}

struct LiveActivityAttributes: ActivityAttributes {
  public struct ContentState: Codable, Hashable {
    var startedAt: Date
    var pausedAt: Date?
    var tasks: [TaskInfo] = []
    var selectedTaskIndex: Int = 0
    var sessionDuration: Int = 25  // minutes

    // MARK: - Helpers
    var endAt: Date {
      startedAt.addingTimeInterval(Double(sessionDuration * 60))
    }

    func getElapsedTime(reference: Date = .now) -> TimeInterval {
      if let pausedAt { return max(0, pausedAt.timeIntervalSince(startedAt)) }
      return max(0, reference.timeIntervalSince(startedAt))
    }

    func progress(reference: Date = .now) -> Double {
      guard sessionDuration > 0 else { return 0 }
      let pct = getElapsedTime(reference: reference) / Double(sessionDuration * 60)
      return max(0, min(1, pct))
    }

    func isRunning() -> Bool { pausedAt == nil }
  }

  var activityName: String
  var tasks: [TaskInfo] = []
  var sessionDuration: Int = 25  // minutes
}

struct TaskInfo: Codable, Hashable {
  let id: String
  let title: String
  let duration: Int?
}

// MARK: - Color convenience

extension Color {
  init(hex: String) {
    let hex = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
    var int: UInt64 = 0
    Scanner(string: hex).scanHexInt64(&int)
    let (a, r, g, b): (UInt64, UInt64, UInt64, UInt64)
    switch hex.count {
    case 3:  // RGB (12‑bit)
      (a, r, g, b) = (255, (int >> 8) * 17, (int >> 4 & 0xF) * 17, (int & 0xF) * 17)
    case 6:  // RGB (24‑bit)
      (a, r, g, b) = (255, int >> 16, int >> 8 & 0xFF, int & 0xFF)
    case 8:  // ARGB (32‑bit)
      (a, r, g, b) = (int >> 24, int >> 16 & 0xFF, int >> 8 & 0xFF, int & 0xFF)
    default:
      (a, r, g, b) = (1, 1, 1, 0)
    }
    self.init(
      .sRGB, red: Double(r) / 255, green: Double(g) / 255, blue: Double(b) / 255,
      opacity: Double(a) / 255)
  }
}

// MARK: - Progress

/// Auto‑advancing while running, frozen when paused.
struct LiveActivityProgressView: View {
  let state: LiveActivityAttributes.ContentState

  var body: some View {
    if state.isRunning() {
      ProgressView(timerInterval: state.startedAt...state.endAt, countsDown: false)
        .progressViewStyle(.linear)
        .tint(Color(hex: "#20808D"))
    } else {
      ProgressView(value: state.progress(), total: 1)
        .progressViewStyle(.linear)
        .tint(Color(hex: "#20808D"))
    }
  }
}

// MARK: - Widget

struct LiveActivityWidget: Widget {
  var body: some WidgetConfiguration {
    ActivityConfiguration(for: LiveActivityAttributes.self) { context in
      LockScreenLiveActivityView(context: context)
        .activityBackgroundTint(.black)
        .activitySystemActionForegroundColor(Color(hex: "#007bff"))
    } dynamicIsland: { context in
      DynamicIsland {
        DynamicIslandExpandedRegion(.bottom) {
          dynamicIslandExpandedView(context: context)
        }
      } compactLeading: {
        Image(systemName: "list.bullet")
          .foregroundColor(Color(hex: "#20808D"))
      } compactTrailing: {
        TimerView(context: context)
      } minimal: {
        Image(systemName: "list.bullet")
          .foregroundColor(Color(hex: "#20808D"))
      }
    }
  }
}

// MARK: - Dynamic Island Views

/// Replicates the lock-screen's `ControlsAndTimerView` but with an added timer & progress bar.
/// The progress bar has start/end labels and the timer is shown under the controls.
private func dynamicIslandExpandedView(context: ActivityViewContext<LiveActivityAttributes>)
  -> some View
{
  VStack {
    HStack(alignment: .top) {
      TaskListView(context: context, maxTasks: 3)
        .frame(maxWidth: .infinity, alignment: .leading)
      ControlsAndTimerView(context: context, showTimer: true)
        .frame(maxWidth: .infinity, alignment: .trailing)
    }
    LiveActivityProgressView(state: context.state)
      .frame(height: 6)
      .padding(.top, 4)
  }
  .padding()
}

struct TimerView: View {
  let context: ActivityViewContext<LiveActivityAttributes>

  var body: some View {
    Text(
      timerInterval: context.state.startedAt...context.state.endAt,
      pauseTime: context.state.pausedAt
    )
    .monospacedDigit()
    .frame(width: 50)
    .font(.system(size: 14, weight: .medium))
  }
}

// MARK: - Reusable Sub‑views

/// Shows up to `maxTasks` and an "X more" hint.
struct TaskListView: View {
  let context: ActivityViewContext<LiveActivityAttributes>
  let maxTasks: Int

  var body: some View {
    VStack(alignment: .leading, spacing: 6) {
      Text(context.attributes.activityName)
        .foregroundColor(.white)
        .font(.system(size: 16, weight: .semibold))
        .lineLimit(1)

      let tasks = context.attributes.tasks
      ForEach(tasks.indices.prefix(maxTasks), id: \.self) { idx in
        let task = tasks[idx]
        HStack(spacing: 8) {
          Circle()
            .fill(idx == context.state.selectedTaskIndex ? Color.white : Color.gray)
            .frame(width: 6, height: 6)
          Text(task.title)
            .foregroundColor(.white)
            .font(.system(size: 14))
            .lineLimit(1)
            .truncationMode(.tail)
        }
      }

      // Hint for remaining tasks
      let remaining = tasks.count - maxTasks
      if remaining > 0 {
        Text("\(remaining) more upcoming")
          .foregroundColor(.gray)
          .font(.system(size: 12))
      }
    }
    .padding(.leading, 8)
  }
}

/// Play/Pause / Complete controls + timer + *new* wide progress bar with start/end labels.
/// Play/Pause controls, plus optional timer & progress (to avoid duplicates on Lock‑screen).
struct ControlsAndTimerView: View {
  let context: ActivityViewContext<LiveActivityAttributes>
  /// When `true`, show timer+bar under the button (used in Dynamic Island); when `false`, omit them.
  var showTimer: Bool = true

  private var startLabel: String { "0:00" }
  private var endLabel: String { "\(context.attributes.sessionDuration):00" }

  var body: some View {
    VStack(spacing: 8) {
      // --- Controls only ---
      if context.state.isRunning() {
        ControlButton(color: Color(hex: "#20808D"), systemName: "pause.fill", intent: PauseIntent())
      } else {
        HStack(spacing: 6) {
          ControlButton(
            color: Color(hex: "#4ADE80"), systemName: "checkmark", intent: CompleteIntent())
          ControlButton(
            color: Color(hex: "#20808D"), systemName: "play.fill", intent: ResumeIntent())
        }
      }

      Spacer(minLength: 12)

      // --- Timer & progress (optional) ---
      if showTimer {
        VStack(spacing: 4) {
          TimerView(context: context)
            .font(.system(size: 14, weight: .medium))
            .foregroundColor(.white)
        }
      }
    }
  }

  @ViewBuilder
  private func ControlButton<I: AppIntent>(color: Color, systemName: String, intent: I) -> some View
  {
    Button(intent: intent) {
      ZStack {
        Circle().fill(color).frame(width: 40, height: 40)
        Image(systemName: systemName)
          .font(.system(size: 16, weight: .bold))
          .foregroundColor(.white)
      }
    }
    .buttonStyle(.plain)
  }
}
// MARK: - Lock‑screen live activity (larger layout)

struct LockScreenLiveActivityView: View {
  let context: ActivityViewContext<LiveActivityAttributes>

  var body: some View {
    ZStack {
      Color.black.opacity(0.8)
        .clipShape(RoundedRectangle(cornerRadius: 16))

      VStack(spacing: 12) {
        HStack(alignment: .top) {
          // task list & button share top row
          TaskListView(context: context, maxTasks: 3)
          Spacer(minLength: 6)
          ControlsAndTimerView(context: context, showTimer: false)
        }

        Spacer(minLength: 5)

        HStack(alignment: .center, spacing: 6) {
          Spacer(minLength: 6)
          LiveActivityProgressView(state: context.state)
            .frame(height: 6)
        }
        .padding(.bottom, 12)
      }
      .padding(16)
    }
  }
}

// MARK: - Preview helpers & Notification names (unchanged)

extension LiveActivityAttributes {
  fileprivate static var preview: LiveActivityAttributes {
    .init(
      activityName: "2 tasks session",
      tasks: [
        TaskInfo(id: "1", title: "Review PR", duration: 25),
        TaskInfo(id: "2", title: "New 2", duration: 25),
        TaskInfo(id: "3", title: "Another task", duration: 25),
        TaskInfo(id: "4", title: "Fourth task", duration: 25),
      ], sessionDuration: 25)
  }
}

extension LiveActivityAttributes.ContentState {
  fileprivate static var sample: Self {
    .init(
      startedAt: Date().addingTimeInterval(-12), pausedAt: nil, tasks: [], selectedTaskIndex: 0,
      sessionDuration: 25)
  }
}

#Preview("Lock‑screen", as: .content, using: LiveActivityAttributes.preview) {
  LiveActivityWidget()
} contentStates: {
  LiveActivityAttributes.ContentState.sample
}

extension Notification.Name {
  static let pauseFromWidget = Notification.Name("pauseFromWidget")
  static let resumeFromWidget = Notification.Name("resumeFromWidget")
  static let completeFromWidget = Notification.Name("completeFromWidget")
}
