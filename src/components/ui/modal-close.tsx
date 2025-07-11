import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";

export const ModalClose = (props: { onPress?: () => void }) => {
  return (
    <Ionicons
      name="close"
      size={24}
      color="black"
      onPress={props.onPress ? props.onPress : () => router.back()}
    />
  );
};
