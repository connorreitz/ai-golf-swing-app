import React from 'react';
import { StyleSheet, View, Text, ScrollView } from 'react-native';
import { FeedbackResponse, FeedbackPoint } from '../types';
import { COLORS } from '../constants';

interface FeedbackDisplayProps {
  feedback: FeedbackResponse | null;
}

const SEVERITY_ICONS: Record<FeedbackPoint['severity'], string> = {
  positive: '✓',
  suggestion: '→',
  correction: '!',
};

const SEVERITY_COLORS: Record<FeedbackPoint['severity'], string> = {
  positive: COLORS.positive,
  suggestion: COLORS.suggestion,
  correction: COLORS.correction,
};

const CATEGORY_LABELS: Record<FeedbackPoint['category'], string> = {
  grip: 'Grip',
  stance: 'Stance',
  backswing: 'Backswing',
  downswing: 'Downswing',
  impact: 'Impact',
  'follow-through': 'Follow-Through',
  general: 'General',
};

function FeedbackItem({ item }: { item: FeedbackPoint }): React.ReactElement {
  const icon = SEVERITY_ICONS[item.severity];
  const color = SEVERITY_COLORS[item.severity];
  const categoryLabel = CATEGORY_LABELS[item.category];

  return (
    <View style={styles.feedbackItem}>
      <View style={[styles.iconContainer, { backgroundColor: color }]}>
        <Text style={styles.icon}>{icon}</Text>
      </View>
      <View style={styles.feedbackContent}>
        <Text style={styles.category}>{categoryLabel}</Text>
        <Text style={styles.message}>{item.message}</Text>
      </View>
    </View>
  );
}

export function FeedbackDisplay({ feedback }: FeedbackDisplayProps): React.ReactElement {
  if (!feedback) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>
          Swing feedback will appear here after analysis
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Score Header */}
      {feedback.overallScore !== undefined && (
        <View style={styles.scoreContainer}>
          <Text style={styles.scoreLabel}>Score</Text>
          <Text style={styles.scoreValue}>{feedback.overallScore}/10</Text>
        </View>
      )}

      {/* Summary */}
      <View style={styles.summaryContainer}>
        <Text style={styles.summary}>{feedback.summary}</Text>
      </View>

      {/* Feedback Items */}
      <ScrollView
        style={styles.feedbackList}
        contentContainerStyle={styles.feedbackListContent}
        showsVerticalScrollIndicator={true}
      >
        {feedback.feedback.map((item, index) => (
          <FeedbackItem key={`${item.category}-${index}`} item={item} />
        ))}
      </ScrollView>

      {/* Swing Count */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Swing #{feedback.swingId.slice(-4)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    textAlign: 'center',
  },
  scoreContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.background,
  },
  scoreLabel: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  scoreValue: {
    color: COLORS.primary,
    fontSize: 24,
    fontWeight: '700',
  },
  summaryContainer: {
    marginBottom: 16,
  },
  summary: {
    color: COLORS.text,
    fontSize: 15,
    lineHeight: 22,
  },
  feedbackList: {
    flex: 1,
  },
  feedbackListContent: {
    paddingBottom: 8,
  },
  feedbackItem: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  iconContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  icon: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '700',
  },
  feedbackContent: {
    flex: 1,
  },
  category: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  message: {
    color: COLORS.text,
    fontSize: 14,
    lineHeight: 20,
  },
  footer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.background,
    alignItems: 'center',
  },
  footerText: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
});
