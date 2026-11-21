import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, TextInput, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { getBudgets, setBudget, deleteBudget, Budget, getTransactions } from '../../database/database';
import { formatCurrency, parseCurrency } from '../../utils/money';
import { confirmDelete } from '../../utils/confirm';
import { buildTransactionsCsv } from '../../utils/csv';

export default function Budgets() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [expensesByCategory, setExpensesByCategory] = useState<{[key: string]: number}>({});
  const [modalVisible, setModalVisible] = useState(false);
  
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = () => {
    setBudgets(getBudgets());
    
    // Calculate current month's expenses
    const transactions = getTransactions();
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    const catMap: {[key: string]: number} = {};
    transactions.forEach(t => {
      const date = new Date(t.date);
      if (t.type === 'expense' && date.getMonth() === currentMonth && date.getFullYear() === currentYear) {
        catMap[t.category] = (catMap[t.category] || 0) + t.amount;
      }
    });
    setExpensesByCategory(catMap);
  };

  const handleAdd = () => {
    const parsedAmount = parseCurrency(amount);
    const name = category.trim();
    if (!name || parsedAmount === null) {
      Alert.alert('Erro', 'Preencha a categoria e um limite maior que zero (ex: 800,00).');
      return;
    }

    setBudget({ category: name, amount: parsedAmount });
    
    setCategory('');
    setAmount('');
    setModalVisible(false);
    loadData();
  };

  const exportData = async () => {
    try {
      const csv = buildTransactionsCsv(getTransactions());

      const file = new File(Paths.document, 'financas_backup.csv');
      file.create({ overwrite: true });
      file.write(csv);

      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(file.uri, { mimeType: 'text/csv', dialogTitle: 'Backup das transações' });
      } else {
        Alert.alert('Aviso', 'Compartilhamento não disponível no seu dispositivo.');
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível exportar os dados.');
    }
  };

  const handleDelete = (item: Budget) => {
    confirmDelete(`a meta de "${item.category}"`, () => {
      deleteBudget(item.category);
      loadData();
    });
  };

  const renderItem = ({ item }: { item: Budget }) => {
    const spent = expensesByCategory[item.category] || 0;
    const progress = item.amount > 0 ? Math.min(spent / item.amount, 1) : 1;
    const isOverBudget = spent > item.amount;
    const barColor = isOverBudget ? '#c62828' : (progress > 0.8 ? '#f57c00' : '#2e7d32');

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.categoryName}>{item.category}</Text>
          <TouchableOpacity onPress={() => handleDelete(item)} hitSlop={12} accessibilityLabel={`Excluir meta ${item.category}`}>
            <MaterialIcons name="delete-outline" size={20} color="#999" />
          </TouchableOpacity>
        </View>
        <Text style={styles.budgetAmount}>{formatCurrency(spent)} / {formatCurrency(item.amount)}</Text>
        
        <View style={styles.progressBarBg}>
          <View style={[styles.progressBarFill, { width: `${progress * 100}%`, backgroundColor: barColor }]} />
        </View>
        {isOverBudget && <Text style={styles.warningText}>Limite excedido!</Text>}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.exportBtn} onPress={exportData}>
          <MaterialIcons name="file-download" size={20} color="#fff" />
          <Text style={styles.exportBtnText}>Fazer Backup (CSV)</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={budgets}
        keyExtractor={item => item.category}
        renderItem={renderItem}
        ListEmptyComponent={<Text style={styles.empty}>Nenhuma meta de gasto definida.</Text>}
        contentContainerStyle={{ paddingBottom: 100 }}
      />

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <MaterialIcons name="add" size={32} color="#fff" />
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Definir Limite</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <MaterialIcons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            
            <TextInput
              style={styles.input}
              placeholder="Categoria (ex: Alimentação)"
              value={category}
              onChangeText={setCategory}
              placeholderTextColor="#999"
            />
            <TextInput
              style={styles.input}
              placeholder="Limite Mensal Máximo (ex: 800,00)"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              placeholderTextColor="#999"
            />

            <TouchableOpacity style={styles.saveButton} onPress={handleAdd}>
              <Text style={styles.saveButtonText}>Salvar Limite</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f2f5' },
  header: { padding: 16 },
  exportBtn: { backgroundColor: '#546e7a', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 12, borderRadius: 10, gap: 8 },
  exportBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  
  card: { backgroundColor: '#fff', padding: 16, marginHorizontal: 16, marginBottom: 12, borderRadius: 16, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  categoryName: { fontSize: 16, fontWeight: 'bold', color: '#2c3e50' },
  budgetAmount: { fontSize: 14, color: '#666', marginTop: 8, marginBottom: 8 },
  
  progressBarBg: { height: 8, backgroundColor: '#eceff1', borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: 8, borderRadius: 4 },
  warningText: { color: '#c62828', fontSize: 12, fontWeight: 'bold', marginTop: 8 },
  
  empty: { textAlign: 'center', color: '#555', fontSize: 16, marginTop: 40 },
  
  fab: { position: 'absolute', bottom: 20, right: 20, backgroundColor: '#2e7d32', width: 64, height: 64, borderRadius: 32, justifyContent: 'center', alignItems: 'center', elevation: 6 },
  
  modalContainer: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
  modalContent: { backgroundColor: '#fff', padding: 24, borderTopLeftRadius: 30, borderTopRightRadius: 30 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontSize: 22, fontWeight: 'bold', color: '#333' },
  input: { borderWidth: 1, borderColor: '#e0e0e0', borderRadius: 12, padding: 16, marginBottom: 16, fontSize: 16, backgroundColor: '#fafafa', color: '#333' },
  saveButton: { backgroundColor: '#2e7d32', padding: 18, borderRadius: 12, alignItems: 'center', marginBottom: 10 },
  saveButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});
