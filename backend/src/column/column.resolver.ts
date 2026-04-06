import { Resolver, Query, Mutation, Args, ResolveField, Parent } from '@nestjs/graphql';
import { Column } from './column.model';
import { ColumnService } from './column.service';
import { Card } from '../card/card.model';
import { CardService } from '../card/card.service';

@Resolver(() => Column)
export class ColumnResolver {
  constructor(
    private readonly columnService: ColumnService,
    private readonly cardService: CardService,
  ) {}

  @Query(() => [Column])
  getColumns(): Column[] {
    return this.columnService.findAll();
  }

  @Mutation(() => Column)
  createColumn(@Args('title') title: string): Column {
    return this.columnService.create(title);
  }

  @ResolveField(() => [Card])
  cards(@Parent() column: Column): Card[] {
    return this.cardService
      .findAll()
      .filter(card => card.columnId === column.id);
  }
  @Mutation(() => Boolean)
deleteColumn(@Args('id') id: string): boolean {
  return this.columnService.delete(id);
  }
  @Mutation(() => Column, { nullable: true })
updateColumn(
  @Args('id') id: string,
  @Args('title') title: string,
) {
  return this.columnService.update(id, title);
  }
}