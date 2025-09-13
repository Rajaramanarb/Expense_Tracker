import { NextResponse } from 'next/server';

import { auth } from '@/auth';
import Balance from '@/database/balance.model';
import Transaction from '@/database/transaction.model';

interface TransactionData {
  date?: string;
  remarks?: string;
  amount?: string;
  type?: 'debit' | 'credit';
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { message } = await request.json();

    // Get user's transactions and balance
    const transactions = await Transaction.find({
      createdBy: session.user.id,
      isActive: true,
    }).sort({ date: -1 });

    const balance = await Balance.findOne({ userId: session.user.id });

    // Check if message is about adding a transaction
    const addTransactionIntent =
      message.toLowerCase().includes('add') ||
      message.toLowerCase().includes('create') ||
      message.toLowerCase().includes('new transaction');

    if (addTransactionIntent) {
      // Parse potential transaction data from message
      const transactionData: TransactionData = {};

      // Try to extract date (dd/mm/yyyy format)
      const dateMatch = message.match(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/);
      if (dateMatch) {
        const [, day, month, year] = dateMatch;
        transactionData.date = `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`;
      }

      // Try to extract amount with ₹ symbol
      const amountMatch = message.match(
        /(?:₹\s*(\d+)|credit:\s*(\d+)|debit:\s*(\d+)|(?:of|with)\s+(\d+))/i
      );
      if (amountMatch) {
        const amount =
          amountMatch[1] || amountMatch[2] || amountMatch[3] || amountMatch[4];
        transactionData.amount = amount;

        if (
          message.toLowerCase().includes('credit') ||
          message.toLowerCase().includes('salary') ||
          message.toLowerCase().includes('income')
        ) {
          transactionData.type = 'credit';
        } else {
          transactionData.type = 'debit'; // Default to debit if not specified
        }
      }

      // Try to extract remarks
      const remarksMatch = message.match(
        /remarks:\s*([^,]+)|for\s+([^,₹]+)|(?:with|of)\s+(\w+)\s+of/i
      );
      if (remarksMatch) {
        transactionData.remarks = (
          remarksMatch[1] ||
          remarksMatch[2] ||
          remarksMatch[3] ||
          'salary'
        ).trim();
      }

      // Check for missing required fields
      const missingFields = [];
      if (!transactionData.date)
        missingFields.push('date (in dd/mm/yyyy format)');
      if (!transactionData.remarks) missingFields.push('remarks');
      if (!transactionData.amount) missingFields.push('amount');

      if (missingFields.length > 0) {
        return NextResponse.json({
          message: `To add a transaction, I need the following information:\n${missingFields.join('\n')}\n\nPlease provide the missing details.`,
        });
      }

      try {
        const amount = Number(transactionData.amount);
        const balanceChange =
          transactionData.type === 'credit' ? amount : -amount;
        const newBalance = (balance?.accountBalance || 0) + balanceChange;

        // Update balance
        await Balance.findOneAndUpdate(
          { userId: session.user.id },
          {
            $inc: {
              totalCredit: transactionData.type === 'credit' ? amount : 0,
              totalDebit: transactionData.type === 'debit' ? amount : 0,
              accountBalance: balanceChange,
            },
          },
          { upsert: true }
        );

        // Create transaction
        await Transaction.create({
          date: new Date(transactionData.date.split('/').reverse().join('-')),
          transactionRemarks: transactionData.remarks,
          amount,
          type: transactionData.type,
          balance: newBalance,
          createdBy: session.user.id,
        });

        return NextResponse.json({
          message: `Transaction added successfully!\n\nDetails:\nDate: ${transactionData.date}\nRemarks: ${transactionData.remarks}\n${transactionData.type === 'debit' ? `Debit: ₹${amount}` : `Credit: ₹${amount}`}`,
        });
      } catch (err) {
        console.error('Transaction error:', err);
        return NextResponse.json({
          message:
            "Sorry, I couldn't add the transaction. Please try again or add it manually.",
        });
      }
    }

    // Regular chat response for non-transaction queries
    // Calculate account summary from MongoDB data
    const totalCredit = balance?.totalCredit || 0;
    const totalDebit = balance?.totalDebit || 0;
    const currentBalance = balance?.accountBalance || 0;

    // Find highest expense
    const highestExpenseTransaction = await Transaction.findOne({
      createdBy: session.user.id,
      type: 'debit',
      isActive: true,
    }).sort({ amount: -1 });

    const highestExpenseDetails = highestExpenseTransaction
      ? `${new Date(highestExpenseTransaction.date).toLocaleDateString('en-GB')} - ${highestExpenseTransaction.transactionRemarks} - ₹${highestExpenseTransaction.amount}`
      : 'No expenses yet';

    // Get recent transactions
    const recentTransactions = transactions
      .slice(0, 10)
      .map(
        (tx) =>
          `${new Date(tx.date).toLocaleDateString('en-GB')} - ${tx.transactionRemarks} - ${tx.type === 'debit' ? 'Debit' : 'Credit'}: ₹${tx.amount}`
      )
      .join('\n');

    // Create a context with financial data
    const context = `
Current account information:
- Total Balance: ₹${currentBalance}
- Total Credits: ₹${totalCredit}
- Total Debits: ₹${totalDebit}
- Highest Expense: ${highestExpenseDetails}

Number of transactions: ${transactions.length}

Recent Transactions:
${recentTransactions}

Transaction History (Format: Date - Description - Type - Amount):
${transactions
  .map(
    (tx) =>
      `${new Date(tx.date).toLocaleDateString('en-GB')} - ${tx.transactionRemarks} - ${tx.type === 'debit' ? 'Debit' : 'Credit'}: ₹${tx.amount}`
  )
  .join('\n')}

Use this information to answer user queries about their finances. When mentioning amounts, always include the ₹ symbol.
`;

    const response = await fetch(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            {
              role: 'system',
              content: 'Your helpful expense tracking assistant.',
            },
            {
              role: 'system',
              content: context,
            },
            {
              role: 'user',
              content: message,
            },
          ],
        }),
      }
    );

    const data = await response.json();

    return NextResponse.json({
      message: data.choices[0].message.content,
    });
  } catch (error) {
    console.error('Chat error:', error);
    return NextResponse.json(
      { error: 'Failed to process chat message' },
      { status: 500 }
    );
  }
}
