# Mainha - Assistente Virtual para Mães

## 📋 Descrição

**Mainha** é uma assistente virtual via WhatsApp que apoia mães da Prefeitura de São Paulo a superarem as barreiras para conseguir trabalho.

### O Problema Real

Mães, especialmente de baixa renda com filhos pequenos, enfrentam uma "parede dupla":

1. **A Barreira do Cuidado**: Não têm com quem deixar os filhos. Têm direito a creches (CEI) ou Bolsa Creche, mas o processo de inscrição no CRAS é confuso e demorado.

2. **A Barreira da Oportunidade**: Não sabem onde encontrar vagas compatíveis (meio-período, perto de casa) ou como se qualificar. Não conhecem o CATe (Centro de Apoio ao Trabalho) gratuito.

3. **A Barreira da Sobrevivência**: Não conhecem outros benefícios de suporte (Leve Leite, Bolsa Família) que dariam o "fôlego" financeiro para procurar emprego.

**O problema central**: Todos esses serviços públicos (CRAS, CATe, CEI, Leve Leite) existem, mas estão espalhados. A mãe se sente perdida e intimidada pela burocracia.

### A Solução

**Mainha** não é um simples "tira-dúvidas". Ela é uma **organizadora** que:
- ✅ **Escuta** a situação real da mãe
- ✅ **Entende** a causa raiz do problema
- ✅ **Prioriza** e cria um **Plano de Ação** passo a passo
- ✅ **Conecta** com os serviços certos (CRAS → Benefícios → CATe)

### Exemplo de Conversa

**Mãe**: "Oi, eu tô desempregada e tenho um filho de 2 anos. Não consigo vaga na creche."

**Mainha**: "Entendido, querida! Vamos resolver isso juntas. | Para você poder trabalhar tranquila, a prioridade número 1 é garantir o cuidado do seu filho. | Aqui está o seu plano:

**PASSO 1**: Garantir a Creche. Você tem direito ao benefício Primeira Infância (Bolsa Creche). Vá ao CRAS mais próximo para se inscrever. | **PASSO 2**: Atualizar seu CadÚnico no CRAS para receber Leve Leite e Bolsa Família. | **PASSO 3**: Com a creche resolvida, vamos focar no trabalho. O CATe tem vagas de meio-período perto da sua casa."

Mais informações:
- [CRAS - Centro de Referência de Assistência Social](https://www.prefeitura.sp.gov.br/cidade/secretarias/assistencia_social/cras/)
- [CATe - Centro de Apoio ao Trabalho](https://cate.prefeitura.sp.gov.br/o-cate/)

## 🚀 Tecnologias

- **Framework**: NestJS (Node.js/TypeScript)
- **Banco de Dados**: MongoDB (Mongoose)
- **WhatsApp Business API**: `whatsapp-business` library
- **Cloud Storage**: Google Cloud Storage
- **Speech-to-Text**: Google Cloud Speech-to-Text
- **IA Generativa**: Google Vertex AI (Gemini 2.0, Gemini 2.5, DeepSeek, Llama)
- **Validação**: Validação automática de variáveis de ambiente

## 🏗️ Arquitetura

### Módulos Principais

#### 1. WhatsApp Webhook (`src/modules/whatsapp`)
- Recebe webhooks do WhatsApp Business API
- Processa mensagens de múltiplos tipos:
  - **Texto**: Salva diretamente
  - **Imagem**: Upload para GCS + caption opcional
  - **Vídeo**: Upload para GCS + caption opcional
  - **Áudio**: Upload para GCS + transcrição automática
- Validação tipada de payloads usando tipos da biblioteca `whatsapp-business`
- Upload automático de mídias para Google Cloud Storage
- Organização por usuário: `assets/{userId}/{photos|videos|audios}/`
- Marca mensagens como lidas automaticamente
- Envia respostas automáticas

#### 2. Mensagens (`src/modules/messages`)
- **Schema**: Armazena histórico completo de mensagens
  - Provider (WHATSAPP)
  - Status (PENDING, RECEIVED, ANSWERED, IN_REVIEW)
  - Usuário (referência ObjectId)
  - Telefone
  - Mensagem com estrutura flexível:
    - `body`: Texto, caption ou transcrição
    - `media`: URL e mimeType (para imagem/vídeo/áudio)
  - Metadados de contato e WhatsApp Business
- **Índices otimizados**:
  - Unique: `message.id + provider` (previne duplicatas)
  - Busca: `phone + status`
  - Filtro: `provider + status`
  - Temporal: `createdAt`

#### 3. Usuários (`src/modules/user`)
- **Schema**: Gerenciamento de usuários por telefone
  - Nome
  - Telefone (único, indexado)
- **Find or Create**: Método `findOrCreateByPhone` usando `findOneAndUpdate` com upsert
- Operações otimizadas com `.lean()` para melhor performance
- Vinculação automática de mensagens ao usuário

#### 4. Google Cloud Storage (`src/shared/google/cloud`)
- Upload de arquivos para GCS (imagens, vídeos, áudios)
- Organização hierárquica: `assets/{userId}/{mediaType}/`
- Geração de URLs assinadas
- Download de arquivos
- Health check
- Configuração via JSON de credenciais no `.env`

#### 5. Google Speech-to-Text (`src/shared/google/speech`)
- Transcrição automática de áudios do WhatsApp
- Suporte a português brasileiro (pt-BR)
- Três métodos de transcrição:
  - `transcribeAudio()`: De buffer direto
  - `transcribeAudioFromUrl()`: De arquivo no GCS
  - `transcribeLongAudio()`: Para áudios longos (assíncrono)
- Pontuação automática habilitada
- Integração direta com webhook de áudio

#### 6. Google Vertex AI (`src/shared/google/vertex-ai`)
- Integração com modelos de IA Generativa via Vertex AI
- Modelos disponíveis:
  - **Gemini 2.0 Flash**: Modelo rápido e eficiente (usado pela Mainha)
  - **Gemini 2.5 Pro**: Modelo avançado com maior capacidade
  - **DeepSeek R1**: Modelo de raciocínio avançado
  - **Meta Llama 4 Maverick**: Modelo open-source da Meta
- Métodos:
  - `generateContent()`: Geração síncrona de conteúdo
  - `generateContentStream()`: Streaming de respostas em tempo real
- Configuração automática via service account
- Health check na inicialização

#### 7. Sistema de Prompts Especializados (`src/modules/whatsapp/webhook/prompt.service`)
- **Mainha**: Assistente do CATe (Centro de Apoio ao Trabalho)
- Identidade clara: trabalha NO CATe, NÃO é do CadÚnico ou CRAS
- Foco em **vagas de emprego** e **cursos de capacitação**
- Conhecimento sobre:
  - CATe (Centro de Apoio ao Trabalho) - serviço principal
  - CRAS (Centros de Referência de Assistência Social)
  - CEI (Centros de Educação Infantil - creches)
  - Bolsa Creche / Primeira Infância
  - Programa Leve Leite
  - Bolsa Família e CadÚnico
- Criação de planos de ação priorizados
- Sistema de delimitador `|` para quebra inteligente de mensagens
- Respostas em áudio e texto otimizadas
- **Coleta de perfil conversacional**:
  - Estratégia em 3 prioridades (essenciais → contexto → complementares)
  - Perguntas naturais e graduais
  - Linguagem inclusiva adaptada para baixa alfabetização

#### 8. Perfil de Usuário (`src/modules/user/user-profile`)
- **Schema completo** com todos os campos do formulário CATe:
  - Dados pessoais (nome, email, telefone, CPF/RNE)
  - Endereço completo (CEP, rua, número, complemento, cidade, estado)
  - Informações demográficas (data de nascimento, nacionalidade, renda)
  - Educação e trabalho (escolaridade, histórico de trabalho, mora em SP)
  - Perfil (gênero, orientação sexual, raça)
  - Acessibilidade (deficiências)
  - Programas sociais participando
  - Interesses e competências (6 categorias com subcategorias)
  - Completude do perfil (0-100%)
- **Extração inteligente via IA**:
  - Sistema automático que identifica e extrai dados do perfil durante conversas
  - Funciona em mensagens de texto e áudio
  - Execução em background (não-bloqueante)
  - Extração conservadora (apenas dados claramente mencionados)
- **Middlewares de normalização**: Remove máscaras de CPF e telefones automaticamente
- **API REST**:
  - `GET /user-profile` - Consulta individual por userId ou documento
  - `GET /user-profile/paginate` - Listagem paginada com filtros
- **Enums sincronizados**: Valores validados automaticamente via enums TypeScript
- **Indexação otimizada**: Campos estratégicos indexados para buscas rápidas
- **Normalização de resposta**: Helper `normalizeUserProfile()` garante estrutura consistente

#### 9. Documentação Swagger (`/docs`)
- **Swagger UI** disponível em `/docs`
- Documentação completa de todos os endpoints:
  - **User Profile**: Consulta de perfis
  - **WhatsApp**: Webhook do WhatsApp Business
  - **Health Check**: Status da aplicação
  - **Recommended Jobs**: Vagas recomendadas
- Decoradores `@ApiTags`, `@ApiOperation`, `@ApiResponse`, `@ApiQuery`
- Exemplos de uso e descrições detalhadas

## 🔐 Variáveis de Ambiente

```bash
# WhatsApp Business API
META_TOKEN=<token_de_acesso>
META_BUSINESS_PHONE_ID=<id_do_telefone_business>
META_ACCOUNT_ID=<id_da_conta>
META_TEST_NUMBER=<numero_de_teste>

# MongoDB
MONGODB_URI=<connection_string>

# Google Cloud Credentials (JSON minificado)
# O arquivo será criado automaticamente em resources/google-credentials.json na inicialização
GOOGLE_APPLICATION_CREDENTIALS_JSON={"type":"service_account","project_id":"...","private_key":"...","client_email":"..."}
```

### Configuração das Credenciais do Google Cloud

A aplicação cria automaticamente o arquivo de credenciais do Google Cloud a partir da variável de ambiente `GOOGLE_APPLICATION_CREDENTIALS_JSON` durante a inicialização em [main.ts](src/main.ts).

**Como obter as credenciais:**
1. Acesse o [Google Cloud Console](https://console.cloud.google.com/)
2. Vá em **IAM & Admin > Service Accounts**
3. Crie ou selecione uma service account
4. Crie uma chave JSON
5. Minifique o JSON (remova espaços e quebras de linha)
6. Cole o JSON completo na variável `GOOGLE_APPLICATION_CREDENTIALS_JSON`

**Serviços utilizados:**
- **Google Cloud Storage**: Upload e armazenamento de mídias (imagens, vídeos, áudios)
- **Google Speech-to-Text**: Transcrição automática de áudios do WhatsApp
- **Google Vertex AI**: Modelos de IA Generativa (Gemini 2.0, Gemini 2.5, DeepSeek, Llama)

**Permissões necessárias para a service account:**
- `Storage Object Admin` (para Google Cloud Storage)
- `Cloud Speech Client` (para Speech-to-Text)
- `Vertex AI User` (para Vertex AI/Gemini)

## 📊 Fluxo de Dados

### Mensagem de Texto
1. Webhook recebe mensagem → WhatsApp Business API
2. Validação de tipos → `Webhook` type
3. Busca/Cria usuário → `findOrCreateByPhone()`
4. Salva no MongoDB com `body` = texto
5. Marca como lida e responde "Ok!"

### Mensagem com Imagem/Vídeo
1. Webhook recebe mensagem
2. Busca/Cria usuário
3. Download da mídia com autenticação Bearer
4. Upload para GCS: `assets/{userId}/photos/{messageId}.jpg`
5. Salva no MongoDB:
   - `body` = caption (se existir)
   - `media.url` = caminho no GCS
   - `media.mimeType` = tipo da mídia
6. Marca como lida e responde

### Mensagem com Áudio
1. Webhook recebe mensagem
2. Busca/Cria usuário
3. Download do áudio com autenticação
4. Upload para GCS: `assets/{userId}/audios/{messageId}.ogg`
5. **Transcrição automática** usando Google Speech-to-Text
6. Salva no MongoDB:
   - `body` = transcrição em texto
   - `media.url` = caminho do áudio no GCS
   - `media.mimeType` = audio/ogg
7. Marca como lida e responde

## 🗃️ Estrutura de Banco de Dados

### Collection: `messages`
```typescript
{
  user: ObjectId,              // Ref para users
  provider: 'WHATSAPP',
  status: 'RECEIVED',
  phone: '5511999999999',
  message: {
    id: 'wamid.xxx',           // ID único do WhatsApp
    type: 'text|image|video|audio',
    body?: 'texto ou transcrição',  // Opcional
    timestamp: '1234567890',
    media?: {                   // Presente em image/video/audio
      url: 'assets/userId/photos/xxx.jpg',
      mimeType: 'image/jpeg'
    }
  },
  contact: {
    name: 'Nome do Usuário',
    wa_id: '5511999999999'
  },
  metadata: {
    phone_number_id: '...',
    display_phone_number: '...'
  }
}
```

### Collection: `users`
```typescript
{
  _id: ObjectId,
  phone: '5511999999999',      // Unique index
  name: 'Nome do Usuário'
}
```

### Collection: `users_profiles`
```typescript
{
  user: ObjectId,              // Ref para users

  // Dados Pessoais
  name: 'Maria da Silva',
  email: 'maria@email.com',
  phone: '11999999999',        // Sem máscara
  phone_secondary: '1133334444',
  cpf: '12345678900',          // Sem máscara
  rne: null,
  document_type: 'cpf',        // 'cpf' | 'rne'
  birth_date: Date,

  // Endereço
  address: {
    cep: '01234567',
    street: 'Rua Exemplo',
    number: '123',
    complement: 'Apto 45',
    city: 'São Paulo',
    state: 'SP'
  },

  // Informações Demográficas
  nationality: 'brasileira',
  monthly_income: 2000,
  live_in_sao_paulo: true,

  // Educação e Trabalho
  education_level: 'ensino_medio_completo',
  housing_status: 'tenho_residencia',
  work_history: 'nao_estou_trabalhando',

  // Perfil
  gender: 'feminino',
  sexual_orientation: 'heterossexual',
  race: 'parda',

  // Acessibilidade
  disabilities: ['visual'],    // Array

  // Origem e Programas
  how_did_you_know: 'redes_sociais',
  social_programs: ['bolsa_familia'],  // Array

  // Interesses
  interests: ['gastronomia', 'saude_bem_estar'],  // Array
  sub_interests: ['confeitaria_panificacao', 'cuidadores'],  // Array

  // Completude
  profile_completeness: 75     // 0-100%
}
```

## 🛠️ Funcionalidades Implementadas

### Core do WhatsApp
- ✅ Webhook do WhatsApp Business configurado e tipado
- ✅ Processamento de mensagens de texto com IA
- ✅ Processamento de mensagens de áudio com IA
- ✅ Upload de imagens para Google Cloud Storage
- ✅ Upload de vídeos para Google Cloud Storage
- ✅ Upload de áudios para Google Cloud Storage
- ✅ Suporte a captions em imagens e vídeos
- ✅ Organização de mídias por usuário e tipo

### Inteligência Artificial (Mainha)
- ✅ **Assistente virtual especializada para mães**
- ✅ **Transcrição automática de áudios** (Speech-to-Text)
- ✅ **Geração de respostas contextuais** (Vertex AI - Gemini 2.0 Flash)
- ✅ **Síntese de voz em português brasileiro** (Text-to-Speech, voz feminina Wavenet)
- ✅ **Sistema de streaming** para respostas rápidas
- ✅ **Quebra inteligente de mensagens** com delimitador `|`
- ✅ **Respostas em múltiplos áudios curtos** (até 13 segundos cada)
- ✅ **Envio sequencial de áudios** para garantir ordem correta (chunk 0, 1, 2...)
- ✅ **Respostas em múltiplas mensagens de texto** (também com delimitador)
- ✅ **MIN_CHARS_PER_AUDIO = 1** para respostas rápidas e dinâmicas
- ✅ **Prompts especializados** focados em CRAS, CATe, CEI, benefícios
- ✅ **Criação de planos de ação priorizados**
- ✅ **Memória de conversa** usando últimas 5 mensagens para contexto
- ✅ **Extração automática de perfil** durante conversas via IA
- ✅ **Coleta conversacional e inclusiva** (adaptada para baixa alfabetização)

### Persistência e Dados
- ✅ Gerenciamento automático de usuários por telefone
- ✅ Histórico completo de mensagens no MongoDB
- ✅ **Salvamento automático de respostas da IA**
- ✅ **Sistema completo de perfis de usuário**:
  - Todos os campos do formulário CATe
  - Extração inteligente via IA em background
  - Normalização automática (remove máscaras)
  - API REST para consulta de perfis
- ✅ Índices otimizados para performance
- ✅ Validação automática de variáveis de ambiente
- ✅ Prevenção de duplicatas
- ✅ **Enums TypeScript sincronizados** com valores do banco

### Infraestrutura Google Cloud
- ✅ Integração com Google Cloud Storage
- ✅ Integração com Google Speech-to-Text
- ✅ Integração com Google Text-to-Speech
- ✅ Integração com Google Vertex AI
- ✅ Sistema de Signed URLs para segurança (24h de validade)
- ✅ Upload organizado por usuário e tipo de mídia

### Documentação
- ✅ **Swagger/OpenAPI** disponível em `/docs`
- ✅ Todos os endpoints documentados com exemplos
- ✅ Schemas e tipos documentados
- ✅ README completo e atualizado

## 📦 Instalação

```bash
$ pnpm install
```

## 🚀 Executar o Projeto

```bash
# Desenvolvimento
$ pnpm run start:dev

# Produção
$ pnpm run start:prod
```

Aplicação estará disponível em:
- **API**: `http://localhost:3000`
- **Swagger Docs**: `http://localhost:3000/docs`
- **Health Check**: `http://localhost:3000`

## 🧪 Testes

```bash
# Unit tests
$ pnpm run test

# E2E tests
$ pnpm run test:e2e

# Cobertura
$ pnpm run test:cov
```

## 🔌 API Endpoints

📚 **Documentação completa disponível em**: `/docs` (Swagger UI)

### User Profile
```bash
# Buscar perfil individual por userId
GET /user-profile?userId=<objectId>

# Buscar perfil individual por documento (CPF ou RNE, aceita máscara)
GET /user-profile?document=123.456.789-00

# Listar perfis paginados (mais recentes primeiro)
GET /user-profile/paginate?page=1&limit=20

# Filtrar perfis paginados por documento
GET /user-profile/paginate?documentNumber=123.456.789-00&page=1

# Ordenar perfis paginados
GET /user-profile/paginate?sort_by=name&sort_order=asc
```

**Resposta individual**: Sempre retorna estrutura completa (campos não preenchidos = `null` ou `[]`)

```json
{
  "user": "507f1f77bcf86cd799439011",
  "name": "Maria da Silva",
  "email": "maria@email.com",
  "phone": "11999999999",
  "cpf": "12345678900",
  "address": {
    "cep": "01234567",
    "street": "Rua Exemplo",
    "city": "São Paulo",
    "state": "SP"
  },
  "education_level": "ensino_medio_completo",
  "interests": ["gastronomia"],
  "profile_completeness": 75
}
```

**Resposta paginada**: Estrutura com metadados de paginação

```json
{
  "records": [
    {
      "user": "507f1f77bcf86cd799439011",
      "name": "Maria da Silva",
      "cpf": "12345678900",
      ...
    }
  ],
  "pagination": {
    "page": 1,
    "pages": 5,
    "total": 100,
    "per_page": 20,
    "has_next_page": true,
    "has_prev_page": false
  },
  "sort": {
    "field": "updated_at",
    "order": "desc"
  }
}
```

Se não encontrar (busca individual): `404 Not Found`

### WhatsApp Webhook
```bash
# Verificação do webhook (Meta)
GET /api/whatsapp/webhook?hub.challenge=<token>

# Receber mensagens do WhatsApp
POST /api/whatsapp/webhook
```

### Health Check
```bash
GET /
```

### Recommended Jobs
```bash
# Buscar vagas recomendadas (paginado)
GET /recommended-jobs?page=1&per_page=10
```

## 📝 Próximos Passos

### Melhorias da Mainha
- [ ] Integração com APIs reais do CRAS para localizar unidades próximas
- [ ] Integração com API do CATe para buscar vagas em tempo real
- [ ] Sistema de follow-up automatizado (lembrar a mãe dos próximos passos)
- [ ] Cálculo automático de completude do perfil (profile_completeness)
- [ ] Multimodalidade (analisar fotos de documentos enviados)
- [ ] Validação de CEP e preenchimento automático de endereço

### Dashboard e Gestão
- [ ] Dashboard para gestores do CRAS e CATe
- [ ] Relatórios de atendimento e conversões
- [ ] Analytics de barreiras mais comuns
- [ ] Métricas de impacto social
- [ ] Exportação de perfis completos para CATe

### Expansão
- [ ] Notificações proativas sobre novas vagas
- [ ] Sistema de agendamento de atendimento presencial
- [ ] Integração com outros benefícios municipais
- [ ] Chatbot multilíngue (espanhol para imigrantes)
- [ ] Endpoint POST/PUT para atualização manual de perfis

## 📄 Licença

MIT
