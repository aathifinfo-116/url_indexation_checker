import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, Timestamp, UpdateDateColumn } from "typeorm";

@Entity()
export class UrlIndexationRecord {
    @PrimaryGeneratedColumn()
    id: number;
    
    @Column({
        type: 'varchar',
        length: 2048,
    })
    url: string;

    @Column({
        name: 'indexation_details',
        type: 'text',
        nullable: true,
    })  
    indexationDetails: string;

    @Column({
        name: 'is_indexed',
        type: 'boolean',
        default: false,
        nullable: false,
    })
    isIndexed: boolean;

    @Column({
        type: 'varchar',
        length: 50,
        nullable: false,
        default: 'PENDING',
    })  
    status: string;

    @CreateDateColumn({
         name: 'created_at',
         type: 'timestamptz',
         default: () => 'CURRENT_TIMESTAMP',
         onUpdate: 'CURRENT_TIMESTAMP',    
    })
    createdAt: Date;

    @UpdateDateColumn({
         name: 'updated_at',
         type: 'timestamptz',
         default: () => 'CURRENT_TIMESTAMP',    
         onUpdate: 'CURRENT_TIMESTAMP',
    })
    updatedAt: Date;
    
}