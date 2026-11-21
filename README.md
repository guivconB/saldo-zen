<div align="center">
  <img src="./assets/images/icon.jpg" alt="SaldoZen Logo" width="120" style="border-radius: 20px"/>
  <h1>SaldoZen</h1>
  <p><strong>Seu controle financeiro pessoal, totalmente offline e na palma da sua mão.</strong></p>
</div>

---

## 📌 Sobre o Projeto

O **SaldoZen** é um aplicativo mobile focado em simplicidade e privacidade para gerenciamento de finanças pessoais. Diferente dos aplicativos comerciais, todos os seus dados ficam armazenados **100% localmente no seu dispositivo**, sem nenhum envio para servidores de terceiros ou assinaturas.

## ✨ Funcionalidades Principais

- **📊 Dashboard Dinâmico:** Visão rápida do saldo disponível, total investido e um gráfico de pizza para visualizar suas despesas por categoria.
- **💸 Gestão de Transações:** Cadastre receitas e despesas facilmente, com suporte a categorização e identificação do método de pagamento (Cartão de Crédito ou À Vista/Pix).
- **📈 Investimentos:** Área dedicada para acompanhar o seu patrimônio crescendo, separando por classes de ativos (Tesouro Direto, Ações, FIIs, Cripto).
- **🎯 Metas e Orçamentos:** Defina tetos de gastos mensais por categoria e acompanhe uma barra de progresso para não estourar o orçamento.
- **💾 Exportação de Dados:** Um clique para fazer backup de todas as suas transações em formato `.csv` e exportá-las para seu email ou WhatsApp.
- **🔐 Privacidade Garantida:** Os dados não saem do seu celular graças à arquitetura de banco de dados offline (SQLite).

## 🛠 Tecnologias Utilizadas

- **[React Native](https://reactnative.dev/)** / **[Expo](https://expo.dev/)** - Framework Mobile
- **[Expo Router](https://docs.expo.dev/router/introduction/)** - Navegação baseada em arquivos
- **[SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/)** - Banco de dados nativo
- **[React Native Chart Kit](https://www.npmjs.com/package/react-native-chart-kit)** - Visualização de dados
- **Expo File System & Sharing** - Backup de dados

## 🚀 Como rodar localmente

### Pré-requisitos
- [Node.js](https://nodejs.org/) instalado.
- App **Expo Go** instalado no seu celular (Android ou iOS).

### Passos
1. Clone este repositório:
   ```bash
   git clone https://github.com/guivconB/minhas-financas.git
   ```
2. Entre na pasta do projeto:
   ```bash
   cd minhas-financas
   ```
3. Instale as dependências:
   ```bash
   npm install
   ```
4. Inicie o servidor:
   ```bash
   npm start
   ```
5. Escaneie o QR Code que aparecerá no terminal usando a câmera (iOS) ou o Expo Go (Android).

## 📦 Como gerar o APK (Android)

Para construir o aplicativo instalável e enviá-lo diretamente para seu celular sem depender do Expo Go:

1. Instale o EAS CLI:
   ```bash
   npm install -g eas-cli
   ```
2. Faça o login na sua conta Expo (crie uma gratuitamente se necessário):
   ```bash
   eas login
   ```
3. Inicie o build na nuvem do Expo (adicione `--local` para buildar na sua máquina):
   ```bash
   eas build -p android --profile preview
   ```
4. Ao fim do processo, escaneie o código gerado para instalar o `.apk` no seu celular.

---
*Feito com foco no minimalismo e liberdade financeira.* 💡
