import { Field, ObjectType, ID } from '@nestjs/graphql';

@ObjectType()
export class Card {
  @Field(() => ID)
  id!: string;

  @Field()
  title!: string;

  @Field()
  description!: string;

  @Field()
  columnId!: string;
}