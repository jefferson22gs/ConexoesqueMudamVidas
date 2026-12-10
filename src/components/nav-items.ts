export interface NavItem {
  label: string;
  href: string;
}

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  { label: "Livros", href: "/livros" },
  { label: "Mentorias", href: "/mentorias" },
  { label: "Palestras", href: "/palestras" },
  { label: "Eventos", href: "/eventos" },
  { label: "Parcerias", href: "/parcerias" },
  { label: "Consultas", href: "/consultas" },
  { label: "Coautoria", href: "/coautoria" },
  { label: "Sobre", href: "/sobre" },
];
