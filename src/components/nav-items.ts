export interface NavLinkItem {
  label: string;
  href: string;
  description?: string;
}

export interface NavGroup {
  label: string;
  href?: string;
  items?: NavLinkItem[];
}

export interface PillarNavSeed {
  slug: string;
  title: string;
}

export const DEFAULT_PILLAR_NAV_ITEMS: PillarNavSeed[] = [
  { slug: "direito-e-cidadania", title: "Direito e cidadania" },
  { slug: "conexoes", title: "Conexões" },
  { slug: "empreendedorismo", title: "Empreendedorismo" },
  { slug: "empoderamento", title: "Empoderamento" },
  { slug: "crescimento-pessoal", title: "Crescimento pessoal" },
  { slug: "transformacao-social", title: "Transformação social" },
];

export function buildNavGroups(
  pillars: PillarNavSeed[] = DEFAULT_PILLAR_NAV_ITEMS
): NavGroup[] {
  const pillarLinks: NavLinkItem[] = [
    ...pillars.map((pillar) => ({
      label: pillar.title,
      href: `/pilares/${pillar.slug}`,
    })),
    {
      label: "Todos os pilares",
      href: "/pilares",
      description: "Visão completa dos seis pilares do movimento",
    },
  ];

  return [
    {
      label: "O Movimento",
      items: [
        {
          label: "Sobre o movimento",
          href: "/sobre",
          description: "Manifesto, propósito, valores e idealização",
        },
        {
          label: "Projetos e frentes",
          href: "/projetos",
          description: "Frentes de atuação e iniciativas em construção",
        },
      ],
    },
    {
      label: "Pilares",
      items: pillarLinks,
    },
    {
      label: "Literatura",
      items: [
        {
          label: "Visão editorial",
          href: "/literatura",
          description: "Histórias, escrita e projetos literários",
        },
        {
          label: "Livros",
          href: "/livros",
          description: "Obras referenciadas e novo livro coletivo",
        },
        {
          label: "Mentorias",
          href: "/mentorias",
          description: "Mentorias por livro e trilhas de desenvolvimento",
        },
        {
          label: "Livro coletivo e coautoria",
          href: "/coautoria",
          description: "Proposta do livro coletivo Conexão que Muda Vidas",
        },
      ],
    },
    {
      label: "Experiências",
      items: [
        {
          label: "Encontros",
          href: "/encontros",
          description: "Rodas de conversa, networking e agenda confirmada",
        },
        {
          label: "Palestras",
          href: "/palestras",
          description: "Convites para eventos, instituições e comunidades",
        },
        {
          label: "Mentorias",
          href: "/mentorias",
          description: "Acompanhamento ligado a cada obra e desenvolvimento",
        },
      ],
    },
    { label: "Empreendedorismo", href: "/empreendedorismo" },
    { label: "Impacto", href: "/acoes-sociais" },
    { label: "Seja parceiro", href: "/parcerias" },
  ];
}

export const HEADER_CTA = {
  label: "Faça parte",
  href: "/contato?assunto=participar",
};

export const FOOTER_NAV_COLUMNS = [
  {
    heading: "O Movimento",
    items: [
      { label: "Sobre o movimento", href: "/sobre" },
      { label: "Seis pilares", href: "/pilares" },
      { label: "Projetos e frentes", href: "/projetos" },
    ],
  },
  {
    heading: "Literatura",
    items: [
      { label: "Visão editorial", href: "/literatura" },
      { label: "Livros", href: "/livros" },
      { label: "Mentorias", href: "/mentorias" },
      { label: "Coautoria", href: "/coautoria" },
    ],
  },
  {
    heading: "Participe",
    items: [
      { label: "Encontros", href: "/encontros" },
      { label: "Palestras", href: "/palestras" },
      { label: "Empreendedorismo", href: "/empreendedorismo" },
      { label: "Ações sociais", href: "/acoes-sociais" },
      { label: "Seja parceiro", href: "/parcerias" },
      { label: "Contato", href: "/contato" },
    ],
  },
] as const;
