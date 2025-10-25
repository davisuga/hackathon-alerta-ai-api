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
- **Validação**: Validação automática de variáveis de ambiente

## 🏗️ Arquitetura

### Módulos Principais

#### 1. WhatsApp Webhook (`src/modules/whatsapp`)
- Recebe webhooks do WhatsApp Business API
- Processa mensagens de texto e imagens
- Validação tipada de payloads usando tipos da biblioteca `whatsapp-business`
- Download e armazenamento local de mídias (imagens)
- Marca mensagens como lidas automaticamente
- Envia respostas automáticas

#### 2. Mensagens (`src/modules/messages`)
- **Schema**: Armazena histórico completo de mensagens
  - Provider (WHATSAPP)
  - Status (PENDING, RECEIVED, ANSWERED, IN_REVIEW)
  - Usuário (referência)
  - Telefone
  - Conteúdo da mensagem (texto ou caminho da mídia)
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

#### 4. Google Cloud Storage (`src/shared/google/cloud`)
- Upload de arquivos para GCS
- Geração de URLs assinadas
- Download de arquivos
- Health check
- Configuração via JSON de credenciais no `.env`

## 🔐 Variáveis de Ambiente

```bash
# WhatsApp Business API
META_TOKEN=<token_de_acesso>
META_BUSINESS_PHONE_ID=<id_do_telefone_business>
META_ACCOUNT_ID=<id_da_conta>
META_TEST_NUMBER=<numero_de_teste>

# MongoDB
MONGODB_URI=<connection_string>

# Google Cloud (JSON minificado)
GOOGLE_APPLICATION_CREDENTIALS={"type":"service_account",...}
```

## 📊 Fluxo de Dados

1. **Webhook recebe mensagem** → WhatsApp Business API
2. **Validação de tipos** → `Webhook` type do `whatsapp-business`
3. **Busca/Cria usuário** → `MutateUserService.findOrCreateByPhone()`
4. **Processa conteúdo**:
   - **Texto**: Salva diretamente
   - **Imagem**: Download com autenticação → Salva em `uploads/whatsapp/`
5. **Salva no MongoDB** → `MutateMessageService.create()`
6. **Resposta automática** → Marca como lida e responde

## 🗃️ Estrutura de Banco de Dados

### Collection: `messages`
```typescript
{
  user: ObjectId,           // Ref para users
  provider: 'WHATSAPP',
  status: 'RECEIVED',
  phone: '5511999999999',
  message: {
    id: 'wamid.xxx',        // ID único do WhatsApp
    type: 'text',
    body: 'conteúdo',
    timestamp: '1234567890'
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
  phone: '5511999999999',   // Unique index
  name: 'Nome do Usuário'
}
```

## 🛠️ Funcionalidades Implementadas

- ✅ Webhook do WhatsApp Business configurado e tipado
- ✅ Processamento de mensagens de texto
- ✅ Download e armazenamento de imagens
- ✅ Gerenciamento automático de usuários por telefone
- ✅ Histórico completo de mensagens no MongoDB
- ✅ Índices otimizados para performance
- ✅ Validação automática de variáveis de ambiente
- ✅ Prevenção de duplicatas
- ✅ Integração com Google Cloud Storage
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

- [ ] Integração com IA para análise de currículo
- [ ] Matching inteligente com vagas do CAT
- [ ] Fluxo conversacional completo
- [ ] Dashboard para gestão de atendimentos
- [ ] Relatórios e analytics

## 📄 Licença

MIT
