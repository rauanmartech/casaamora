# Casa Amora

Cardápio interativo de um buffê fictício de casamento. A seleção começa pelo formato do jantar, passa pelos pratos e extras e termina em um resumo que pode ser copiado ou compartilhado pelo WhatsApp.

## Prévia local

Na raiz do projeto, execute:

```sh
python -m http.server 8944 --directory dist
```

Abra [a prévia local](http://localhost:8944/).

## Deploy na Vercel

1. Abra [New Project](https://vercel.com/new) e importe o repositório [rauanmartech/casaamora](https://github.com/rauanmartech/casaamora).
2. Mantenha a raiz do repositório como **Root Directory**. O arquivo `vercel.json` define **Other** como framework e `dist` como diretório de saída. Os comandos de build e instalação ficam vazios.
3. Clique em **Deploy**. O site é estático e dispensa variáveis de ambiente.

## Edição

- `dist/menu.js` contém os pratos e extras.
- `dist/app.js` contém a capa, os formatos de jantar e as regras de seleção.
- `dist/assets/` reúne os arquivos usados pelo navegador.
- `identidade/` reúne as artes originais da marca e a direção de arte.
