
export enum BudgetCategory {
    Groceries = 'Groceries',
    Dining = 'Dining',
    Transport = 'Transport',
    Utilities = 'Utilities',
    Entertainment = 'Entertainment',
    Shopping = 'Shopping',
    Other = 'Other',
}

export interface BudgetItem {
    category: BudgetCategory;
    limit: number;
}

export interface ReceiptItem {
    name: string;
    price: number;
    category: BudgetCategory;
}

export interface AnalysisResult {
    items: ReceiptItem[];
    totalSpent: number;
}

export interface SpendingByCategory {
    category: BudgetCategory;
    spent: number;
    limit: number;
}

export enum ChatMessageSender {
    User = 'user',
    Bot = 'bot',
}

export interface ChatMessage {
    sender: ChatMessageSender;
    text: string;
}
