import {
Entity,
PrimaryGeneratedColumn,
Column,
OneToMany,
CreateDateColumn,
UpdateDateColumn,
DeleteDateColumn,
ManyToMany,
JoinTable,
OneToOne,
JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Ward } from './ward.entity';

@Entity('teams')
export class Team {
@PrimaryGeneratedColumn('uuid')
id: string;

@Column({ unique: true })
name: string;


@OneToMany(() => User, (user) => user.ward)
patients: User[];


@ManyToMany(() => User, user => user.teams)
@JoinTable()
users: User[];

  @OneToOne(() => Ward, (ward) => ward.team, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn()
  ward: Ward;


@CreateDateColumn({
name: 'created_at',
})
createdAt: Date;

@UpdateDateColumn({
name: 'updated_at',
})
updatedAt: Date;

@DeleteDateColumn({ name: 'deleted_at', nullable: true })
deletedAt: Date;
}


