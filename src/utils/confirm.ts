import { Alert } from 'react-native';

/** Pede confirmação antes de excluir, já que a exclusão no SQLite não pode ser desfeita. */
export function confirmDelete(what: string, onConfirm: () => void) {
  Alert.alert('Excluir', `Tem certeza que deseja excluir ${what}? Essa ação não pode ser desfeita.`, [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Excluir', style: 'destructive', onPress: onConfirm },
  ]);
}
