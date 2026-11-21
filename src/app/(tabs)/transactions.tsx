import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, TextInput, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { getTransactions, addTransaction, deleteTransaction, Transaction } from '../../database/database';
import { formatCurrency, parseCurrency } from '../../utils/money';
import { confirmDelete } from '../../utils/confirm';

export default function Transactions() {
  // A leitura do SQLite é síncrona, então a lista já nasce carregada.
  const [transactions, setTransactions] = useState<Transaction[]>(() => getTransactions());
  const [modalVisible, setModalVisible] = useState(false);
  
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [category, setCategory] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'credit' | 'debit'>('debit');

  const loadTransactions = () => {
    setTransactions(getTransactions());
  };

  const handleAdd = () => {
    const parsedAmount = parseCurrency(amount);
    if (!description.trim() || parsedAmount === null || !category.trim()) {
      Alert.alert('Erro', 'Preencha todos os campos e um valor maior que zero (ex: 150,50).');
      return;
    }

    addTransaction({
      description: description.trim(),
      amount: parsedAmount,
      type,
      category: category.trim(),
      paymentMethod: type === 'expense' ? paymentMethod : undefined,
      date: new Date().toISOString(),
    });

    setDescription('');
    setAmount('');
    setCategory('');
    setPaymentMethod('debit');
    setModalVisible(false);
    
    loadTransactions();
  };

  const handleDelete = (item: Transaction) => {
    confirmDelete(`"${item.description}"`, () => {
      deleteTransaction(item.id!);
      loadTransactions();
    });
  };

  const renderItem = ({ item }: { item: Transaction }) => {
    const isIncome = item.type === 'income';
    const iconName = isIncome ? 'attach-money' : (item.paymentMethod === 'credit' ? 'credit-card' : 'account-balance-wallet');
    const iconColor = isIncome ? '#2e7d32' : (item.paymentMethod === 'credit' ? '#f57c00' : '#c62828');

    return (
      <View style={styles.card}>
        <View style={[styles.iconContainer, { backgroundColor: isIncome ? '#e8f5e9' : '#ffebee' }]}>
          <MaterialIcons name={iconName as any} size={24} color={iconColor} />
        </View>
        <View style={styles.cardContent}>
          <Text style={styles.description}>{item.description}</Text>
          <View style={styles.row}>
            <Text style={styles.category}>{item.category}</Text>
            {!isIncome && (
              <View style={[styles.badge, { backgroundColor: item.paymentMethod === 'credit' ? '#fff3e0' : '#eceff1' }]}>
                <Text style={[styles.badgeText, { color: item.paymentMethod === 'credit' ? '#e65100' : '#546e7a' }]}>
                  {item.paymentMethod === 'credit' ? 'Crédito' : 'À Vista'}
                </Text>
              </View>
            )}
          </View>
        </View>
        <View style={styles.cardRight}>
          <Text style={[styles.amount, { color: isIncome ? '#2e7d32' : '#c62828' }]}>
            {isIncome ? '+' : '-'} {formatCurrency(item.amount)}
          </Text>
          <TouchableOpacity onPress={() => handleDelete(item)} style={styles.deleteBtn} hitSlop={12} accessibilityLabel={`Excluir ${item.description}`}>
            <MaterialIcons name="delete-outline" size={20} color="#999" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={transactions}
        keyExtractor={item => item.id!.toString()}
        renderItem={renderItem}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialIcons name="receipt-long" size={60} color="#ccc" />
            <Text style={styles.empty}>Você ainda não possui transações.</Text>
            <Text style={styles.emptySub}>Toque no botão abaixo para adicionar.</Text>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 100, paddingTop: 12 }}
      />

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <MaterialIcons name="add" size={32} color="#fff" />
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nova Transação</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <MaterialIcons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.typeSelector}>
              <TouchableOpacity 
                style={[styles.typeButton, styles.typeButtonLeft, type === 'expense' && styles.typeSelectedExpense]} 
                onPress={() => setType('expense')}
              >
                <Text style={type === 'expense' ? styles.typeTextSelected : styles.typeText}>Despesa</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.typeButton, styles.typeButtonRight, type === 'income' && styles.typeSelectedIncome]} 
                onPress={() => setType('income')}
              >
                <Text style={type === 'income' ? styles.typeTextSelected : styles.typeText}>Receita</Text>
              </TouchableOpacity>
            </View>

            {type === 'expense' && (
              <View style={styles.paymentSelector}>
                <TouchableOpacity 
                  style={[styles.paymentBtn, paymentMethod === 'debit' && styles.paymentBtnSelected]} 
                  onPress={() => setPaymentMethod('debit')}
                >
                  <MaterialIcons name="account-balance-wallet" size={16} color={paymentMethod === 'debit' ? '#fff' : '#666'} />
                  <Text style={paymentMethod === 'debit' ? styles.paymentTextSelected : styles.paymentText}>À Vista / Pix</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.paymentBtn, paymentMethod === 'credit' && styles.paymentBtnSelectedOrange]} 
                  onPress={() => setPaymentMethod('credit')}
                >
                  <MaterialIcons name="credit-card" size={16} color={paymentMethod === 'credit' ? '#fff' : '#666'} />
                  <Text style={paymentMethod === 'credit' ? styles.paymentTextSelected : styles.paymentText}>Cartão Crédito</Text>
                </TouchableOpacity>
              </View>
            )}

            <TextInput
              style={styles.input}
              placeholder="Valor (ex: 150,50)"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              placeholderTextColor="#999"
            />
            <TextInput
              style={styles.input}
              placeholder="Descrição (ex: Mercado)"
              value={description}
              onChangeText={setDescription}
              placeholderTextColor="#999"
            />
            <TextInput
              style={styles.input}
              placeholder="Categoria (ex: Alimentação)"
              value={category}
              onChangeText={setCategory}
              placeholderTextColor="#999"
            />

            <TouchableOpacity style={styles.saveButton} onPress={handleAdd}>
              <Text style={styles.saveButtonText}>Adicionar</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f2f5' },
  
  card: { backgroundColor: '#fff', flexDirection: 'row', padding: 16, marginHorizontal: 16, marginBottom: 12, borderRadius: 16, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, alignItems: 'center' },
  iconContainer: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  cardContent: { flex: 1 },
  description: { fontSize: 16, fontWeight: '600', color: '#2c3e50', marginBottom: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  category: { fontSize: 13, color: '#7f8c8d' },
  badge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  badgeText: { fontSize: 10, fontWeight: 'bold' },
  
  cardRight: { alignItems: 'flex-end', justifyContent: 'center' },
  amount: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  deleteBtn: { padding: 4 },
  
  emptyContainer: { alignItems: 'center', marginTop: 100 },
  empty: { textAlign: 'center', color: '#555', fontSize: 16, fontWeight: '600', marginTop: 16 },
  emptySub: { color: '#888', marginTop: 8 },
  
  fab: { position: 'absolute', bottom: 20, right: 20, backgroundColor: '#2e7d32', width: 64, height: 64, borderRadius: 32, justifyContent: 'center', alignItems: 'center', elevation: 6, shadowColor: '#2e7d32', shadowOpacity: 0.4, shadowOffset: { width: 0, height: 4 } },
  
  modalContainer: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
  modalContent: { backgroundColor: '#fff', padding: 24, borderTopLeftRadius: 30, borderTopRightRadius: 30 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontSize: 22, fontWeight: 'bold', color: '#333' },
  
  typeSelector: { flexDirection: 'row', marginBottom: 16 },
  typeButton: { flex: 1, padding: 14, borderWidth: 1, borderColor: '#e0e0e0', alignItems: 'center', backgroundColor: '#fafafa' },
  typeButtonLeft: { borderTopLeftRadius: 12, borderBottomLeftRadius: 12, borderRightWidth: 0 },
  typeButtonRight: { borderTopRightRadius: 12, borderBottomRightRadius: 12 },
  typeSelectedIncome: { backgroundColor: '#e8f5e9', borderColor: '#2e7d32', borderWidth: 1.5, zIndex: 1 },
  typeSelectedExpense: { backgroundColor: '#ffebee', borderColor: '#c62828', borderWidth: 1.5, zIndex: 1 },
  typeText: { color: '#888', fontSize: 15, fontWeight: '600' },
  typeTextSelected: { fontWeight: 'bold', color: '#333', fontSize: 15 },
  
  paymentSelector: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  paymentBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 12, borderRadius: 10, backgroundColor: '#f5f5f5', borderWidth: 1, borderColor: '#eee' },
  paymentBtnSelected: { backgroundColor: '#546e7a', borderColor: '#546e7a' },
  paymentBtnSelectedOrange: { backgroundColor: '#f57c00', borderColor: '#f57c00' },
  paymentText: { color: '#666', fontSize: 14, fontWeight: '500' },
  paymentTextSelected: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  
  input: { borderWidth: 1, borderColor: '#e0e0e0', borderRadius: 12, padding: 16, marginBottom: 12, fontSize: 16, backgroundColor: '#fafafa', color: '#333' },
  
  saveButton: { backgroundColor: '#2e7d32', padding: 18, borderRadius: 12, alignItems: 'center', marginTop: 12, marginBottom: 20 },
  saveButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});
