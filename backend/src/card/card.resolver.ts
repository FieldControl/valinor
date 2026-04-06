import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { Card } from './card.model';
import { CardService } from './card.service';

@Resolver(() => Card)
export class CardResolver {
  constructor(private readonly cardService: CardService) {}

  @Query(() => [Card])
  getCards(): Card[] {
    return this.cardService.findAll();
  }

  @Mutation(() => Card)
  createCard(
    @Args('title') title: string,
    @Args('description') description: string,
    @Args('columnId') columnId: string,
  ): Card {
    return this.cardService.create(title, description, columnId);
  }

  @Mutation(() => Boolean)
  deleteCard(
    @Args('id') id: string,
  ): boolean {
    return this.cardService.delete(id);
  }
  @Mutation(() => Card, { nullable: true })
updateCard(
  @Args('id') id: string,
  @Args('title') title: string,
): Card | null {
  return this.cardService.update(id, title);
  }
  @Mutation(() => Card, { nullable: true })
moveCard(
  @Args('cardId') cardId: string,
  @Args('columnId') columnId: string,
) {
  return this.cardService.move(cardId, columnId);
  }
}