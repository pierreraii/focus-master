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

    Function("startActivity") { (topTitle: String, taskTitle: String, taskSubtitle: String, maxTimeLimit: Int, timerValue: String, timerSeconds: Int) -> String? in
      if #available(iOS 16.2, *) {
        let attributes = WealthPointAttributes(
          topTitle: topTitle,
          taskTitle: taskTitle,
          taskSubtitle: taskSubtitle,
          maxTimeLimit: maxTimeLimit
        )
        
        let contentState = WealthPointAttributes.ContentState(
          timerValue: timerValue,
          timerSeconds: timerSeconds,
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

    AsyncFunction("updateActivity") { (activityId: String, timerValue: String, timerSeconds: Int) -> Bool in
      if #available(iOS 16.2, *) {
        guard let activity = Activity<WealthPointAttributes>.activities.first(where: { $0.id == activityId }) else {
          print("No active Live Activity found with ID: \(activityId)")
          return false
        }
        
        let contentState = WealthPointAttributes.ContentState(
          timerValue: timerValue,
          timerSeconds: timerSeconds,
          lastUpdated: Date(),
          status: "Active"
        )
        
        do {
          await activity.update(using: contentState)
          print("Live Activity updated successfully: \(activityId)")
          return true
        } catch {
          print("Error updating Live Activity: \(error)")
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
          timerValue: "00:00",
          timerSeconds: 0,
          lastUpdated: Date(),
          status: "Ended"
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