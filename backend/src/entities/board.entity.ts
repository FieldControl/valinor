import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ColumnEntity } from './column.entity';

/**
 * Entidade de Board (Quadro Kanban)
 * Representa um quadro que contém várias colunas e cartões
 */
@Entity('boards')
export class BoardEntity {
  // Identificador único do board
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Título do board
  @Column()
  title: string;

  // Descrição opcional do board
  @Column({ nullable: true })
  description?: string;

  // Relação um-para-muitos com colunas
  // cascade: true -> ao deletar board, deleta todas as colunas
  // eager: true -> carrega as colunas automaticamente ao buscar o board
  @OneToMany(() => ColumnEntity, (column) => column.board, {
    cascade: true,
    eager: true,
    onDelete: 'CASCADE',
  })
  columns: ColumnEntity[];

  // Data de criação (preenchida automaticamente)
  @CreateDateColumn()
  createdAt: Date;

  // Data da última atualização (preenchida automaticamente)
  @UpdateDateColumn()
  updatedAt: Date;
}
