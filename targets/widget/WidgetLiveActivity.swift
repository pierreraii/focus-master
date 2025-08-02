import ActivityKit
import Foundation
import SwiftUI
import WidgetKit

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
    var sessionDuration: Int = 25  // Session duration in minutes

    // MARK: - Time helpers

    /// When the session would end if it runs without pause.
    var endAt: Date {
      startedAt.addingTimeInterval(Double(sessionDuration * 60))
    }

    func getElapsedTimeInSeconds(reference: Date = .now) -> TimeInterval {
      if let pausedAt = pausedAt {
        return max(0, pausedAt.timeIntervalSince(startedAt))
      } else {
        return max(0, reference.timeIntervalSince(startedAt))
      }
    }

    func isRunning() -> Bool {
      return pausedAt == nil
    }

    func getFormattedElapsedTime() -> String {
      let elapsed = getElapsedTimeInSeconds()
      let totalSeconds = Int(elapsed)
      let hours = totalSeconds / 3600
      let minutes = (totalSeconds % 3600) / 60
      let seconds = totalSeconds % 60

      if hours > 0 {
        return String(format: "%d:%02d:%02d", hours, minutes, seconds)
      } else {
        return String(format: "%d:%02d", minutes, seconds)
      }
    }

    /// Clamped progress in [0, 1], using .now unless paused (then frozen at pause time).
    func progress(reference: Date = .now) -> Double {
      let elapsedSeconds = getElapsedTimeInSeconds(reference: reference)
      let totalSeconds = Double(sessionDuration * 60)
      guard totalSeconds > 0 else { return 0 }
      return min(1.0, max(0.0, elapsedSeconds / totalSeconds))
    }
  }

  var activityName: String
  var tasks: [TaskInfo] = []
  var sessionDuration: Int = 25  // Session duration in minutes
}

struct TaskInfo: Codable, Hashable {
  let id: String
  let title: String
  let duration: Int?  // Duration in minutes
}

// Helper to create color from hex
extension Color {
  init(hex: String) {
    let hex = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
    var int: UInt64 = 0
    Scanner(string: hex).scanHexInt64(&int)
    let a: UInt64
    let r: UInt64
    let g: UInt64
    let b: UInt64
    switch hex.count {
    case 3:  // RGB (12-bit)
      (a, r, g, b) = (255, (int >> 8) * 17, (int >> 4 & 0xF) * 17, (int & 0xF) * 17)
    case 6:  // RGB (24-bit)
      (a, r, g, b) = (255, int >> 16, int >> 8 & 0xFF, int & 0xFF)
    case 8:  // ARGB (32-bit)
      (a, r, g, b) = (int >> 24, int >> 16 & 0xFF, int >> 8 & 0xFF, int & 0xFF)
    default:
      (a, r, g, b) = (1, 1, 1, 0)
    }

    self.init(
      .sRGB,
      red: Double(r) / 255,
      green: Double(g) / 255,
      blue: Double(b) / 255,
      opacity: Double(a) / 255
    )
  }
}

// A progress view that auto-advances while running, and freezes when paused.
struct LiveActivityProgressView: View {
  let state: LiveActivityAttributes.ContentState

  var body: some View {
    if state.isRunning() {
      // Auto-updating progress without needing activity.update()
      ProgressView(timerInterval: state.startedAt...state.endAt, countsDown: false)
        .progressViewStyle(.linear)
    } else {
      // Frozen progress while paused
      ProgressView(value: state.progress(), total: 1.0)
        .progressViewStyle(.linear)
    }
  }
}

struct LiveActivityWidget: Widget {
  var body: some WidgetConfiguration {
    ActivityConfiguration(for: LiveActivityAttributes.self) { context in
      LockScreenLiveActivityView(context: context)
        .activityBackgroundTint(Color.black)
        .activitySystemActionForegroundColor(Color(hex: "#007bff"))  // Use theme color for system actions

    } dynamicIsland: { context in
      DynamicIsland {
        DynamicIslandExpandedRegion(.leading) {
          VStack(alignment: .leading, spacing: 6) {
            Text(context.attributes.activityName)
              .foregroundColor(.white)
              .font(.system(size: 16, weight: .semibold))
              .lineLimit(1)

            // Show limited tasks with radio buttons (max 3 to avoid overflow)
            ForEach(context.attributes.tasks.indices.prefix(3), id: \.self) { index in
              let task = context.attributes.tasks[index]
              HStack(spacing: 8) {
                Circle()
                  .fill(index == context.state.selectedTaskIndex ? Color.white : Color.gray)
                  .frame(width: 6, height: 6)

                Text(task.title)
                  .foregroundColor(.white)
                  .font(.system(size: 14))
                  .lineLimit(1)
                  .truncationMode(.tail)
              }
            }
          }
          .padding(.leading, 8)
        }

        DynamicIslandExpandedRegion(.trailing) {
          VStack(spacing: 8) {
            // Controls at the top
            if context.state.isRunning() {
              Button(intent: PauseIntent()) {
                ZStack {
                  Circle()
                    .fill(Color(hex: "#007bff"))
                    .frame(width: 40, height: 40)
                  Image(systemName: "pause.fill")
                    .font(.system(size: 16, weight: .bold))
                    .foregroundColor(.white)
                }
              }
              .buttonStyle(PlainButtonStyle())
            } else {
              HStack(spacing: 6) {
                Button(intent: CompleteIntent()) {
                  ZStack {
                    Circle()
                      .fill(Color(hex: "#28a745"))
                      .frame(width: 40, height: 40)
                    Image(systemName: "checkmark")
                      .font(.system(size: 14, weight: .bold))
                      .foregroundColor(.white)
                  }
                }
                .buttonStyle(PlainButtonStyle())

                Button(intent: ResumeIntent()) {
                  ZStack {
                    Circle()
                      .fill(Color(hex: "#007bff"))
                      .frame(width: 40, height: 40)
                    Image(systemName: "play.fill")
                      .font(.system(size: 16, weight: .bold))
                      .foregroundColor(.white)
                  }
                }
                .buttonStyle(PlainButtonStyle())
              }
            }

            // Timer and progress
            VStack(spacing: 4) {
              HStack {
                Text("Time")
                  .font(.system(size: 10))
                  .foregroundColor(.gray)

                Spacer()

                HStack(spacing: 0) {
                  Text(
                    timerInterval: context.state.startedAt...Date.distantFuture,
                    pauseTime: context.state.pausedAt,
                    countsDown: false,
                    showsHours: context.state.getElapsedTimeInSeconds() >= 3600
                  )
                  .font(.system(size: 10, weight: .medium))
                  .foregroundColor(.white)
                  .monospacedDigit()

                  Text(" / \(context.attributes.sessionDuration):00")
                    .font(.system(size: 10, weight: .medium))
                    .foregroundColor(.white)
                    .monospacedDigit()
                }
              }

              LiveActivityProgressView(state: context.state)
            }
            .padding(.horizontal, 4)
          }
          .frame(maxHeight: .infinity, alignment: .center)
          .padding(.trailing, 8)
        }
      } compactLeading: {
        HStack(spacing: 4) {
          Text(context.attributes.activityName)
            .foregroundColor(.white)
            .font(.system(size: 12))
            .lineLimit(1)
            .truncationMode(.tail)
        }
      } compactTrailing: {
        Text(
          timerInterval: context.state.startedAt...Date.distantFuture,
          pauseTime: context.state.pausedAt,
          countsDown: false,
          showsHours: false
        )
        .foregroundColor(.white)
        .monospacedDigit()
        .font(.system(size: 12, weight: .medium))
      } minimal: {
        Text(context.attributes.activityName)
          .foregroundColor(.white)
          .font(.system(size: 12))
          .lineLimit(1)
      }
    }
  }
}

// MARK: - Lock Screen View
struct LockScreenLiveActivityView: View {
  let context: ActivityViewContext<LiveActivityAttributes>

  var body: some View {
    ZStack {
      Color.black.opacity(0.8)
        .clipShape(RoundedRectangle(cornerRadius: 16))

      HStack(spacing: 12) {
        // Left side - task list
        VStack(alignment: .leading, spacing: 10) {
          Text(context.attributes.activityName)
            .font(.headline)
            .foregroundColor(.white)
            .lineLimit(1)

          // Show limited tasks with radio buttons (max 4 to avoid overflow)
          VStack(alignment: .leading, spacing: 6) {
            ForEach(context.attributes.tasks.indices.prefix(4), id: \.self) { index in
              let task = context.attributes.tasks[index]
              HStack(spacing: 8) {
                Circle()
                  .fill(index == context.state.selectedTaskIndex ? Color.white : Color.gray)
                  .frame(width: 8, height: 8)

                Text(task.title)
                  .foregroundColor(.white)
                  .font(.system(size: 16))
                  .lineLimit(1)
                  .truncationMode(.tail)
              }
            }
          }

          Spacer()
        }
        .frame(maxWidth: .infinity, alignment: .leading)

        // Right side - Controls and timer
        VStack(spacing: 16) {
          // Controls at the top
          VStack(spacing: 12) {
            if context.state.isRunning() {
              Button(intent: PauseIntent()) {
                ZStack {
                  Circle()
                    .fill(Color(hex: "#007bff"))
                    .frame(width: 44, height: 44)
                  Image(systemName: "pause.fill")
                    .font(.system(size: 18, weight: .bold))
                    .foregroundColor(.white)
                }
              }
              .buttonStyle(PlainButtonStyle())
            } else {
              HStack(spacing: 8) {
                Button(intent: CompleteIntent()) {
                  ZStack {
                    Circle()
                      .fill(Color(hex: "#28a745"))
                      .frame(width: 44, height: 44)
                    Image(systemName: "checkmark")
                      .font(.system(size: 16, weight: .bold))
                      .foregroundColor(.white)
                  }
                }
                .buttonStyle(PlainButtonStyle())

                Button(intent: ResumeIntent()) {
                  ZStack {
                    Circle()
                      .fill(Color(hex: "#007bff"))
                      .frame(width: 44, height: 44)
                    Image(systemName: "play.fill")
                      .font(.system(size: 18, weight: .bold))
                      .foregroundColor(.white)
                  }
                }
                .buttonStyle(PlainButtonStyle())
              }
            }
          }
          .frame(maxWidth: .infinity, alignment: .center)

          // Timer and progress
          VStack(spacing: 6) {
            HStack {
              Text("Session Time")
                .font(.system(size: 12))
                .foregroundColor(.gray)

              Spacer()

              HStack(spacing: 0) {
                Text(
                  timerInterval: context.state.startedAt...Date.distantFuture,
                  pauseTime: context.state.pausedAt,
                  countsDown: false,
                  showsHours: context.state.getElapsedTimeInSeconds() >= 3600
                )
                .font(.system(size: 12, weight: .medium))
                .foregroundColor(.white)
                .monospacedDigit()

                Text(" / \(context.attributes.sessionDuration):00")
                  .font(.system(size: 12, weight: .medium))
                  .foregroundColor(.white)
                  .monospacedDigit()
              }
            }

            LiveActivityProgressView(state: context.state)
          }
          .padding(.horizontal, 4)

          Spacer()
        }
        .frame(width: 120)  // Fixed width for the right column
      }
      .padding(12)
    }
  }
}

extension LiveActivityAttributes {
  fileprivate static var preview: LiveActivityAttributes {
    LiveActivityAttributes(
      activityName: "Work Session",
      tasks: [],
      sessionDuration: 25
    )
  }

  fileprivate static var workoutPreview: LiveActivityAttributes {
    LiveActivityAttributes(
      activityName: "Workout Session",
      tasks: [
        TaskInfo(id: "1", title: "30 min cardio", duration: 30),
        TaskInfo(id: "2", title: "Strength training", duration: 20),
      ],
      sessionDuration: 30
    )
  }

  fileprivate static var meditationPreview: LiveActivityAttributes {
    LiveActivityAttributes(
      activityName: "Meditation Session",
      tasks: [
        TaskInfo(id: "1", title: "20 min mindfulness meditation", duration: 20)
      ],
      sessionDuration: 20
    )
  }
}

extension LiveActivityAttributes.ContentState {
  fileprivate static var runningState: LiveActivityAttributes.ContentState {
    LiveActivityAttributes.ContentState(
      startedAt: Date().addingTimeInterval(-300),  // 5 minutes ago
      pausedAt: nil,
      tasks: [],
      selectedTaskIndex: 0,
      sessionDuration: 25
    )
  }

  fileprivate static var pausedState: LiveActivityAttributes.ContentState {
    LiveActivityAttributes.ContentState(
      startedAt: Date().addingTimeInterval(-600),  // 10 minutes ago
      pausedAt: Date().addingTimeInterval(-120),  // Paused 2 minutes ago
      tasks: [],
      selectedTaskIndex: 1,
      sessionDuration: 25
    )
  }

  fileprivate static var longRunningState: LiveActivityAttributes.ContentState {
    LiveActivityAttributes.ContentState(
      startedAt: Date().addingTimeInterval(-3600),  // 1 hour ago
      pausedAt: nil,
      tasks: [],
      selectedTaskIndex: 0,
      sessionDuration: 25
    )
  }
}

// MARK: - Previews
#Preview("Running - Notification", as: .content, using: LiveActivityAttributes.preview) {
  LiveActivityWidget()
} contentStates: {
  LiveActivityAttributes.ContentState.runningState
}

#Preview("Paused - Notification", as: .content, using: LiveActivityAttributes.preview) {
  LiveActivityWidget()
} contentStates: {
  LiveActivityAttributes.ContentState.pausedState
}

#Preview("Running - Compact", as: .dynamicIsland(.compact), using: LiveActivityAttributes.preview) {
  LiveActivityWidget()
} contentStates: {
  LiveActivityAttributes.ContentState.runningState
}

#Preview("Paused - Compact", as: .dynamicIsland(.compact), using: LiveActivityAttributes.preview) {
  LiveActivityWidget()
} contentStates: {
  LiveActivityAttributes.ContentState.pausedState
}

#Preview("Running - Expanded", as: .dynamicIsland(.expanded), using: LiveActivityAttributes.preview)
{
  LiveActivityWidget()
} contentStates: {
  LiveActivityAttributes.ContentState.runningState
}

#Preview("Paused - Expanded", as: .dynamicIsland(.expanded), using: LiveActivityAttributes.preview)
{
  LiveActivityWidget()
} contentStates: {
  LiveActivityAttributes.ContentState.pausedState
}

#Preview(
  "Workout - Expanded", as: .dynamicIsland(.expanded), using: LiveActivityAttributes.workoutPreview
) {
  LiveActivityWidget()
} contentStates: {
  LiveActivityAttributes.ContentState.longRunningState
}

#Preview(
  "Minimal View", as: .dynamicIsland(.minimal), using: LiveActivityAttributes.meditationPreview
) {
  LiveActivityWidget()
} contentStates: {
  LiveActivityAttributes.ContentState.runningState
}

extension Notification.Name {
  static let pauseFromWidget = Notification.Name("pauseFromWidget")
  static let resumeFromWidget = Notification.Name("resumeFromWidget")
  static let completeFromWidget = Notification.Name("completeFromWidget")
}
