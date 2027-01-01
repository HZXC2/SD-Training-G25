import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('appointments')
export class Appointment {
  @PrimaryColumn('varchar', { length: 36 })
  id!: string;

  @Column('varchar', { length: 36 })
  memberId!: string;

  @Column('integer', { unique: true })
  submissionOrder!: number;

  @Column('varchar', { length: 35 })
  appointmentAt!: string;

  @Column('varchar', { length: 20 })
  status!: string;

  @Column('varchar', { length: 20 })
  serviceCode!: string;

  @Column('varchar', { length: 10 })
  species!: string;

  @Column('real')
  weightKg!: number;

  @Column('text')
  contraindications!: string;

  @Column('text')
  declaration!: string;

  @Column('simple-json')
  addonCodes!: string[];

  @Column('integer')
  basePriceCents!: number;

  @Column('integer')
  addonsPriceCents!: number;

  @Column('integer')
  totalCents!: number;

  @Column('boolean')
  discountApplied!: boolean;
}
