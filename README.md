# Academic Weather

Dashboard de clima: pesquise uma cidade, escolha entre os resultados quando houver mais de um, e veja temperatura, sensação térmica, umidade, vento, condição e horário da consulta. Dados reais da API pública Open-Meteo.

**Aluno:** RAMON MONTEIRO NETO FILHO
**Matrícula:** 01908981

## Arquitetura

```
Navegador  →  frontend React (porta 5173)  →  backend Express (porta 3000)  →  Open-Meteo
                                              /api/cidades, /api/clima        geocoding + forecast
```

O frontend nunca chama a Open-Meteo diretamente: toda consulta externa passa pelo backend.

## Tecnologias

- Backend: Node.js + Express 4 (ES modules), `node:test` para testes
- Frontend: React 18 com Vite 5 (JavaScript, sem TypeScript)
- API externa: Open-Meteo (Geocoding API e Weather Forecast API), sem chave
- API externa: Open-Meteo (Geocoding API e Weather Forecast API), sem chave

## Requisitos

- Sistema operacional: Windows 10/11, macOS ou Linux (os comandos abaixo valem para os três)
- Node.js 18 ou superior (testado com Node 24). Confira com `node -v`
- npm (vem com o Node.js). Gerenciador de pacotes: npm
- Git (para clonar o repositório)
- Conexão com a internet (a Open-Meteo é consultada a cada busca)
- Portas livres no computador: **3000** (backend) e **5173** (frontend)

Não é preciso definir variáveis de ambiente nem editar arquivos para rodar o projeto.

## Instalação

Clone o repositório:

```bash
git clone https://github.com/ramonvibe/academicWheater.git
cd academicWheater
```

Instale as dependências dos dois projetos:

```bash
cd backend
npm install
cd ../frontend
npm install
cd ..
```

## Executar o backend

Em um terminal:

```bash
cd backend
npm start
```

Deve aparecer `API de clima em http://localhost:3000`. Para rodar os testes automatizados (em outro terminal, dentro de `backend`): `npm test`.

## Executar o frontend

Em outro terminal (o backend precisa continuar rodando):

```bash
cd frontend
npm run dev
```

Abra no navegador: **http://localhost:5173**

Para gerar a versão de produção (opcional): `npm run build`. A pasta `dist/` é criada e pode ser servida com `npm run preview`.

Portas fixas: o frontend usa 5173 (`frontend/vite.config.js`) e o backend usa 3000. Se precisar mudar alguma delas, ajuste esses arquivos e a constante `API_URL` em `frontend/src/api.js`.

## Passo a passo de uso

1. Digite o nome de uma cidade (por exemplo, `Recife`) e clique em **Buscar**.
2. Se houver mais de uma cidade com esse nome, escolha uma na lista de resultados (aparecem o estado e o país).
3. O dashboard mostra os dados atuais. Para uma nova busca, digite outra cidade.

## Endereços locais

| Serviço  | Endereço                                   |
|----------|--------------------------------------------|
| Frontend | http://localhost:5173                      |
| Backend  | http://localhost:3000                      |

Endpoints do backend:

- `GET /api/cidades?nome=Recife`: lista de candidatos `[{ nome, pais, estado, latitude, longitude }]`.
- `GET /api/clima?cidade=Recife`: clima da primeira cidade encontrada.
- `GET /api/clima?cidade=Recife&lat=-8.05&lon=-34.88&pais=Brasil`: clima de um candidato escolhido (é o que o frontend usa).

Resposta de sucesso de `/api/clima`:

```json
{ "cidade": "Recife", "pais": "Brasil", "temperatura": 29.0, "sensacao_termica": 32.1,
  "umidade": 64, "vento": 10.8, "condicao": "Céu limpo", "horario": "2026-12-14T15:30" }
```

Erros voltam como `{ "erro": "mensagem" }` com status 400 (dados inválidos), 404 (cidade não encontrada), 502 (serviço externo indisponível ou resposta inválida) ou 500 (erro interno).

## API externa utilizada

- **Open-Meteo**: https://open-meteo.com/
- **Geocoding API** (localizar a cidade e obter latitude/longitude): https://open-meteo.com/en/docs/geocoding-api
- **Weather Forecast API** (dados meteorológicos atuais): https://open-meteo.com/en/docs
- Termos de uso e acesso gratuito: https://open-meteo.com/en/about

A Open-Meteo não exige cadastro nem chave. O uso gratuito é para fins não comerciais e está sujeito aos limites da própria API.

## Estrutura

```
academicWheater/
├── README.md
├── LICENSE
├── backend/        # API Express (server.js, clima.js, clima.test.js)
└── frontend/       # dashboard React + Vite (index.html, vite.config.js, src/)
```

## Licença

MIT. Veja o arquivo [LICENSE](LICENSE).
