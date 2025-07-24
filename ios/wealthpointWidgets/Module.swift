import ExpoModulesCore
import ActivityKit
import SwiftUI

public class ReactNativeWidgetExtensionModule: Module {
  public func definition() -> ModuleDefinition {
    Name("ReactNativeWidgetExtension")

    Function("areActivitiesEnabled") { () -> Bool in
      if #available(iOS 16.2, *) {
        return ActivityAuthorizationInfo().areActivitiesEnabled
      }
      return false
    }

    Function("startActivity") { (portfolioValue: Double, todayChange: Double, todayChangePercent: Double, accountName: String, currency: String) -> String? in
      if #available(iOS 16.2, *) {
        let attributes = WealthPointAttributes(
          accountName: accountName,
          currency: currency
        )
        
        let contentState = WealthPointAttributes.ContentState(
          portfolioValue: portfolioValue,
          todayChange: todayChange,
          todayChangePercent: todayChangePercent,
          lastUpdated: Date(),
          status: "Active"
        )
        
        do {
          let activity = try Activity<WealthPointAttributes>.request(
            attributes: attributes,
            contentState: contentState
          )
          return activity.id
        } catch {
          print("Error starting activity: \(error)")
          return nil
        }
      }
      return nil
    }

    Function("updateActivity") { (activityId: String, portfolioValue: Double, todayChange: Double, todayChangePercent: Double) -> Bool in
      if #available(iOS 16.2, *) {
        let contentState = WealthPointAttributes.ContentState(
          portfolioValue: portfolioValue,
          todayChange: todayChange,
          todayChangePercent: todayChangePercent,
          lastUpdated: Date(),
          status: "Active"
        )
        
        let activity = Activity<WealthPointAttributes>.activities.first { $0.id == activityId }
        
        Task {
          await activity?.update(using: contentState)
        }
        return activity != nil
      }
      return false
    }

    Function("endActivity") { (activityId: String) -> Bool in
      if #available(iOS 16.2, *) {
        let activity = Activity<WealthPointAttributes>.activities.first { $0.id == activityId }
        
        let contentState = WealthPointAttributes.ContentState(
          portfolioValue: 0,
          todayChange: 0,
          todayChangePercent: 0,
          lastUpdated: Date(),
          status: "Ended"
        )
        
        Task {
          await activity?.end(using: contentState, dismissalPolicy: .immediate)
        }
        return activity != nil
      }
      return false
    }
  }
} 