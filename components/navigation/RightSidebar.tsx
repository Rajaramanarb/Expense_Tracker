import { endOfMonth, format, startOfMonth, subMonths } from 'date-fns';

import { auth } from '@/auth';
import Balance from '@/database/balance.model';
import Transaction from '@/database/transaction.model';

import { ExpenseChart } from '../ExpenseChart';

const RightSidebar = async () => {
  const session = await auth();
  if (!session?.user?.id) return null;

  // Get user's balance
  const balance = await Balance.findOne({ userId: session.user.id });

  // Get user's transactions
  const transactions = await Transaction.find({
    createdBy: session.user.id,
    isActive: true,
  });

  // Process data for the last 3 months
  const today = new Date();
  const last3Months = Array.from({ length: 3 }, (_, i) => {
    const date = subMonths(today, i);
    const monthStart = startOfMonth(date);
    const monthEnd = endOfMonth(date);

    const monthTransactions = transactions.filter((tx) => {
      const txDate = new Date(tx.date);
      return txDate >= monthStart && txDate <= monthEnd;
    });

    const monthlyTotals = monthTransactions.reduce(
      (acc, tx) => {
        if (tx.type === 'credit') {
          acc.credit += tx.amount;
        } else {
          acc.debit += tx.amount;
        }
        return acc;
      },
      { credit: 0, debit: 0 }
    );

    return {
      month: format(date, 'MMMM'),
      ...monthlyTotals,
    };
  }).reverse();

  // Calculate trend
  const currentMonth = last3Months[2];
  const previousMonth = last3Months[1];

  let trendPercentage = 0;
  const currentNet = currentMonth.credit - currentMonth.debit;
  const previousNet = previousMonth.credit - previousMonth.debit;

  if (previousNet !== 0) {
    trendPercentage = Math.abs(
      ((currentNet - previousNet) / previousNet) * 100
    );
  }

  const trend = {
    percentage: Number(trendPercentage.toFixed(1)),
    isUp: currentNet > previousNet,
  };

  // Prepare account summary data
  const summaryData = [
    {
      label: 'Total Debit',
      value: balance?.totalDebit.toFixed(2) || '0.00',
    },
    {
      label: 'Total Credit',
      value: balance?.totalCredit.toFixed(2) || '0.00',
    },
    {
      label: 'Balance',
      value: balance?.accountBalance.toFixed(2) || '0.00',
    },
  ];

  return (
    <section className='custom-scrollbar background-light900_dark200 light-border sticky right-0 top-0 flex h-screen w-[320px] flex-col gap-6 overflow-y-auto border-l p-6 pt-28 shadow-light-300 dark:shadow-none max-xl:hidden'>
      <div>
        <h3 className='h3-bold text-dark200_light800'>Account Summary</h3>
        <div className='mt-3 flex w-full flex-col gap-[30px]'>
          {summaryData.map((item, index) => (
            <div
              key={item.label}
              className='flex items-center justify-between rounded-lg bg-light-800 p-3 dark:bg-dark-300'
            >
              <span className='text-dark500_light700 font-medium'>
                {item.label}
              </span>
              <span
                className={`font-bold ${
                  index === 2 ? 'text-green-500' : 'text-dark500_light700'
                }`}
              >
                ₹{item.value}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div>
        <ExpenseChart data={last3Months} trend={trend} />
      </div>
    </section>
  );
};

export default RightSidebar;
