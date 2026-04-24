# GoodHamburger Web

Interface web da lanchonete Good Hamburger, desenvolvida em Vue 3 + PrimeVue, consumindo a GoodHamburger API.

## Tecnologias

Vue 3 (Composition API), PrimeVue, Vue Router, Pinia, Axios

## Pré-requisitos

- Node.js 18+
- GoodHamburger API rodando em http://localhost:5000 - repositório: https://github.com/alberttdantas/good-hamburger-api

## Como rodar

1. Clone o repositório 
2. `npm install`
3. Copie `.env.example` para `.env`: o arquivo já existe na raiz com o valor padrão `VITE_API_BASE_URL=http://localhost:5000/api`
4. `npm run dev`
5. Acesse http://localhost:5173

## Funcionalidades

- Autenticação com JWT (login e registro)
- Visualização do cardápio agrupado por categoria
- Listagem de pedidos do usuário autenticado
- Criação de pedido com seleção de itens e preview em tempo real de subtotal, desconto e total
- Edição e remoção de pedidos

## Observações

- O frontend consome exclusivamente a GoodHamburger API
- Sessão mantida via token JWT armazenado em localStorage
- Pedidos exibidos são apenas os do usuário autenticado
