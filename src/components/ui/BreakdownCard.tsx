import React from "react";
import { Separator } from "./Separator";
import { Text } from "./Text";
import { Card } from "./Card";
import { View } from "react-native";

/**
 * A reusable, presentation‑only card for displaying a short list of labelled values
 * with an optional highlighted ("total") row.
 *
 * All prop names are intentionally agnostic of any specific business domain so the
 * component can be reused across very different contexts (finance, fitness, tasks …).
 */
export interface BreakdownRow {
  /** The descriptor shown on the left‑hand side. */
  label: string;
  /** The descriptor shown on the left‑hand side. */
  subLabel?: string;
  /** Raw value to display (number, string or React element). */
  value: React.ReactNode;
  /** Set to true for the main / summary row (renders bolder text and is separated by a rule). */
  isHighlight?: boolean;
  /** If provided, controls the positive/negative colour of the value text. */
  positive?: boolean;
}

export interface BreakdownCardProps {
  /** Top heading of the card. */
  title: string;
  /** Rows to render, in display order. */
  rows: BreakdownRow[];
  /**
   * Optional formatting function – useful for currency, percentages, dates, etc.
   * Receives the raw "value" and should return something display‑ready.
   * Defaults to identity.
   */
  formatValue?: (value: BreakdownRow["value"]) => React.ReactNode;
}

export const BreakdownCard: React.FC<BreakdownCardProps> = ({
  title,
  rows,
  formatValue = (v) => v,
}) => {
  return (
    <Card className="gap-3">
      <Text variant="h3" color="primary">{title}</Text>

      <View className="gap-3 mt-1">
        {rows.map((row, index) => {
          const isLastItem = index === rows.length - 1;
          const isNegative = formatValue(row.value)?.toString().includes('-');
          return (
            <React.Fragment key={index}>
              {(isLastItem) && <Separator />}
              <View>
                <View className="flex-row justify-between items-center">
                  <View className="flex-col flex-wrap">
                    <Text variant={isLastItem ? "h4" : "h6"} color={isLastItem ? "primary" : "secondary"}>
                      {row.label}
                    </Text>
                  </View>
                  <Text variant={isLastItem ? "h4" : "h6"} color={isNegative ? "error" : isLastItem ? "primary" : "secondary"}>
                    {formatValue(row.value)}
                  </Text>
                </View>
                {row.subLabel && (
                  <Text variant={isLastItem ? "bodyLarge" : "bodySmall"} color={isNegative ? "error" : isLastItem ? "primary" : "secondary"}>
                    {row.subLabel}
                  </Text>
                )}
              </View>
            </React.Fragment>
          );
        })}
      </View>
    </Card>
  );
};

export default BreakdownCard;
