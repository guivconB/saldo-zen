import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, useWindowDimensions } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { PieChart } from 'react-native-chart-kit';
import { MaterialIcons } from '@expo/vector-icons';
import { getTransactions, getInvestments } from '../../database/database';
import { formatCurrency } from '../../utils/money';

const colors = ['#f44336', '#ff9800', '#2196f3', '#9c27b0', '#009688', '#795548', '#607d8b', '#e91e63', '#3f51b5', '#4caf50'];

type ChartSlice = {
  name: string;
  amount: number;
  color: string;
  legendFontColor: string;
  legendFontSize: number;
};

export default function Home() {
  const { width: screenWidth } = useWindowDimensions();
  const [balance, setBalance] = useState(0);
  const [incomes, setIncomes] = useState(0);
  const [expenses, setExpenses] = useState(0);
  const [totalInvestments, setTotalInvestments] = useState(0);
  const [expensesByCategory, setExpensesByCategory] = useState<ChartSlice[]>([]);

  useFocusEffect(
    useCallback(() => {
      const transactions = getTransactions();
      const investments = getInvestments();

      let inc = 0;
      let exp = 0;
      const catMap: { [key: string]: number } = {};

      transactions.forEach(t => {
        if (t.type === 'income') {
          inc += t.amount;
        } else {
          exp += t.amount;
          catMap[t.category] = (catMap[t.category] || 0) + t.amount;
        }
      });

      setIncomes(inc);
      setExpenses(exp);
      setBalance(inc - exp);

      let invTotal = 0;
      investments.forEach(i => invTotal += i.amount);
      setTotalInvestments(invTotal);

      // Ordena antes de atribuir as cores, para a maior categoria sempre ter a primeira cor.
      const chartData: ChartSlice[] = Object.keys(catMap)
        .sort((a, b) => catMap[b] - catMap[a])
        .map((cat, index) => ({
          name: cat,
          amount: catMap[cat],
          color: colors[index % colors.length],
          legendFontColor: '#333',
          legendFontSize: 13,
        }));
      setExpensesByCategory(chartData);
    }, [])
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      
      {/* Main Balance Card */}
      <View style={styles.headerCard}>
        <Text style={styles.headerTitle}>Saldo Atual (Disponível)</Text>
        <Text style={styles.balanceAmount}>
          {formatCurrency(balance)}
        </Text>
      </View>

      {/* Summary Cards */}
      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, { backgroundColor: '#e8f5e9' }]}>
          <View style={styles.iconRow}>
            <MaterialIcons name="arrow-upward" size={20} color="#2e7d32" />
            <Text style={styles.summaryLabel}>Receitas</Text>
          </View>
          <Text style={[styles.summaryValue, { color: '#2e7d32' }]}>{formatCurrency(incomes)}</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: '#ffebee' }]}>
          <View style={styles.iconRow}>
            <MaterialIcons name="arrow-downward" size={20} color="#c62828" />
            <Text style={styles.summaryLabel}>Despesas</Text>
          </View>
          <Text style={[styles.summaryValue, { color: '#c62828' }]}>{formatCurrency(expenses)}</Text>
        </View>
      </View>

      {/* Investment Card */}
      <View style={styles.investmentCard}>
        <View style={styles.iconRow}>
          <MaterialIcons name="pie-chart" size={24} color="#bbdefb" />
          <Text style={styles.investmentLabel}>Total Investido</Text>
        </View>
        <Text style={styles.investmentValue}>{formatCurrency(totalInvestments)}</Text>
        <Text style={styles.investmentSubtitle}>Patrimônio crescendo para o futuro 🚀</Text>
      </View>

      {/* Chart */}
      {expensesByCategory.length > 0 && (
        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>Suas Despesas</Text>
          <PieChart
            data={expensesByCategory}
            width={screenWidth - 48}
            height={200}
            chartConfig={{ color: (opacity = 1) => 'rgba(0, 0, 0, ' + opacity + ')' }}
            accessor={"amount"}
            backgroundColor={"transparent"}
            paddingLeft={"0"}
            center={[10, 0]}
            absolute
          />
        </View>
      )}

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f2f5' },
  
  headerCard: { backgroundColor: '#2e7d32', margin: 16, padding: 24, borderRadius: 20, alignItems: 'center', elevation: 6, shadowColor: '#2e7d32', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
  headerTitle: { fontSize: 14, color: '#e8f5e9', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 },
  balanceAmount: { fontSize: 38, fontWeight: '800', color: '#fff' },
  
  summaryRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 12, marginBottom: 8 },
  summaryCard: { flex: 1, padding: 16, borderRadius: 16, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4 },
  iconRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  summaryLabel: { fontSize: 13, color: '#555', fontWeight: '600' },
  summaryValue: { fontSize: 18, fontWeight: 'bold' },

  investmentCard: { backgroundColor: '#1565c0', margin: 16, padding: 24, borderRadius: 20, alignItems: 'center', elevation: 4, shadowColor: '#1565c0', shadowOpacity: 0.3, shadowRadius: 8 },
  investmentLabel: { color: '#bbdefb', fontSize: 15, fontWeight: '600' },
  investmentValue: { color: '#fff', fontSize: 32, fontWeight: 'bold', marginVertical: 8 },
  investmentSubtitle: { color: '#90caf9', fontSize: 13 },

  chartContainer: { backgroundColor: '#fff', margin: 16, padding: 20, borderRadius: 20, elevation: 3, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6 },
  chartTitle: { fontSize: 16, fontWeight: '700', color: '#333', marginBottom: 16 }
});
