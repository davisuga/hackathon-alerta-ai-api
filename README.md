# Alerta AI - API

## 📋 Descrição

API Backend para assistente inteligente de WhatsApp destinado a facilitar a triagem de vagas de emprego no CAT (Centro de Apoio ao Trabalho) da Prefeitura de São Paulo.

O objetivo é simplificar e agilizar o atendimento aos cidadãos que buscam oportunidades de trabalho através do WhatsApp, utilizando Inteligência Artificial para melhorar a experiência e eficiência do processo de triagem.

Mais informações sobre o CATE: https://cate.prefeitura.sp.gov.br/o-cate/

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
  - **Gemini 2.0 Flash**: Modelo rápido e eficiente
  - **Gemini 2.5 Pro**: Modelo avançado com maior capacidade
  - **DeepSeek R1**: Modelo de raciocínio avançado
  - **Meta Llama 4 Maverick**: Modelo open-source da Meta
- Métodos:
  - `generateContent()`: Geração síncrona de conteúdo
  - `generateContentStream()`: Streaming de respostas em tempo real
- Configuração automática via service account
- Health check na inicialização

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

## 🛠️ Funcionalidades Implementadas

- ✅ Webhook do WhatsApp Business configurado e tipado
- ✅ Processamento de mensagens de texto
- ✅ Upload de imagens para Google Cloud Storage
- ✅ Upload de vídeos para Google Cloud Storage
- ✅ Upload de áudios para Google Cloud Storage
- ✅ **Transcrição automática de áudios** (Speech-to-Text)
- ✅ Suporte a captions em imagens e vídeos
- ✅ Organização de mídias por usuário e tipo
- ✅ Gerenciamento automático de usuários por telefone
- ✅ Histórico completo de mensagens no MongoDB
- ✅ Índices otimizados para performance
- ✅ Validação automática de variáveis de ambiente
- ✅ Prevenção de duplicatas
- ✅ Integração com Google Cloud Storage
- ✅ Integração com Google Speech-to-Text
- ✅ Respostas automáticas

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

## 🧪 Testes

```bash
# Unit tests
$ pnpm run test

# E2E tests
$ pnpm run test:e2e

# Cobertura
$ pnpm run test:cov
```

## 📝 Próximos Passos

- [ ] Integração com IA (OpenAI/Gemini) para análise de mensagens
- [ ] Extração de informações de currículos (texto + imagens)
- [ ] Matching inteligente com vagas do CAT
- [ ] Fluxo conversacional completo
- [ ] Dashboard para gestão de atendimentos
- [ ] Relatórios e analytics
- [ ] Notificações proativas sobre vagas

## 📄 Licença

MIT
