import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { dataService } from '../../services/data-service';
import { Group } from '../../types';

interface GroupFormProps {
  group?: Group | null;
  onSubmit: () => void;
  onCancel: () => void;
}

export function GroupForm({ group, onSubmit, onCancel }: GroupFormProps) {
  const [name, setName] = useState(group?.name || '');
  const [type, setType] = useState<Group['type']>(group?.type || 'bank');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!name.trim()) {
      return;
    }

    setLoading(true);
    try {
      if (group) {
        // Update existing group
        await dataService.updateGroup({
          ...group,
          name: name.trim(),
          type,
        });
      } else {
        // Create new group
        const newGroup: Group = {
          id: dataService.generateId(),
          name: name.trim(),
          type,
        };
        await dataService.addGroup(newGroup);
      }
      onSubmit();
    } catch (error) {
      console.error('Error saving group:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      <View className="p-4">
        <Card>
          <Text className="text-xl font-bold text-gray-900 mb-6">
            {group ? 'Edit Account' : 'Add New Account'}
          </Text>

          <View className="space-y-4">
            {/* Name Input */}
            <View>
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Account Name
              </Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="e.g., Chase UK, IBKR US"
                className="border border-gray-300 rounded-lg px-3 py-3 text-base"
                autoFocus={!group}
              />
            </View>

            {/* Type Picker */}
            <View>
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Account Type
              </Text>
              <View className="border border-gray-300 rounded-lg">
                <Picker
                  selectedValue={type}
                  onValueChange={(itemValue) => setType(itemValue)}
                  style={{ height: 50 }}
                >
                  <Picker.Item label="Bank Account" value="bank" />
                  <Picker.Item label="Brokerage Account" value="broker" />
                  <Picker.Item label="Pension Fund" value="pension" />
                  <Picker.Item label="Other" value="other" />
                </Picker>
              </View>
            </View>

            {/* Buttons */}
            <View className="flex-row space-x-3 pt-4">
              <Button
                title="Cancel"
                onPress={onCancel}
                variant="secondary"
                className="flex-1"
              />
              <Button
                title={loading ? 'Saving...' : (group ? 'Update' : 'Add')}
                onPress={handleSubmit}
                disabled={!name.trim() || loading}
                className="flex-1"
              />
            </View>
          </View>
        </Card>
      </View>
    </ScrollView>
  );
}
