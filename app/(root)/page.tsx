import { isWithinInterval } from 'date-fns';

import { auth } from '@/auth';
import { ExpenseForm } from '@/components/ExpenseForm';
import MonthSelector from '@/components/MonthSelector';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Toaster } from '@/components/ui/toaster';
import Transaction from '@/database/transaction.model';

// Add SearchParamsProps type
type SearchParamsProps = {
  searchParams: {
    query?: string;
    from?: string;
    to?: string;
  };
};

const Home = async ({ searchParams }: SearchParamsProps) => {
  const session = await auth();
  if (!session?.user?.id) {
    return <div>Please login to view transactions</div>;
  }

  const { query, from, to } = searchParams;

  // Get user's transactions ordered by createdAt
  const transactions = await Transaction.find({
    createdBy: session.user.id,
    isActive: true,
  }).sort({ createdAt: -1 });

  // Get unique months from transactions for the MonthSelector
  const months = [
    ...new Set(
      transactions.map((t) => {
        const date = new Date(t.date);
        return `${date.getMonth() + 1}/${date.getFullYear()}`;
      })
    ),
  ];

  const currentMonth = months[0] || '';

  // Filter transactions based on date range and search query
  const filteredTransactions = transactions.filter((transaction) => {
    let matchesDateRange = true;
    let matchesSearch = true;

    // Date range filtering
    if (from && to) {
      const fromDate = new Date(from.split('/').reverse().join('-'));
      const toDate = new Date(to.split('/').reverse().join('-'));
      const transactionDate = new Date(transaction.date);

      matchesDateRange = isWithinInterval(transactionDate, {
        start: fromDate,
        end: toDate,
      });
    }

    // Search query filtering
    if (query) {
      matchesSearch = transaction.transactionRemarks
        .toLowerCase()
        .includes(query.toLowerCase());
    }

    return matchesDateRange && matchesSearch;
  });

  return (
    <div className='p-4'>
      <div className='mb-4 flex items-center justify-between'>
        <div className='flex items-center gap-4'>
          <MonthSelector months={months} currentMonth={currentMonth} />
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>Add New Entry</Button>
          </DialogTrigger>
          <DialogContent className='sm:max-w-[425px]'>
            <DialogHeader>
              <DialogTitle>Add New Entry</DialogTitle>
              <DialogDescription>
                Enter the details for the new transaction.
              </DialogDescription>
            </DialogHeader>
            <ExpenseForm />
          </DialogContent>
        </Dialog>
      </div>

      <Table>
        <TableCaption>Transaction History</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead className='w-[100px]'>Date</TableHead>
            <TableHead>Transaction Remarks</TableHead>
            <TableHead>Debit</TableHead>
            <TableHead>Credit</TableHead>
            <TableHead>Balance</TableHead>
            <TableHead>Bills</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredTransactions.map((transaction) => (
            <TableRow key={transaction._id.toString()}>
              <TableCell className='font-medium'>
                {new Date(transaction.date).toLocaleDateString('en-GB')}
              </TableCell>
              <TableCell>{transaction.transactionRemarks}</TableCell>
              <TableCell>
                {transaction.type === 'debit'
                  ? `₹${transaction.amount.toFixed(2)}`
                  : ''}
              </TableCell>
              <TableCell>
                {transaction.type === 'credit'
                  ? `₹${transaction.amount.toFixed(2)}`
                  : ''}
              </TableCell>
              <TableCell>₹{transaction.balance.toFixed(2)}</TableCell>
              <TableCell>{transaction.bills || '-'}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Toaster />
    </div>
  );
};

export default Home;
