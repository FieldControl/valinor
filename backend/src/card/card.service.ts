import { Injectable } from '@nestjs/common';
import { Card } from './card.model';

@Injectable()
export class CardService {
  private cards: Card[] = [];

  findAll(): Card[] {
    return this.cards;
  }

  create(title: string, description: string, columnId: string): Card {
    const newCard: Card = {
      id: crypto.randomUUID(),
      title,
      description,
      columnId,
    };

    this.cards.push(newCard);
    return newCard;
  }
  delete(id: string): boolean {
  const index = this.cards.findIndex(card => card.id === id);
  if (index === -1) return false;

  this.cards.splice(index, 1);
  return true;
  }
  update(id: string, title: string): Card | null {
  const card = this.cards.find(c => c.id === id);
  if (!card) return null;

  card.title = title;
  return card;
  }
  move(cardId: string, columnId: string) {
  const card = this.cards.find(c => c.id === cardId);
  if (!card) return null;

  card.columnId = columnId;
  return card;
  }
}