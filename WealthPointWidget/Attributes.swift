import ActivityKit
import Foundation

struct WealthPointAttributes: ActivityAttributes {
    public struct ContentState: Codable, Hashable {
        // Dynamic data that can be updated
        var timerValue: String
        var timerSeconds: Int
        var lastUpdated: Date
        var status: String
    }
    
    // Static data that doesn't change during the activity
    var topTitle: String
    var taskTitle: String
    var taskSubtitle: String
    var maxTimeLimit: Int // in seconds
} 