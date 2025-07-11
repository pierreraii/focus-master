import React, { useState, useEffect } from "react";
import {
  View,
  TextInput,
  Alert,
  ActivityIndicator,
  Platform,
  ActionSheetIOS,
  TouchableOpacity,
} from "react-native";
import {
  PageTitle,
  BodyText,
  Button,
  SectionTitle,
  CaptionText,
  Heading3,
} from "@/components/ui";
import { useLocalSearchParams, useRouter } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Card } from "@/components/ui/Card";
import { dataService } from "@/services/data-service";
import { Group } from "@/types";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { COLORS } from "@/theme/colors";

const GROUP_TYPES = [
  { value: "bank", label: "Bank Account", icon: "bank" },
  { value: "broker", label: "Brokerage", icon: "chart-line" },
  { value: "pension", label: "Pension", icon: "account-cash" },
  { value: "other", label: "Other", icon: "folder" },
];

export default function GroupForm() {
  const router = useRouter();
  const { groupId } = useLocalSearchParams<{ groupId?: string }>();

  const [name, setName] = useState("");
  const [type, setType] = useState<Group["type"]>("bank");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadGroup = async () => {
      if (!groupId) {
        setIsLoading(false);
        return;
      }

      try {
        const groups = await dataService.getGroups();
        const group = groups.find(g => g.id === groupId);
        if (group) {
          setName(group.name);
          setType(group.type);
        } else {
          setError("Group not found");
        }
      } catch (error) {
        console.error("Error loading group:", error);
        setError("Failed to load group. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    loadGroup();
  }, [groupId]);

  const handleCancel = () => {
    if (isSubmitting) return;
    router.back();
  };

  const showTypePicker = () => {
    const options = GROUP_TYPES.map(t => t.label);
    const cancelButtonIndex = options.length;

    if (Platform.OS === "ios") {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: [...options, "Cancel"],
          cancelButtonIndex,
        },
        buttonIndex => {
          if (buttonIndex !== cancelButtonIndex) {
            setType(GROUP_TYPES[buttonIndex].value as Group["type"]);
          }
        }
      );
    } else {
      Alert.alert("Select Account Type", "", [
        ...GROUP_TYPES.map(typeItem => ({
          text: typeItem.label,
          onPress: () => setType(typeItem.value as Group["type"]),
        })),
        { text: "Cancel", style: "cancel" },
      ]);
    }
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;

    const trimmedName = name.trim();
    if (!trimmedName) {
      Alert.alert("Validation Error", "Please enter a name for the account");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      if (groupId) {
        // Update existing group
        const groups = await dataService.getGroups();
        const group = groups.find(g => g.id === groupId);
        if (group) {
          await dataService.updateGroup({
            ...group,
            name: trimmedName,
            type,
          });
          Alert.alert("Success", "Account updated successfully");
        }
      } else {
        // Create new group
        const newGroup: Group = {
          id: dataService.generateId(),
          name: trimmedName,
          type,
        };
        await dataService.addGroup(newGroup);
        Alert.alert("Success", "Account created successfully");
      }
      router.back();
    } catch (error) {
      console.error("Error saving group:", error);
      setError("Failed to save account. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color={COLORS.trueTurquoise} />
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 justify-center items-center p-4 bg-white">
        <MaterialCommunityIcons
          name="alert-circle"
          size={48}
          color={COLORS.rust}
        />
        <SectionTitle className="mt-4">Something went wrong</SectionTitle>
        <BodyText className="mt-2 text-center" color="secondary">
          {error}
        </BodyText>
        <Button
          title="Go Back"
          onPress={handleCancel}
          className="mt-6"
          variant="secondary"
        />
      </View>
    );
  }

  return (
    <PageWrapper>
      <Card className="gap-4">
        <View className="flex-row items-center mb-6">
          <View className="p-2 mr-3 bg-blue-100 rounded-lg">
            <MaterialCommunityIcons
              name={
                (GROUP_TYPES.find(t => t.value === type)
                  ?.icon as keyof typeof MaterialCommunityIcons.glyphMap) ||
                "folder"
              }
              size={24}
              color={COLORS.trueTurquoise}
            />
          </View>
          <Heading3>{groupId ? "Edit Account" : "Add New Account"}</Heading3>
        </View>

        <View className="gap-2">
          <BodyText color="secondary">Account Name</BodyText>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="e.g., Chase Checking"
            className="justify-center px-3 py-4 rounded-lg border border-gray-300"
            placeholderTextColor={COLORS.offBlack}
            editable={!isSubmitting}
          />
        </View>

        <View className="gap-2">
          <BodyText color="secondary">Account Type</BodyText>
          <TouchableOpacity
            onPress={showTypePicker}
            disabled={isSubmitting}
            className="flex-row justify-between items-center p-3 bg-white rounded-lg border border-gray-300"
          >
            <View className="flex-row items-center">
              <MaterialCommunityIcons
                name={
                  (GROUP_TYPES.find(t => t.value === type)
                    ?.icon as keyof typeof MaterialCommunityIcons.glyphMap) ||
                  "folder"
                }
                size={20}
                color={COLORS.trueTurquoise}
                style={{ marginRight: 8 }}
              />
              <BodyText>
                {GROUP_TYPES.find(t => t.value === type)?.label}
              </BodyText>
            </View>
            <MaterialCommunityIcons
              name="chevron-down"
              size={20}
              color={COLORS.offBlack}
            />
          </TouchableOpacity>
        </View>

        {error && (
          <View className="p-3 mb-4 bg-red-50 rounded-lg">
            <CaptionText className="text-red-700">{error}</CaptionText>
          </View>
        )}

        <View className="flex-row gap-3 justify-end">
          <View className="flex-1">
            <Button
              title="Cancel"
              onPress={handleCancel}
              variant="secondary"
              disabled={isSubmitting}
              className="w-full"
            />
          </View>
          <View className="flex-1">
            <Button
              title={groupId ? "Update" : "Create"}
              onPress={handleSubmit}
              disabled={isSubmitting}
              className="w-full"
            />
          </View>
        </View>
      </Card>
    </PageWrapper>
  );
}
