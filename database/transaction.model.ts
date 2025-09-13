import { model, models, Schema, Types } from 'mongoose';

export interface ITransaction {
  date: Date;
  transactionRemarks: string;
  amount: number;
  type: 'debit' | 'credit';
  bills?: string;
  balance: number;
  createdBy: Types.ObjectId;
  isActive: boolean;
}

const TransactionSchema = new Schema<ITransaction>(
  {
    date: { type: Date, required: true },
    transactionRemarks: { type: String, required: true },
    amount: { type: Number, required: true },
    type: { type: String, enum: ['debit', 'credit'], default: 'debit' },
    bills: { type: String, default: null },
    balance: { type: Number, required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  }
);

const Transaction =
  models?.Transaction || model<ITransaction>('Transaction', TransactionSchema);

export default Transaction;
