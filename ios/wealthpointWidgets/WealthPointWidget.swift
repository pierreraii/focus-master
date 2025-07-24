import WidgetKit
import SwiftUI

@main
struct WealthPointWidgetBundle: WidgetBundle {
    var body: some Widget {
        // Regular widgets can go here if needed
        
        // Live Activity
        if #available(iOS 16.2, *) {
            WealthPointLiveActivity()
        }
    }
} 