# Powerfull-Calculator

Advanced Next.js scientific calculator with linear equation solving, dark mode and mobile-friendly UI.

## Português

### Sobre o projeto
Este é um projeto de calculadora avançada criado com Next.js e TypeScript para servir como portfólio. Ele combina design responsivo, tema claro/escuro e funções científicas, além de resolver equações com incógnita `x` de primeiro e segundo grau.

### Funcionalidades
- Operações básicas: soma, subtração, multiplicação e divisão
- Funções científicas: raiz quadrada, raiz cúbica, exponencial, potências, trigonometria, logaritmos e fatorial
- Resolução de equações com `x`, incluindo casos como `x+8*2=20`
- Suporte a equações lineares com múltiplas variáveis, como `x*2+y*3=16`, encontrando uma solução inteira de exemplo
- Tema claro e escuro com alternância no topo da página
- Layout otimizado para mobile com teclado de calculadora
- Resultado destacado em cartão visual para fácil leitura

### Tecnologias
- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- ESLint

### Como executar
Instale as dependências:

```bash
npm install
```

Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

Abra http://localhost:3000 no navegador.

### Build

```bash
npm run build
```

### Lint

```bash
npm run lint
```

### Estrutura principal
- `app/page.tsx` — interface e lógica da calculadora
- `app/layout.tsx` — layout global e metadados da aplicação
- `app/globals.css` — import do Tailwind e estilos base
- `package.json` — dependências e scripts

## English

### About the project
This is an advanced calculator project built with Next.js and TypeScript for a developer portfolio. It combines responsive design, light/dark mode, scientific functions, and the ability to solve equations with the variable `x`.

### Features
- Basic arithmetic: addition, subtraction, multiplication, and division
- Scientific functionality: square root, cube root, exponentials, powers, trigonometry, logarithms, and factorial
- Equation solving with `x`, including expressions like `x+8*2=20`
- Support for linear equations with multiple variables, such as `x*2+y*3=16`, returning a sample integer solution
- Light/dark mode toggle in the top bar
- Mobile-friendly calculator layout
- Highlighted result display for better readability

### Technologies
- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- ESLint

### Getting started
Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

### Build

```bash
npm run build
```

### Lint

```bash
npm run lint
```

### Main files
- `app/page.tsx` — calculator UI and logic
- `app/layout.tsx` — app layout and metadata
- `app/globals.css` — Tailwind import and base styling
- `package.json` — dependencies and scripts

## Portfolio notes
This project demonstrates:
- modern React and Next.js application structure
- responsive design and accessible UI
- interactive state management with TypeScript
- practical math and equation-solving features
