import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Teacher {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ unique: true })
    email!: string;

    @Column()
    firstName!: string;

    @Column()
    lastName!: string;

    @Column()
    specialization!: string;

    @Column({ nullable: true })
    phoneNumber?: string;

    @Column({ default: () => 'CURRENT_TIMESTAMP' })
    hireDate!: Date;

    @Column({ default: 'active' })
    status!: string;

    @Column({ default: () => 'CURRENT_TIMESTAMP' })
    createdAt!: Date;

    @Column({ default: () => 'CURRENT_TIMESTAMP' })
    updatedAt!: Date;

    @Column({ nullable: true })
    deletedAt?: Date;
}