import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
} from 'typeorm';
import { ColumnEntity } from './column.entity';

/**
 * Entidade de Cartão (Card)
 * Representa um cartão dentro de uma coluna
 * Pode ser movido entre colunas para representar progresso
 */
@Entity('cards')
export class CardEntity {
  // Identificador único do cartão
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Título do cartão
  @Column()
  title: string;

  // Descrição opcional do cartão
  @Column({ nullable: true })
  description?: string;

  // Ordem de exibição do cartão dentro da coluna
  @Column({ default: 0 })
  order: number;

  // Relação muitos-para-um com Coluna
  // onDelete: CASCADE -> ao deletar a coluna, deleta também os cartões
  @ManyToOne(() => ColumnEntity, (column) => column.cards, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'columnId' })
  column: ColumnEntity;

  // ID da coluna ao qual este cartão pertence
  @Column()
  columnId: string;

  // Data de criação (preenchida automaticamente)
  @CreateDateColumn()
  createdAt: Date;

  // Data da última atualização (preenchida automaticamente)
  @UpdateDateColumn()
  updatedAt: Date;
}
