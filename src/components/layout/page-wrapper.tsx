import React from "react";
import { ScrollView, ScrollViewProps } from "react-native";

export const PageWrapper = (props: ScrollViewProps) => {
  return (
    <ScrollView
      className="flex-1 bg-cream-white"
      contentContainerClassName="px-4 py-6"
      contentInsetAdjustmentBehavior="automatic"
      {...props}
    >
      {props.children}
    </ScrollView>
  );
};
