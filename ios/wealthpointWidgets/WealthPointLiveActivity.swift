import ActivityKit
import WidgetKit
import SwiftUI

@available(iOS 16.2, *)
struct WealthPointLiveActivity: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: WealthPointAttributes.self) { context in
            // Lock screen/banner UI
            LockScreenLiveActivityView(context: context)
        } dynamicIsland: { context in
            DynamicIsland {
                // Expanded UI goes here. Compose the expanded UI through
                // various regions, like leading/trailing/center/bottom
                DynamicIslandExpandedRegion(.leading) {
                    HStack {
                        Image(systemName: "timer")
                            .foregroundColor(.blue)
                        Text(context.attributes.topTitle)
                            .font(.caption)
                            .fontWeight(.medium)
                    }
                }
                DynamicIslandExpandedRegion(.trailing) {
                    Text(context.state.lastUpdated, style: .time)
                        .font(.caption2)
                        .foregroundColor(.secondary)
                }
                DynamicIslandExpandedRegion(.center) {
                    VStack(spacing: 4) {
                        Text(context.attributes.taskTitle)
                            .font(.title3)
                            .fontWeight(.semibold)
                            .lineLimit(1)
                        
                        Text(context.attributes.taskSubtitle)
                            .font(.caption)
                            .foregroundColor(.secondary)
                            .lineLimit(1)
                        
                        // Progress bar
                        ProgressView(value: context.state.getProgress(maxTimeLimit: context.attributes.maxTimeLimit))
                            .progressViewStyle(LinearProgressViewStyle())
                            .frame(height: 4)
                        
                        // Timer display - auto-updating based on start time
                        VStack(spacing: 1) {
                            if context.state.isTimerComplete(maxTimeLimit: context.attributes.maxTimeLimit) {
                                Text("Complete")
                                    .font(.caption)
                                    .fontWeight(.bold)
                                    .foregroundColor(.green)
                            } else {
                                Text(
                                    Date().addingTimeInterval(-TimeInterval(context.state.getElapsedSeconds())),
                                    style: .timer
                                )
                                .font(.caption)
                                .fontWeight(.medium)
                                .foregroundColor(.blue)
                                .monospacedDigit()
                            }
                            
                            // Debug: show elapsed seconds and progress percentage
                            Text("\(context.state.getElapsedSeconds())s (\(Int(100 * context.state.getProgress(maxTimeLimit: context.attributes.maxTimeLimit)))%)")
                                .font(.caption2)
                                .foregroundColor(.secondary)
                                .contentTransition(.numericText())
                        }
                    }
                }
            } compactLeading: {
                if context.state.isTimerComplete(maxTimeLimit: context.attributes.maxTimeLimit) {
                    Image(systemName: "checkmark.circle.fill")
                        .foregroundColor(.green)
                } else {
                    Image(systemName: "timer")
                        .foregroundColor(.blue)
                }
            } compactTrailing: {
                if context.state.isTimerComplete(maxTimeLimit: context.attributes.maxTimeLimit) {
                    Text("✓")
                        .font(.caption2)
                        .fontWeight(.bold)
                        .foregroundColor(.green)
                } else {
                    Text(
                        Date().addingTimeInterval(-TimeInterval(context.state.getElapsedSeconds())),
                        style: .timer
                    )
                    .font(.caption2)
                    .fontWeight(.medium)
                    .foregroundColor(.blue)
                    .monospacedDigit()
                }
            } minimal: {
                if context.state.isTimerComplete(maxTimeLimit: context.attributes.maxTimeLimit) {
                    Image(systemName: "checkmark.circle.fill")
                        .foregroundColor(.green)
                } else {
                    Image(systemName: "timer")
                        .foregroundColor(.blue)
                }
            }
        }
    }
}

@available(iOS 16.2, *)
struct LockScreenLiveActivityView: View {
    let context: ActivityViewContext<WealthPointAttributes>
    
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            // Header
            HStack {
                if context.state.isTimerComplete(maxTimeLimit: context.attributes.maxTimeLimit) {
                    Image(systemName: "checkmark.circle.fill")
                        .foregroundColor(.green)
                } else {
                    Image(systemName: "timer")
                        .foregroundColor(.blue)
                }
                Text(context.attributes.topTitle)
                    .font(.headline)
                    .fontWeight(.medium)
                
                Spacer()
                
                Text(context.state.lastUpdated, style: .time)
                    .font(.caption)
                    .foregroundColor(.secondary)
            }
            
            // Task Title
            VStack(alignment: .leading, spacing: 4) {
                Text(context.attributes.taskTitle)
                    .font(.title2)
                    .fontWeight(.bold)
                
                Text(context.attributes.taskSubtitle)
                    .font(.subheadline)
                    .foregroundColor(.secondary)
            }
            
            // Progress Section
            VStack(alignment: .leading, spacing: 8) {
                HStack {
                    Text("Progress")
                        .font(.caption)
                        .foregroundColor(.secondary)
                    
                    Spacer()
                    
                    if context.state.isTimerComplete(maxTimeLimit: context.attributes.maxTimeLimit) {
                        Text("Complete")
                            .font(.caption)
                            .fontWeight(.bold)
                            .foregroundColor(.green)
                    } else {
                        Text(
                            Date().addingTimeInterval(-TimeInterval(context.state.getElapsedSeconds())),
                            style: .timer
                        )
                        .font(.caption)
                        .fontWeight(.medium)
                        .foregroundColor(.blue)
                        .monospacedDigit()
                    }
                }
                
                ProgressView(value: context.state.getProgress(maxTimeLimit: context.attributes.maxTimeLimit))
                    .progressViewStyle(LinearProgressViewStyle())
                    .frame(height: 6)
                
                HStack {
                    Text("0:00")
                        .font(.caption2)
                        .foregroundColor(.secondary)
                    
                    Spacer()
                    
                    Text(formatTime(context.attributes.maxTimeLimit))
                        .font(.caption2)
                        .foregroundColor(.secondary)
                }
            }
        }
        .padding(16)
        .background(Color(.systemBackground))
        .cornerRadius(12)
    }
}

// Helper functions
private func formatTime(_ seconds: Int) -> String {
    let minutes = seconds / 60
    let remainingSeconds = seconds % 60
    return String(format: "%d:%02d", minutes, remainingSeconds)
}

private func formatElapsedTime(_ seconds: Int) -> String {
    let minutes = seconds / 60
    let remainingSeconds = seconds % 60
    return String(format: "%d:%02d", minutes, remainingSeconds)
} 