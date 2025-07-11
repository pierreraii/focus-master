import { View } from "react-native";
// 'bg-white rounded-xl shadow-[0_2px_4px_0_rgba(0,0,0,.05)] border border-gray-100 p-4',
export const Separator = ({ className }: { className?: string }) => {
  return (
    <View
      className={
        "border-hairline border-light-beige shadow-[0_2px_4px_0_rgba(0,0,0,.05)] rounded-xl" +
        (className ? " " + className : "")
      }
    />
  );
};
