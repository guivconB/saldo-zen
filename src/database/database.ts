import * as SQLite from 'expo-sqlite';

export const db = SQLite.openDatabaseSync('minhas-financas.db');

export function initDatabase() {
  db.execSync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      amount REAL NOT NULL,
      date TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      paymentMethod TEXT
    );

    CREATE TABLE IF NOT EXISTS investments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      amount REAL NOT NULL,
      date TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS budgets (
      category TEXT PRIMARY KEY,
      amount REAL NOT NULL
    );
  `);

  try {
    db.execSync('ALTER TABLE transactions ADD COLUMN paymentMethod TEXT DEFAULT "debit";');
  } catch {
    // A coluna já existe em bancos criados depois desta migração
  }
}

export interface Transaction {
  id?: number;
  type: 'income' | 'expense';
  amount: number;
  date: string;
  category: string;
  description: string;
  paymentMethod?: 'credit' | 'debit';
}

export function addTransaction(transaction: Transaction) {
  const statement = db.prepareSync(
    'INSERT INTO transactions (type, amount, date, category, description, paymentMethod) VALUES ($type, $amount, $date, $category, $description, $paymentMethod)'
  );
  statement.executeSync({
    $type: transaction.type,
    $amount: transaction.amount,
    $date: transaction.date,
    $category: transaction.category,
    $description: transaction.description,
    $paymentMethod: transaction.paymentMethod || 'debit'
  });
}

export function getTransactions(): Transaction[] {
  return db.getAllSync<Transaction>('SELECT * FROM transactions ORDER BY date DESC');
}

export function deleteTransaction(id: number) {
  const statement = db.prepareSync('DELETE FROM transactions WHERE id = $id');
  statement.executeSync({ $id: id });
}

export interface Investment {
  id?: number;
  name: string;
  category: string;
  amount: number;
  date: string;
}

export function addInvestment(investment: Investment) {
  const statement = db.prepareSync(
    'INSERT INTO investments (name, category, amount, date) VALUES ($name, $category, $amount, $date)'
  );
  statement.executeSync({
    $name: investment.name,
    $category: investment.category,
    $amount: investment.amount,
    $date: investment.date,
  });
}

export function getInvestments(): Investment[] {
  return db.getAllSync<Investment>('SELECT * FROM investments ORDER BY date DESC');
}

export function deleteInvestment(id: number) {
  const statement = db.prepareSync('DELETE FROM investments WHERE id = $id');
  statement.executeSync({ $id: id });
}

export interface Budget {
  category: string;
  amount: number;
}

export function setBudget(budget: Budget) {
  const statement = db.prepareSync(
    'INSERT OR REPLACE INTO budgets (category, amount) VALUES ($category, $amount)'
  );
  statement.executeSync({
    $category: budget.category,
    $amount: budget.amount,
  });
}

export function getBudgets(): Budget[] {
  return db.getAllSync<Budget>('SELECT * FROM budgets');
}

export function deleteBudget(category: string) {
  const statement = db.prepareSync('DELETE FROM budgets WHERE category = $category');
  statement.executeSync({ $category: category });
}
