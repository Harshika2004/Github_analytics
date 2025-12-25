import { gql } from '@apollo/client';

export const ADD_FAVORITE = gql`
  mutation AddFavorite($repoId: ID!) {
    addFavorite(repoId: $repoId) {
      id
      name
      email
      favorites {
        id
        fullName
        stars
      }
    }
  }
`;

export const REMOVE_FAVORITE = gql`
  mutation RemoveFavorite($repoId: ID!) {
    removeFavorite(repoId: $repoId) {
      id
      name
      email
      favorites {
        id
        fullName
        stars
      }
    }
  }
`;

export const MY_FAVORITES = gql`
  query MyFavorites {
    myFavorites {
      id
      fullName
      stars
      forks
    }
  }
`;
