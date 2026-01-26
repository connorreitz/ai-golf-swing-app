import React from 'react';
import { StyleSheet, TouchableOpacity, Text, View } from 'react-native';
import { COLORS } from '../constants';

interface SessionButtonProps {
  isSessionActive: boolean;
  onPress: () => void;
  disabled?: boolean;
}

export function SessionButton({
  isSessionActive,
  onPress,
  disabled = false,
}: SessionButtonProps): React.ReactElement {
  return (
    <TouchableOpacity
      style={[
        styles.button,
        isSessionActive ? styles.buttonStop : styles.buttonStart,
        disabled && styles.buttonDisabled,
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.8}
    >
      <View style={styles.content}>
        <Text style={styles.label}>
          {isSessionActive ? 'End Session' : 'Start Session'}
        </Text>
        {!isSessionActive && (
          <Text style={styles.hint}>
            Position your phone to capture your swing
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonStart: {
    backgroundColor: COLORS.primary,
  },
  buttonStop: {
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.error,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  content: {
    alignItems: 'center',
  },
  label: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '600',
  },
  hint: {
    color: COLORS.text,
    fontSize: 12,
    opacity: 0.8,
    marginTop: 4,
  },
});
