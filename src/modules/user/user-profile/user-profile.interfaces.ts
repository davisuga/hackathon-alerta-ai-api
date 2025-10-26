export enum DocumentType {
  CPF = 'cpf',
  RNE = 'rne',
}

export enum EducationLevel {
  ENSINO_FUNDAMENTAL_INCOMPLETO = 'ensino_fundamental_incompleto',
  ENSINO_FUNDAMENTAL_COMPLETO = 'ensino_fundamental_completo',
  ENSINO_MEDIO_INCOMPLETO = 'ensino_medio_incompleto',
  ENSINO_MEDIO_COMPLETO = 'ensino_medio_completo',
  SUPERIOR_INCOMPLETO = 'superior_incompleto',
  SUPERIOR_COMPLETO = 'superior_completo',
}

export enum HousingStatus {
  TENHO_RESIDENCIA = 'tenho_residencia',
  ESTOU_EM_SITUACAO_DE_RUA = 'estou_em_situacao_de_rua',
}

export enum WorkHistory {
  NUNCA_TRABALHEI = 'nunca_trabalhei',
  NAO_ESTOU_TRABALHANDO = 'nao_estou_trabalhando',
  ESTOU_TRABALHANDO = 'estou_trabalhando',
}

export enum Gender {
  MASCULINO = 'masculino',
  FEMININO = 'feminino',
  OUTRO = 'outro',
}

export enum SexualOrientation {
  HETEROSSEXUAL = 'heterossexual',
  LGBTQIA_PLUS = 'lgbtqia_plus',
  PREFIRO_NAO_INFORMAR = 'prefiro_nao_informar',
}

export enum Race {
  BRANCA = 'branca',
  PRETA = 'preta',
  AMARELA = 'amarela',
  PARDA = 'parda',
  INDIGENA = 'indigena',
}

export enum Disabilities {
  VISUAL = 'visual',
  AUDITIVA = 'auditiva',
  FALA = 'fala',
  FISICA = 'fisica',
  INTELECTUAL = 'intelectual',
  PSICOSSOCIAL = 'psicossocial',
  MULTIPLA = 'multipla',
  OUTRAS = 'outras',
  NAO_TEM_DEFICIENCIA = 'nao_tem_deficiencia',
}

export enum SocialPrograms {
  POT_GAE = 'pot_gae',
  POT_ABAE = 'pot_abae',
  BOLSA_JOVEM = 'bolsa_jovem',
  BOLSA_TECH = 'bolsa_tech',
  TEM_SAIDA = 'tem_saida',
  OUTROS = 'outros',
  NAO_ESTOU_PARTICIPANDO = 'nao_estou_participando',
}

export enum InterestCategory {
  ECONOMIA_CRIATIVA = 'economia_criativa',
  GASTRONOMIA = 'gastronomia',
  GESTAO_EMPREENDEDORISMO_TRABALHO = 'gestao_empreendedorismo_trabalho',
  MEIO_AMBIENTE_SUSTENTABILIDADE = 'meio_ambiente_sustentabilidade',
  SAUDE_BEM_ESTAR = 'saude_bem_estar',
  TECNOLOGIA = 'tecnologia',
}

export enum EconomiaCriativaSubInterest {
  ARQUITETURA_DESIGN_DECORACAO = 'arquitetura_design_decoracao',
  AUDIOVISUAL = 'audiovisual',
  BELEZA_ESTETICA = 'beleza_estetica',
  DANCA = 'danca',
  EVENTOS_ENTRETENIMENTO = 'eventos_entretenimento',
  FOTOGRAFIA = 'fotografia',
  LITERATURA = 'literatura',
  MODA_TEXTIL = 'moda_textil',
  MUSICA = 'musica',
  PRODUCAO_DIGITAL = 'producao_digital',
  TEATRO = 'teatro',
  TRABALHOS_MANUAIS_ARTESANATO = 'trabalhos_manuais_artesanato',
  TURISMO = 'turismo',
}

export enum GastronomiaSubInterest {
  BEBIDAS = 'bebidas',
  COMIDA_FESTAS_EVENTOS = 'comida_festas_eventos',
  COMIDA_TIPICA = 'comida_tipica',
  CONFEITARIA_PANIFICACAO = 'confeitaria_panificacao',
  MANIPULACAO_ALIMENTOS = 'manipulacao_alimentos',
  NUTRICAO = 'nutricao',
}

export enum GestaoEmpreendedorismoTrabalhoSubInterest {
  APRESENTACAO_CURRICULO = 'apresentacao_curriculo',
  ATENDIMENTO = 'atendimento',
  COMPETENCIAS_SOCIOEMOCIONAIS = 'competencias_socioemocionais',
  COMUNICACAO_LINGUAGEM = 'comunicacao_linguagem',
  CONHECIMENTOS_GERAIS = 'conhecimentos_gerais',
  CONTABILIDADE = 'contabilidade',
  DESIGN_THINKING = 'design_thinking',
  EMPREENDEDORISMO = 'empreendedorismo',
  FINANCAS = 'financas',
  GESTAO_INFORMACAO = 'gestao_informacao',
  GESTAO_PRODUCAO_QUALIDADE = 'gestao_producao_qualidade',
  GESTAO_PESSOAS = 'gestao_pessoas',
  IDIOMAS_ESTRANGEIROS = 'idiomas_estrangeiros',
  INFORMATICA = 'informatica',
  LOGISTICA = 'logistica',
  MARKETING_PESSOAL = 'marketing_pessoal',
  MEI = 'mei',
  PENSAMENTO_CRIATIVO = 'pensamento_criativo',
  PRECIFICACAO = 'precificacao',
  RELACIONAMENTO_CLIENTE = 'relacionamento_cliente',
  SOFT_SKILLS = 'soft_skills',
}

export enum MeioAmbienteSustentabilidadeSubInterest {
  AGRICULTURA = 'agricultura',
  AGUA = 'agua',
  EDUCACAO_AMBIENTAL = 'educacao_ambiental',
  ENERGIA = 'energia',
  FISCALIZACAO_AMBIENTAL = 'fiscalizacao_ambiental',
  MEIO_AMBIENTE = 'meio_ambiente',
  PRATICAS_SUSTENTAVEIS = 'praticas_sustentaveis',
  PROJETOS_SOCIAIS = 'projetos_sociais',
  RESIDUOS_SOLIDOS = 'residuos_solidos',
}

export enum SaudeBemEstarSubInterest {
  AUXILIARES_GERAIS_SAUDE = 'auxiliares_gerais_saude',
  BELEZA = 'beleza',
  CUIDADORES = 'cuidadores',
  DIAGNOSTICO_ANALISE_CLINICA = 'diagnostico_analise_clinica',
  ENFERMAGEM_PRIMEIROS_SOCORROS = 'enfermagem_primeiros_socorros',
  FARMACIA = 'farmacia',
  GESTAO_SAUDE = 'gestao_saude',
  NUTRICAO = 'nutricao',
  SAUDE_BUCAL = 'saude_bucal',
  SAUDE_CUIDADOS_ANIMAIS = 'saude_cuidados_animais',
  SAUDE_MENTAL = 'saude_mental',
  TERAPIAS_COMPLEMENTARES = 'terapias_complementares',
}

export enum TecnologiaSubInterest {
  TRES_D = '3d',
  AUDIOVISUAL = 'audiovisual',
  BACKEND = 'backend',
  DATA_SCIENCE = 'data_science',
  FRONTEND = 'frontend',
  GAMES = 'games',
  GESTAO_TI = 'gestao_ti',
  INFRAESTRUTURA = 'infraestrutura',
  MARKETING_DIGITAL = 'marketing_digital',
  MOBILE = 'mobile',
  PROGRAMACAO = 'programacao',
  SOFTWARES = 'softwares',
  UX = 'ux',
  WEBDESIGN = 'webdesign',
}
