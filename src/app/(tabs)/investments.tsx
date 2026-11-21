import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, TextInput, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { getInvestments, addInvestment, deleteInvestment, Investment } from '../../database/database';
import { formatCurrency, parseCurrency } from '../../utils/money';
import { confirmDelete } from '../../utils/confirm';

export default function Investments() {
  // A leitura do SQLite é síncrona, então a lista já nasce carregada.
  const [investments, setInvestments] = useState<Investment[]>(() => getInvestments());
  const [modalVisible, setModalVisible] = useState(false);
  
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Outros');

  const loadInvestments = () => {
    setInvestments(getInvestments());
  };

  const handleAdd = () => {
    const parsedAmount = parseCurrency(amount);
    if (!name.trim() || parsedAmount === null || !category) {
      Alert.alert('Erro', 'Preencha o nome e um valor maior que zero (ex: 1.500,00).');
      return;
    }

    addInvestment({
      name: name.trim(),
      amount: parsedAmount,
      category,
      date: new Date().toISOString(),
    });

    setName('');
    setAmount('');
    setCategory('Outros');
    setModalVisible(false);
    
    loadInvestments();
  };

  const handleDelete = (item: Investment) => {
    confirmDelete(`"${item.name}"`, () => {
      deleteInvestment(item.id!);
      loadInvestments();
    });
  };

  const categories = ['Tesouro Direto', 'Ações', 'FIIs', 'Cripto', 'Outros'];

  const getIconForCategory = (cat: string) => {
    switch (cat) {
      case 'Tesouro Direto': return 'account-balance';
      case 'Ações': return 'show-chart';
      case 'FIIs': return 'location-city';
      case 'Cripto': return 'currency-bitcoin';
      default: return 'monetization-on';
    }
  };

  const renderItem = ({ item }: { item: Investment }) => (
    <View style={styles.card}>
      <View style={styles.iconContainer}>
        <MaterialIcons name={getIconForCategory(item.category) as any} size={26} color="#1565c0" />
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.category}>{item.category}</Text>
      </View>
      <View style={styles.cardRight}>
        <Text style={styles.amount}>{formatCurrency(item.amount)}</Text>
        <TouchableOpacity onPress={() => handleDelete(item)} style={styles.deleteBtn} hitSlop={12} accessibilityLabel={`Excluir ${item.name}`}>
          <MaterialIcons name="delete-outline" size={20} color="#999" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={investments}
        keyExtractor={item => item.id!.toString()}
        renderItem={renderItem}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialIcons name="savings" size={60} color="#ccc" />
            <Text style={styles.empty}>Nenhum investimento cadastrado.</Text>
            <Text style={styles.emptySub}>Comece a construir seu patrimônio!</Text>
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
              <Text style={styles.modalTitle}>Novo Investimento</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <MaterialIcons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            
            <TextInput
              style={styles.input}
              placeholder="Nome (ex: Tesouro Selic 2029)"
              value={name}
              onChangeText={setName}
              placeholderTextColor="#999"
            />
            <TextInput
              style={styles.input}
              placeholder="Valor (ex: 500.00)"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              placeholderTextColor="#999"
            />
            
            <Text style={styles.label}>Categoria:</Text>
            <View style={styles.categoriesContainer}>
              {categories.map(cat => (
                <TouchableOpacity 
                  key={cat} 
                  style={[styles.catBadge, category === cat && styles.catBadgeSelected]}
                  onPress={() => setCategory(cat)}
                >
                  <MaterialIcons name={getIconForCategory(cat) as any} size={16} color={category === cat ? '#fff' : '#666'} />
                  <Text style={[styles.catText, category === cat && styles.catTextSelected]}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={styles.saveButton} onPress={handleAdd}>
              <Text style={styles.saveButtonText}>Adicionar Patrimônio</Text>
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
  iconContainer: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#e3f2fd', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  cardContent: { flex: 1 },
  name: { fontSize: 16, fontWeight: 'bold', color: '#2c3e50', marginBottom: 4 },
  category: { fontSize: 13, color: '#7f8c8d' },
  
  cardRight: { alignItems: 'flex-end', justifyContent: 'center' },
  amount: { fontSize: 16, fontWeight: 'bold', color: '#1565c0', marginBottom: 8 },
  deleteBtn: { padding: 4 },
  
  emptyContainer: { alignItems: 'center', marginTop: 100 },
  empty: { textAlign: 'center', color: '#555', fontSize: 16, fontWeight: '600', marginTop: 16 },
  emptySub: { color: '#888', marginTop: 8 },
  
  fab: { position: 'absolute', bottom: 20, right: 20, backgroundColor: '#1565c0', width: 64, height: 64, borderRadius: 32, justifyContent: 'center', alignItems: 'center', elevation: 6, shadowColor: '#1565c0', shadowOpacity: 0.4, shadowOffset: { width: 0, height: 4 } },
  
  modalContainer: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
  modalContent: { backgroundColor: '#fff', padding: 24, borderTopLeftRadius: 30, borderTopRightRadius: 30 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontSize: 22, fontWeight: 'bold', color: '#333' },
  
  input: { borderWidth: 1, borderColor: '#e0e0e0', borderRadius: 12, padding: 16, marginBottom: 16, fontSize: 16, backgroundColor: '#fafafa', color: '#333' },
  
  label: { fontSize: 15, fontWeight: '600', color: '#444', marginBottom: 12 },
  categoriesContainer: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 24, gap: 10 },
  catBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20, backgroundColor: '#f0f0f0', borderWidth: 1, borderColor: '#e0e0e0' },
  catBadgeSelected: { backgroundColor: '#1565c0', borderColor: '#1565c0' },
  catText: { color: '#555', fontSize: 14, fontWeight: '500' },
  catTextSelected: { color: '#fff', fontWeight: 'bold' },

  saveButton: { backgroundColor: '#1565c0', padding: 18, borderRadius: 12, alignItems: 'center', marginBottom: 10 },
  saveButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});
