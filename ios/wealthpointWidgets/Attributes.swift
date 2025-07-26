import ActivityKit
import Foundation

struct WealthPointAttributes: ActivityAttributes {
    public struct ContentState: Codable, Hashable {
        // Dynamic data that can be updated
        var portfolioValue: Double
        var todayChange: Double
        var todayChangePercent: Double
        var lastUpdated: Date
        var status: String
        var timerValue: String
    }
    
    // Static data that doesn't change during the activity
    var accountName: String
    var currency: String
} 