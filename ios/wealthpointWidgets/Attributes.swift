import ActivityKit
import Foundation

struct WealthPointAttributes: ActivityAttributes {
    public struct ContentState: Codable, Hashable {
        // Dynamic data that can be updated
        var startTime: Date
        var lastUpdated: Date
        var status: String
        var isPaused: Bool
        
        // Helper function to calculate elapsed seconds from start time
        func getElapsedSeconds() -> Int {
            if isPaused || status == "Complete" {
                return 0 // Don't calculate when paused or complete
            }
            let elapsed = Int(Date().timeIntervalSince(startTime))
            return max(0, elapsed)
        }
        
        // Helper function to format elapsed time as MM:SS
        func getFormattedTime() -> String {
            if status == "Complete" {
                return "Complete"
            }
            let seconds = getElapsedSeconds()
            let minutes = seconds / 60
            let remainingSeconds = seconds % 60
            return String(format: "%d:%02d", minutes, remainingSeconds)
        }
        
        // Helper function to check if timer is complete
        func isTimerComplete(maxTimeLimit: Int) -> Bool {
            return status == "Complete" || (!isPaused && getElapsedSeconds() >= maxTimeLimit)
        }
        
        // Helper function to get progress (0.0 to 1.0)
        func getProgress(maxTimeLimit: Int) -> Double {
            if isTimerComplete(maxTimeLimit: maxTimeLimit) {
                return 1.0
            }
            return min(1.0, Double(getElapsedSeconds()) / Double(maxTimeLimit))
        }
    }
    
    // Static data that doesn't change during the activity
    var topTitle: String
    var taskTitle: String
    var taskSubtitle: String
    var maxTimeLimit: Int // in seconds
} 