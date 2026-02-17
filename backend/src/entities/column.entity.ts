import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
} from 'typeorm';
import { BoardEntity } from './board.entity';
import { CardEntity } from './card.entity';

/**
 * Entidade de Coluna (Column)
 * Representa uma coluna dentro de um board Kanban
 * Exemplo: To Do, In Progress, Done
 */
@Entity('columns')
export class ColumnEntity {
  // Identificador único da coluna
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Título da coluna
  @Column()
  title: string;

  // Ordem de exibição da coluna no board
  @Column({ default: 0 })
  order: number;

  // Relação muitos-para-um com Board
  // onDelete: CASCADE -> ao deletar o board, deleta também as colunas
  @ManyToOne(() => BoardEntity, (board) => board.columns, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'boardId' })
  board: BoardEntity;

  // ID do board ao qual esta coluna pertence
  @Column()
  boardId: string;

  // Relação um-para-muitos com Cartões
  // cascade: true -> ao deletar coluna, deleta todos os cartões
  // eager: true -> carrega os cartões automaticamente
  @OneToMany(() => CardEntity, (card) => card.column, {
    cascade: true,
    eager: true,
    onDelete: 'CASCADE',
  })
  cards: CardEntity[];

  // Data de criação (preenchida automaticamente)
  @CreateDateColumn()
  createdAt: Date;

  // Data da última atualização (preenchida automaticamente)
  @UpdateDateColumn()
  updatedAt: Date;
}
