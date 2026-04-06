import { Injectable } from '@angular/core';
import { ApolloClient, InMemoryCache, gql, HttpLink } from '@apollo/client/core';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private client;

  constructor() {
    const link = new HttpLink({ uri: 'http://localhost:3000/graphql' });

    this.client = new ApolloClient({
      link,
      cache: new InMemoryCache(),
    });
  }

  
  async getColumns() {
    const result = await this.client.query({
      query: gql`
        query {
          getColumns {
            id
            title
            cards {
              id   
              title
            }
          }
        }
      `,
    });

    return result.data;
  }

  
  async createCard(title: string, columnId: string) {
    const result = await this.client.mutate({
      mutation: gql`
        mutation CreateCard($title: String!, $columnId: String!) {
          createCard(
            title: $title,
            description: "Nova tarefa",
            columnId: $columnId
          ) {
            id
          }
        }
      `,
      variables: {
        title,
        columnId,
      },
    });

    return result.data;
  }

  
  async createColumn(title: string) {
    const result = await this.client.mutate({
      mutation: gql`
        mutation CreateColumn($title: String!) {
          createColumn(title: $title) {
            id
          }
        }
      `,
      variables: {
        title,
      },
    });

    return result.data;
  }

  
  async deleteCard(id: string) {
    const result = await this.client.mutate({
      mutation: gql`
        mutation DeleteCard($id: String!) {
          deleteCard(id: $id)
        }
      `,
      variables: {
        id,
      },
    });

    return result.data;
  }
  async deleteColumn(id: string) {
  const result = await this.client.mutate({
    mutation: gql`
      mutation DeleteColumn($id: String!) {
        deleteColumn(id: $id)
      }
    `,
    variables: { id },
  });

  return result.data;
  }
  async updateCard(id: string, title: string) {
  const result = await this.client.mutate({
    mutation: gql`
      mutation UpdateCard($id: String!, $title: String!) {
        updateCard(id: $id, title: $title) {
          id
        }
      }
    `,
    variables: { id, title },
  });

  return result.data;
  }
  async updateColumn(id: string, title: string) {
  const result = await this.client.mutate({
    mutation: gql`
      mutation UpdateColumn($id: String!, $title: String!) {
        updateColumn(id: $id, title: $title) {
          id
        }
      }
    `,
    variables: { id, title },
  });

  return result.data;
  }
}