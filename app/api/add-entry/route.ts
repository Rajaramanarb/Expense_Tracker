import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import Transaction from '@/database/transaction.model';
import Balance from '@/database/balance.model';

export async function POST(request: Request) {
  try {
    // Get authenticated user
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const date = formData.get('date') as string;

    // Validate date format
    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(date)) {
      return NextResponse.json(
        { error: 'Invalid date format. Use dd/mm/yyyy' },
        { status: 400 }
      );
    }

    const remarks = formData.get('remarks') as string;
    const amount = Number(formData.get('amount')) || 0;
    const type = formData.get('type') as 'debit' | 'credit';
    const bills = formData.get('bills') as string | null;

    // Calculate the effect on balance based on transaction type
    const balanceChange = type === 'credit' ? amount : -amount;

    // Get or create user's balance
    let balance = await Balance.findOne({ userId: session.user.id });
    if (!balance) {
      balance = await Balance.create({
        userId: session.user.id,
        totalCredit: 0,
        totalDebit: 0,
        accountBalance: 0,
      });
    }

    // Update balance
    const newBalance = balance.accountBalance + balanceChange;
    await Balance.findByIdAndUpdate(balance._id, {
      $inc: {
        totalCredit: type === 'credit' ? amount : 0,
        totalDebit: type === 'debit' ? amount : 0,
        accountBalance: balanceChange,
      },
    });

    // Create transaction
    await Transaction.create({
      date: new Date(date.split('/').reverse().join('-')), // Convert dd/mm/yyyy to yyyy-mm-dd
      transactionRemarks: remarks,
      amount,
      type,
      bills: bills || undefined,
      balance: newBalance,
      createdBy: session.user.id,
    });

    return NextResponse.redirect(new URL('/', request.url));
  } catch (error) {
    console.error('Error adding entry:', error);
    return NextResponse.json(
      { error: 'Failed to add entry' },
      { status: 500 }
    );
  }
}
