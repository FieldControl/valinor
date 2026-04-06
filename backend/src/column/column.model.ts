import { Field, ObjectType, ID } from '@nestjs/graphql';
import { Card } from '../card/card.model';

@ObjectType()
export class Column {
  @Field(() => ID)
  id!: string;

  @Field()
  title!: string;

  @Field(() => [Card], { nullable: true })
  cards?: Card[];
}