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

    Function("startActivity") { (topTitle: String, taskTitle: String, taskSubtitle: String, maxTimeLimit: Int) -> String? in
      if #available(iOS 16.2, *) {
        let attributes = WealthPointAttributes(
          topTitle: topTitle,
          taskTitle: taskTitle,
          taskSubtitle: taskSubtitle,
          maxTimeLimit: maxTimeLimit
        )
        
        let contentState = WealthPointAttributes.ContentState(
          startTime: Date(), // Timer starts now
          lastUpdated: Date(),
          status: "Active",
          isPaused: false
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

    AsyncFunction("refreshActivity") { (activityId: String) -> Bool in
      if #available(iOS 16.2, *) {
        guard let activity = Activity<WealthPointAttributes>.activities.first(where: { $0.id == activityId }) else {
          print("No active Live Activity found with ID: \\(activityId)")
          return false
        }
        
        // Just refresh the existing state to trigger UI updates
        let currentState = activity.content.state
        let refreshedState = WealthPointAttributes.ContentState(
          startTime: currentState.startTime, // Keep original start time
          lastUpdated: Date(), // Update timestamp
          status: currentState.status,
          isPaused: currentState.isPaused
        )
        
        do {
          await activity.update(using: refreshedState)
          print("Live Activity refreshed successfully: \\(activityId)")
          return true
        } catch {
          print("Error refreshing Live Activity: \\(error)")
          return false
        }
      }
      return false
    }

    AsyncFunction("updateActivityStatus") { (activityId: String, status: String) -> Bool in
      if #available(iOS 16.2, *) {
        guard let activity = Activity<WealthPointAttributes>.activities.first(where: { $0.id == activityId }) else {
          print("No active Live Activity found with ID: \\(activityId)")
          return false
        }
        
        let contentState = WealthPointAttributes.ContentState(
          startTime: activity.content.state.startTime, // Keep original start time
          lastUpdated: Date(),
          status: status,
          isPaused: status == "Complete" || status == "Paused"
        )
        
        do {
          await activity.update(using: contentState)
          print("Live Activity status updated successfully: \\(activityId) with status: \\(status)")
          return true
        } catch {
          print("Error updating Live Activity status: \\(error)")
          return false
        }
      }
      return false
    }

    AsyncFunction("endActivity") { (activityId: String) -> Bool in
      if #available(iOS 16.2, *) {
        guard let activity = Activity<WealthPointAttributes>.activities.first(where: { $0.id == activityId }) else {
          print("No active Live Activity found with ID: \(activityId)")
          return false
        }
        
        let contentState = WealthPointAttributes.ContentState(
          startTime: Date(), // Doesn't matter for ended state
          lastUpdated: Date(),
          status: "Complete",
          isPaused: true
        )
        
        do {
          await activity.end(using: contentState, dismissalPolicy: .immediate)
          print("Live Activity ended successfully: \(activityId)")
          return true
        } catch {
          print("Error ending Live Activity: \(error)")
          return false
        }
      }
      return false
    }
  }
} 