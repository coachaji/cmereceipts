
import { BudgetItem, BudgetCategory } from './types';

export const BUDGET: BudgetItem[] = [
    { category: BudgetCategory.Groceries, limit: 300 },
    { category: BudgetCategory.Dining, limit: 150 },
    { category: BudgetCategory.Transport, limit: 100 },
    { category: BudgetCategory.Utilities, limit: 200 },
    { category: BudgetCategory.Entertainment, limit: 100 },
    { category: BudgetCategory.Shopping, limit: 250 },
    { category: BudgetCategory.Other, limit: 50 },
];
