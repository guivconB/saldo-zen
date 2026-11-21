import { Stack } from 'expo-router';
import { initDatabase } from '../database/database';

// Cria as tabelas antes de qualquer tela renderizar. Num useEffect daqui, a criação
// aconteceria depois dos efeitos das telas filhas, e a primeira abertura do app
// tentaria ler tabelas que ainda não existem.
initDatabase();

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}
