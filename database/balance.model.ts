import { model, models, Schema, Types } from 'mongoose';

export interface IBalance {
  userId: Types.ObjectId;
  totalCredit: number;
  totalDebit: number;
  accountBalance: number;
  isActive: boolean;
}

const BalanceSchema = new Schema<IBalance>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    totalCredit: { type: Number, default: 0 },
    totalDebit: { type: Number, default: 0 },
    accountBalance: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  }
);

const Balance = models?.Balance || model<IBalance>('Balance', BalanceSchema);

export default Balance;
