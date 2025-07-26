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
                        Image(systemName: "chart.line.uptrend.xyaxis")
                            .foregroundColor(.green)
                        Text(context.attributes.accountName)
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
                    VStack {
                        Text(formatCurrency(context.state.portfolioValue, currency: context.attributes.currency))
                            .font(.title2)
                            .fontWeight(.semibold)
                        
                        HStack {
                            Text(formatCurrency(context.state.todayChange, currency: context.attributes.currency))
                            Text("(\(formatPercentage(context.state.todayChangePercent)))")
                        }
                        .font(.caption)
                        .foregroundColor(context.state.todayChange >= 0 ? .green : .red)
                        
                        // Timer display
                        Text(context.state.timerValue)
                            .font(.caption)
                            .fontWeight(.medium)
                            .foregroundColor(.blue)
                    }
                }
            } compactLeading: {
                Image(systemName: "chart.line.uptrend.xyaxis")
                    .foregroundColor(context.state.todayChange >= 0 ? .green : .red)
            } compactTrailing: {
                Text(formatPercentage(context.state.todayChangePercent))
                    .font(.caption2)
                    .fontWeight(.medium)
                    .foregroundColor(context.state.todayChange >= 0 ? .green : .red)
            } minimal: {
                Image(systemName: "chart.line.uptrend.xyaxis")
                    .foregroundColor(context.state.todayChange >= 0 ? .green : .red)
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
                Image(systemName: "chart.line.uptrend.xyaxis")
                    .foregroundColor(.blue)
                Text(context.attributes.accountName)
                    .font(.headline)
                    .fontWeight(.medium)
                
                Spacer()
                
                Text(context.state.lastUpdated, style: .time)
                    .font(.caption)
                    .foregroundColor(.secondary)
            }
            
            // Portfolio Value
            VStack(alignment: .leading, spacing: 4) {
                Text("Portfolio Value")
                    .font(.caption)
                    .foregroundColor(.secondary)
                
                Text(formatCurrency(context.state.portfolioValue, currency: context.attributes.currency))
                    .font(.title)
                    .fontWeight(.bold)
            }
            
            // Today's Change
            HStack {
                VStack(alignment: .leading, spacing: 2) {
                    Text("Today's Change")
                        .font(.caption)
                        .foregroundColor(.secondary)
                    
                    HStack {
                        Text(formatCurrency(context.state.todayChange, currency: context.attributes.currency))
                        Text("(\(formatPercentage(context.state.todayChangePercent)))")
                    }
                    .font(.subheadline)
                    .fontWeight(.medium)
                    .foregroundColor(context.state.todayChange >= 0 ? .green : .red)
                }
                
                Spacer()
                
                // Timer display
                VStack(alignment: .trailing, spacing: 2) {
                    Text("Timer")
                        .font(.caption)
                        .foregroundColor(.secondary)
                    
                    Text(context.state.timerValue)
                        .font(.subheadline)
                        .fontWeight(.medium)
                        .foregroundColor(.blue)
                }
                
                // Visual indicator
                Image(systemName: context.state.todayChange >= 0 ? "arrow.up.right" : "arrow.down.right")
                    .font(.title2)
                    .foregroundColor(context.state.todayChange >= 0 ? .green : .red)
            }
        }
        .padding(16)
        .background(Color(.systemBackground))
        .cornerRadius(12)
    }
}

// Helper functions
private func formatCurrency(_ value: Double, currency: String) -> String {
    let formatter = NumberFormatter()
    formatter.numberStyle = .currency
    formatter.currencyCode = currency
    formatter.maximumFractionDigits = 2
    return formatter.string(from: NSNumber(value: value)) ?? "\(currency) \(value)"
}

private func formatPercentage(_ value: Double) -> String {
    let formatter = NumberFormatter()
    formatter.numberStyle = .percent
    formatter.maximumFractionDigits = 2
    formatter.positivePrefix = "+"
    return formatter.string(from: NSNumber(value: value / 100)) ?? "\(value)%"
} 