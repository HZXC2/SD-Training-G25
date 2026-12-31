import { DataSource } from 'typeorm';
import { Appointment } from '../entities/Appointment';
import { Member } from '../entities/Member';

export function createDataSource(database = ':memory:'): DataSource {
  return new DataSource({
    type: 'better-sqlite3',
    database,
    entities: [Member, Appointment],
    synchronize: true,
    dropSchema: false,
  });
}
