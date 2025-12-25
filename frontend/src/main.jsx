// src/main.jsx

import React from 'react';
import ReactDOM from 'react-dom/client';
import {
  ApolloClient,
  InMemoryCache,
  ApolloProvider,
  HttpLink
} from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import App from './App';
import './index.css';

// GraphQL endpoint env se ya default
const graphqlUri =
  import.meta.env.VITE_GRAPHQL_URI || 'http://localhost:4000/graphql';
console.log('🔗 Connecting to GraphQL API:', graphqlUri);

// 1) Normal HTTP link
const httpLink = new HttpLink({
  uri: graphqlUri
});

// 2) Auth link – yahan se token header me jayega
const authLink = setContext((_, { headers }) => {
  // Login / signup ke baad token localStorage me store hoga
  const token = localStorage.getItem('token');

  return {
    headers: {
      ...headers,
      // Agar token hai to "Bearer <token>", warna empty
      authorization: token ? `Bearer ${token}` : ''
    }
  };
});

// 3) Apollo client: authLink + httpLink ko chain karo
const client = new ApolloClient({
  link: authLink.concat(httpLink),
  cache: new InMemoryCache()
});

// 4) React render
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ApolloProvider client={client}>
      <App />
    </ApolloProvider>
  </React.StrictMode>
);
