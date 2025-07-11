import React, { useState, useEffect } from "react";
import {
  View,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import {
  Text,
  PageTitle,
  SectionTitle,
  CurrencyLarge,
  BodyText,
  CaptionText,
} from "@/components/ui";
import { Chip } from "../ui/Chip";
import { PieChart, LineChart } from "react-native-chart-kit";
import { Dimensions } from "react-native";
import { Card } from "../ui/Card";
import { dataService } from "../../services/data-service";
import {
  calculatePortfolioSummary,
  prepareChartData,
  prepareChartDataWithPercentages,
  prepareAccountChartData,
  prepareTypeChartDataWithPercentages,
  calculateConcentrationSummary,
  ConcentrationSummary,
} from "../../utils/calculations";
import { formatCurrency, convertCurrency } from "../../utils/currency";
import { Group, Item, ExchangeRates } from "../../types";
import { PageWrapper } from "../layout/page-wrapper";
import {
  historyService,
  NetWorthHistoryEntry,
} from "../../services/history-service";
import { CurrencyText } from "../ui/Text";
import { COLORS } from "../../theme/colors";
import { Separator } from "../ui/Separator";
import BreakdownCard from "../ui/BreakdownCard";
import { useIsFocused } from "@react-navigation/native";

const screenWidth = Dimensions.get("window").width;

type ViewMode = "overview" | "breakdown" | "concentration";

export function OverviewScreen() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [primaryCurrency, setPrimaryCurrency] = useState<string>("USD");
  const [exchangeRates, setExchangeRates] = useState<ExchangeRates>({});
  const [refreshing, setRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("overview");
  const [netWorthHistory, setNetWorthHistory] = useState<
    NetWorthHistoryEntry[]
  >([]);
  const isFocused = useIsFocused();

  const loadData = async () => {
    try {
      // Initialize app data (save today's net worth if not present)
      await dataService.initializeAppData();

      const [groupsData, itemsData, currency, rates, history] =
        await Promise.all([
          dataService.getGroups(),
          dataService.getItems(),
          dataService.getPrimaryCurrency(),
          dataService.getExchangeRates(),
          historyService.getNetWorthHistory(),
        ]);

      setGroups(groupsData);
      setItems(itemsData);
      setPrimaryCurrency(currency);
      setExchangeRates(rates);
      setNetWorthHistory(history);
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    // Fetch fresh exchange rates on refresh
    await dataService.fetchExchangeRates();
    await loadData();
    setRefreshing(false);
  };

  useEffect(() => {
    if (isFocused) {
      loadData();
    }
  }, [isFocused]);

  const summary = calculatePortfolioSummary(
    items,
    groups,
    primaryCurrency,
    exchangeRates
  );
  const assetTypeChartData = prepareTypeChartDataWithPercentages(
    summary.assetsByType,
    false
  );
  const assetGroupChartData = prepareTypeChartDataWithPercentages(
    summary.assetsByGroup,
    true
  );
  const concentrationSummary = calculateConcentrationSummary(
    items,
    groups,
    primaryCurrency,
    exchangeRates
  );

  const chartConfig = {
    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
  };

  // Helper function to fill missing days with previous day's value
  function fillMissingDays(
    history: NetWorthHistoryEntry[]
  ): NetWorthHistoryEntry[] {
    if (history.length === 0) return [];

    // Sort history by date
    const sortedHistory = [...history].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    const filledHistory: NetWorthHistoryEntry[] = [];
    const startDate = new Date(sortedHistory[0].date);
    const endDate = new Date(sortedHistory[sortedHistory.length - 1].date);

    let currentDate = new Date(startDate);
    let historyIndex = 0;
    let lastKnownValue = sortedHistory[0];

    while (currentDate <= endDate) {
      const currentDateStr = currentDate.toISOString().split("T")[0];

      // Check if we have data for this date
      if (
        historyIndex < sortedHistory.length &&
        sortedHistory[historyIndex].date === currentDateStr
      ) {
        // Use actual data
        lastKnownValue = sortedHistory[historyIndex];
        filledHistory.push(lastKnownValue);
        historyIndex++;
      } else {
        // Fill with previous day's value
        filledHistory.push({
          date: currentDateStr,
          netWorth: lastKnownValue.netWorth,
          currency: lastKnownValue.currency,
        });
      }

      // Move to next day
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return filledHistory;
  }

  // Helper function to fill missing months with previous month's value
  function fillMissingMonths(
    monthlyData: { date: Date; netWorth: number; currency: string }[]
  ): { date: Date; netWorth: number; currency: string }[] {
    if (monthlyData.length === 0) return [];

    const filledMonthlyData: {
      date: Date;
      netWorth: number;
      currency: string;
    }[] = [];
    const startDate = new Date(monthlyData[0].date);
    const endDate = new Date(monthlyData[monthlyData.length - 1].date);

    let currentDate = new Date(
      startDate.getFullYear(),
      startDate.getMonth(),
      1
    );
    let dataIndex = 0;
    let lastKnownValue = monthlyData[0];

    while (currentDate <= endDate) {
      const currentYear = currentDate.getFullYear();
      const currentMonth = currentDate.getMonth();

      // Check if we have data for this month
      if (dataIndex < monthlyData.length) {
        const dataDate = monthlyData[dataIndex].date;
        if (
          dataDate.getFullYear() === currentYear &&
          dataDate.getMonth() === currentMonth
        ) {
          // Use actual data
          lastKnownValue = monthlyData[dataIndex];
          filledMonthlyData.push(lastKnownValue);
          dataIndex++;
        } else {
          // Fill with previous month's value
          filledMonthlyData.push({
            date: new Date(currentYear, currentMonth, 1),
            netWorth: lastKnownValue.netWorth,
            currency: lastKnownValue.currency,
          });
        }
      } else {
        // Fill with previous month's value
        filledMonthlyData.push({
          date: new Date(currentYear, currentMonth, 1),
          netWorth: lastKnownValue.netWorth,
          currency: lastKnownValue.currency,
        });
      }

      // Move to next month
      currentDate.setMonth(currentDate.getMonth() + 1);
    }

    return filledMonthlyData;
  }

  function renderNetWorthHistoryChart() {
    if (netWorthHistory.length < 2) {
      return null; // Need at least 2 data points for a meaningful chart
    }

    // Fill missing days with previous day's value
    const filledHistory = fillMissingDays(netWorthHistory);

    // Group data by month and take the last entry for each month
    const monthlyData = new Map<
      string,
      { date: Date; netWorth: number; currency: string }
    >();

    filledHistory.forEach(entry => {
      const date = new Date(entry.date);
      const monthKey = `${date.getFullYear()}-${date.getMonth()}`;

      // Keep the latest entry for each month
      if (
        !monthlyData.has(monthKey) ||
        date > monthlyData.get(monthKey)!.date
      ) {
        monthlyData.set(monthKey, {
          date,
          netWorth: entry.netWorth,
          currency: entry.currency,
        });
      }
    });

    // Convert to array and sort by date
    const sortedMonthlyData = Array.from(monthlyData.values()).sort(
      (a, b) => a.date.getTime() - b.date.getTime()
    );

    // Fill missing months with previous month's value
    const filledMonthlyData = fillMissingMonths(sortedMonthlyData).slice(-12); // Show last 12 months

    if (filledMonthlyData.length < 2) {
      return null;
    }

    const chartData = {
      labels: filledMonthlyData.map(entry => {
        return (entry.date.getMonth() + 1).toString(); // Just the month number
      }),
      datasets: [
        {
          data: filledMonthlyData.map(entry => entry.netWorth),
          color: (opacity = 1) => `rgba(34, 197, 94, ${opacity})`, // Green color
          strokeWidth: 2,
        },
      ],
    };

    const lineChartConfig = {
      backgroundColor: "transparent",
      backgroundGradientFrom: "#fff",
      backgroundGradientTo: "#fff",
      decimalPlaces: 0,
      color: (opacity = 1) => `rgba(34, 197, 94, ${opacity})`,
      labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
      style: {
        borderRadius: 16,
      },
      propsForDots: {
        r: "4",
        strokeWidth: "2",
        stroke: COLORS.trueTurquoise,
      },
    };

    // Get the year range for display
    const years = [
      ...new Set(filledMonthlyData.map(entry => entry.date.getFullYear())),
    ];
    const yearDisplay =
      years.length === 1
        ? years[0].toString()
        : `${Math.min(...years)}-${Math.max(...years)}`;

    return (
      <Card>
        <Text variant="h3">Net Worth History</Text>
        <View className="items-center">
          <LineChart
            data={chartData}
            width={screenWidth - 32}
            height={220}
            chartConfig={lineChartConfig}
            bezier
            style={{
              margin: 10,
            }}
            formatYLabel={(value: string) => {
              const currency =
                filledMonthlyData[0]?.currency || primaryCurrency;
              const currencySymbol =
                currency === "USD"
                  ? "$"
                  : currency === "GBP"
                    ? "£"
                    : currency === "EUR"
                      ? "€"
                      : currency;

              const numValue = parseFloat(value);

              if (numValue >= 1000000) {
                // Format as millions
                const millions = numValue / 1000000;
                return `${currencySymbol}${millions % 1 === 0 ? millions.toFixed(0) : millions.toFixed(1)}M`;
              } else if (numValue >= 1000) {
                // Format as thousands
                const thousands = numValue / 1000;
                return `${currencySymbol}${thousands % 1 === 0 ? thousands.toFixed(0) : thousands.toFixed(1)}k`;
              } else {
                // Format as regular number
                return `${currencySymbol}${Math.round(numValue)}`;
              }
            }}
          />
        </View>
        <CaptionText className="text-center">
          Monthly data • {yearDisplay}
        </CaptionText>
      </Card>
    );
  }

  function renderChip(mode: ViewMode, label: string) {
    const isActive = viewMode === mode;
    return (
      <Chip
        label={label}
        isActive={isActive}
        onPress={() => setViewMode(mode)}
        accessibilityLabel={`Switch to ${label} view`}
      />
    );
  }

  function renderBreakdownView() {
    const groupsWithItems = groups
      .map(group => {
        const groupItems = items.filter(item => item.group === group.id);
        const groupTotal = groupItems.reduce((total, item) => {
          const convertedValue = convertCurrency(
            item.value,
            item.currency,
            primaryCurrency,
            exchangeRates
          );
          // Subtract debt values from total
          return item.type === "Debt"
            ? total - convertedValue
            : total + convertedValue;
        }, 0);

        return {
          ...group,
          items: groupItems,
          total: groupTotal,
        };
      })
      .filter(group => group.items.length > 0);

    return (
      <View className="gap-4">
        {groupsWithItems.map(group => (
          <BreakdownCard
            title={group.name}
            key={group.id}
            rows={[
              ...group.items.map(item => {
                const convertedValue = convertCurrency(
                  item.value,
                  item.currency,
                  primaryCurrency,
                  exchangeRates
                );
                const isDebt = item.type === "Debt";
                const displayValue = isDebt ? -convertedValue : convertedValue;
                return {
                  label: item.label || item.type,
                  value: formatCurrency(displayValue, primaryCurrency),
                };
              }),
              {
                label: "Total",
                value: formatCurrency(group.total, primaryCurrency),
                isHighlight: true,
              },
            ]}
          />
        ))}

        {groupsWithItems.length === 0 && (
          <Card>
            <View className="px-4 py-8">
              <SectionTitle className="mb-3 text-center" color="secondary">
                No accounts with assets found
              </SectionTitle>
              <BodyText className="leading-6 text-center" color="secondary">
                Add accounts and assets in the Manage tab to see the breakdown
                here.
              </BodyText>
            </View>
          </Card>
        )}
      </View>
    );
  }

  function renderConcentrationView() {
    const investmentTotal =
      concentrationSummary.investments.public +
      concentrationSummary.investments.private;
    const personalTotal =
      concentrationSummary.personal.shortTerm +
      concentrationSummary.personal.longTerm;
    const grandTotal = investmentTotal + personalTotal;

    const investmentPercentage =
      grandTotal > 0 ? (investmentTotal / grandTotal) * 100 : 0;
    const personalPercentage =
      grandTotal > 0 ? (personalTotal / grandTotal) * 100 : 0;
    const rows = [];
    if (investmentTotal > 0) {
      rows.push({
        label: `Investments (${investmentPercentage.toFixed(1)}%)`,
        subLabel: "Shares, cash in brokerages, crypto, pension",
        value: formatCurrency(investmentTotal, primaryCurrency),
        isHighlight: true,
      });
    }
    if (personalTotal > 0) {
      rows.push({
        label: `Personal (${personalPercentage.toFixed(1)}%)`,
        subLabel: "Cash & savings outside brokerages, items",
        value: formatCurrency(personalTotal, primaryCurrency),
      });
    }
    rows.push({
      label: "Total",
      value: formatCurrency(grandTotal, primaryCurrency),
      isHighlight: true,
    });

    // Create investment breakdown rows
    const investmentRows = [];
    if (investmentTotal > 0) {
      if (concentrationSummary.investments.public > 0) {
        const publicPercentage =
          investmentTotal > 0
            ? (concentrationSummary.investments.public / investmentTotal) * 100
            : 0;
        investmentRows.push({
          label: `Public (${publicPercentage.toFixed(1)}%)`,
          subLabel: "Shares, crypto, pension, cash in brokerages",
          value: formatCurrency(
            concentrationSummary.investments.public,
            primaryCurrency
          ),
        });
      }
      if (concentrationSummary.investments.private > 0) {
        const privatePercentage =
          investmentTotal > 0
            ? (concentrationSummary.investments.private / investmentTotal) * 100
            : 0;
        investmentRows.push({
          label: `Private (${privatePercentage.toFixed(1)}%)`,
          subLabel: "Shares outside brokerages",
          value: formatCurrency(
            concentrationSummary.investments.private,
            primaryCurrency
          ),
        });
      }
      investmentRows.push({
        label: "Total Investments",
        value: formatCurrency(investmentTotal, primaryCurrency),
        isHighlight: true,
      });
    }

    // Create personal breakdown rows
    const personalRows = [];
    if (personalTotal > 0) {
      if (concentrationSummary.personal.shortTerm > 0) {
        const shortTermPercentage =
          personalTotal > 0
            ? (concentrationSummary.personal.shortTerm / personalTotal) * 100
            : 0;
        personalRows.push({
          label: `Short-term (${shortTermPercentage.toFixed(1)}%)`,
          subLabel: "Cash & savings outside brokerages",
          value: formatCurrency(
            concentrationSummary.personal.shortTerm,
            primaryCurrency
          ),
        });
      }
      if (concentrationSummary.personal.longTerm > 0) {
        const longTermPercentage =
          personalTotal > 0
            ? (concentrationSummary.personal.longTerm / personalTotal) * 100
            : 0;
        personalRows.push({
          label: `Long-term (${longTermPercentage.toFixed(1)}%)`,
          subLabel: "Physical assets and other items",
          value: formatCurrency(
            concentrationSummary.personal.longTerm,
            primaryCurrency
          ),
        });
      }
      personalRows.push({
        label: "Total Personal",
        value: formatCurrency(personalTotal, primaryCurrency),
        isHighlight: true,
      });
    }

    return (
      <View className="gap-4">
        <BreakdownCard title="Portfolio Concentration" rows={rows} />

        {investmentRows.length > 0 && (
          <>
            <Separator />
            <BreakdownCard title="Investment Breakdown" rows={investmentRows} />
          </>
        )}

        {personalRows.length > 0 && (
          <BreakdownCard
            title="Personal Assets Breakdown"
            rows={personalRows}
          />
        )}

        {/* Cash Items Card */}
        {(() => {
          const cashItems = items.filter(
            item => item.type === "Cash" || item.type === "Savings"
          );

          if (cashItems.length === 0) return null;

          const cashRows = cashItems.map(item => {
            const convertedValue = convertCurrency(
              item.value,
              item.currency,
              primaryCurrency,
              exchangeRates
            );
            const group = groups.find(g => g.id === item.group);
            return {
              label: item.label || item.type,
              subLabel: group?.name || "Unknown Account",
              value: formatCurrency(convertedValue, primaryCurrency),
            };
          });

          const totalCash = cashItems.reduce((total, item) => {
            return (
              total +
              convertCurrency(
                item.value,
                item.currency,
                primaryCurrency,
                exchangeRates
              )
            );
          }, 0);

          cashRows.push({
            label: "Total Cash & Savings",
            value: formatCurrency(totalCash, primaryCurrency),
            isHighlight: true,
          });

          return <BreakdownCard title="Cash & Savings" rows={cashRows} />;
        })()}

        {/* Investment Items Card */}
        {(() => {
          const investmentItems = items.filter(
            item =>
              item.type === "Shares" ||
              item.type === "Crypto" ||
              groups.find(g => g.id === item.group)?.type === "pension"
          );

          if (investmentItems.length === 0) return null;

          const investmentRows = investmentItems.map(item => {
            const convertedValue = convertCurrency(
              item.value,
              item.currency,
              primaryCurrency,
              exchangeRates
            );
            const group = groups.find(g => g.id === item.group);
            return {
              label: item.label || item.type,
              subLabel: group?.name || "Unknown Account",
              value: formatCurrency(convertedValue, primaryCurrency),
            };
          });

          const totalInvestments = investmentItems.reduce((total, item) => {
            return (
              total +
              convertCurrency(
                item.value,
                item.currency,
                primaryCurrency,
                exchangeRates
              )
            );
          }, 0);

          investmentRows.push({
            label: "Total Investments",
            value: formatCurrency(totalInvestments, primaryCurrency),
            isHighlight: true,
          });

          return (
            <BreakdownCard title="Investment Holdings" rows={investmentRows} />
          );
        })()}
      </View>
    );
  }

  return (
    <PageWrapper
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View className="gap-6">
        <View className="gap-4">
          {/* Header */}
          <PageTitle>Portfolio Overview</PageTitle>

          {/* View Mode Chips */}
          <View className="flex-row gap-3">
            {renderChip("overview", "Overview")}
            {renderChip("breakdown", "Breakdown")}
            {renderChip("concentration", "Concentration")}
          </View>
        </View>

        {/* Conditional Content Based on View Mode */}
        {viewMode === "overview" ? (
          <>
            {/* Net Worth Summary */}
            <BreakdownCard
              title="Portfolio Summary"
              rows={[
                {
                  label: "Total Assets",
                  value: formatCurrency(summary.totalAssets, primaryCurrency),
                  isHighlight: true,
                },
                {
                  label: "Total Liabilities",
                  value: formatCurrency(
                    summary.totalLiabilities,
                    primaryCurrency
                  ),
                },
                {
                  label: "Net Worth",
                  value: formatCurrency(summary.netWorth, primaryCurrency),
                  isHighlight: true,
                },
              ]}
            />

            {/* Asset Distribution by Type */}
            {assetTypeChartData.length > 0 && (
              <Card>
                <Text variant="h3">Assets by Type</Text>
                <View className="items-center w-full">
                  <View className="items-center">
                    <View>
                      <PieChart
                        data={assetTypeChartData}
                        width={screenWidth}
                        height={220}
                        chartConfig={{
                          color: (opacity = 1, index = 0) => {
                            return (
                              assetTypeChartData[index]?.color ||
                              COLORS.trueTurquoise
                            );
                          },
                          labelColor: () => COLORS.offBlack,
                        }}
                        accessor="value"
                        backgroundColor="transparent"
                        paddingLeft="100"
                        hasLegend={false}
                        style={{
                          marginVertical: 8,
                        }}
                      />
                    </View>
                    <View className="px-4 mt-2 w-full">
                      <View className="flex-row flex-wrap justify-start">
                        {assetTypeChartData.map((item, index) => (
                          <View
                            key={index}
                            className="flex-row items-center mr-4 mb-2"
                          >
                            <View
                              className="mr-2 w-3 h-3 rounded-full"
                              style={{ backgroundColor: item.color }}
                            />
                            <Text className="text-xs">{item.label}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  </View>
                </View>
              </Card>
            )}

            {/* Asset Distribution by Account */}
            {assetGroupChartData.length > 0 && (
              <Card>
                <Text variant="h3">Assets by Account</Text>
                <View className="items-center w-full">
                  <View className="items-center">
                    <View style={{ alignItems: "center" }}>
                      <PieChart
                        data={assetGroupChartData}
                        width={screenWidth}
                        height={220}
                        chartConfig={{
                          color: (opacity = 1, index = 0) => {
                            return (
                              assetGroupChartData[index]?.color ||
                              COLORS.trueTurquoise
                            );
                          },
                          labelColor: () => COLORS.offBlack,
                        }}
                        accessor="value"
                        backgroundColor="transparent"
                        paddingLeft="100"
                        hasLegend={false}
                        absolute
                        style={{
                          marginVertical: 8,
                        }}
                      />
                    </View>
                    <View className="px-4 mt-2 w-full">
                      <View className="flex-row flex-wrap justify-start">
                        {assetGroupChartData.map((item, index) => (
                          <View
                            key={index}
                            className="flex-row items-center mr-4 mb-2"
                          >
                            <View
                              className="mr-2 w-3 h-3 rounded-full"
                              style={{ backgroundColor: item.color }}
                            />
                            <Text className="text-xs">{item.label}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  </View>
                </View>
              </Card>
            )}

            {/* Net Worth History Chart */}
            {renderNetWorthHistoryChart()}

            {/* Quick Stats */}
            <BreakdownCard
              title="Quick Stats"
              highlightLastRow={false}
              rows={[
                {
                  label: "Total Accounts",
                  value: groups.length.toString(),
                },
                {
                  label: "Total Items",
                  value: items.length.toString(),
                },
                {
                  label: "Primary Currency",
                  value: primaryCurrency,
                },
              ]}
            />

            {/* Empty State */}
            {groups.length === 0 && items.length === 0 && (
              <Card>
                <View className="gap-2 px-4 py-8">
                  <Text variant="h6">Welcome to WealthSpot!</Text>
                  <Text variant="body">
                    Start by adding your first account and assets in the Manage
                    tab to see your portfolio overview here.
                  </Text>
                </View>
              </Card>
            )}
          </>
        ) : viewMode === "concentration" ? (
          renderConcentrationView()
        ) : (
          renderBreakdownView()
        )}
      </View>
    </PageWrapper>
  );
}
