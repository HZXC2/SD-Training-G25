import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('members')
export class Member {
  @PrimaryColumn('varchar', { length: 36 })
  id!: string;

  @Column('varchar', { length: 11, unique: true })
  phone!: string;

  @Column('varchar', { length: 128 })
  passwordSalt!: string;

  @Column('varchar', { length: 128 })
  passwordHash!: string;
}
