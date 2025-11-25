import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('sync_logs')
export class SyncLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ default: false })
  success: boolean;

  @Column('timestamp', { nullable: true })
  lastProductUpdatedAt: Date | null;

  @Column({ nullable: true })
  totalFetched: number;

  @Column({ nullable: true })
  totalUpserted: number;

  @Column({ nullable: true })
  totalSkipped: number;

  @Column({ nullable: true })
  duration: number;

  @Column({ type: 'text', nullable: true })
  error: string;

  @Column({ type: 'text', nullable: true })
  errorMessage: string | null;

  @Column('timestamp')
  startedAt: Date;

  @Column('timestamp')
  completedAt: Date;

  @CreateDateColumn()
  createdAt: Date;
}
