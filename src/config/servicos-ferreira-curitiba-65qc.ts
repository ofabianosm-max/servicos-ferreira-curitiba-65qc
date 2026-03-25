import { SiteConfigSchema } from '@/schemas/site.schema';

const config = SiteConfigSchema.parse({
  slug: 'servicos-ferreira-curitiba-65qc',
  niche: 'servicos',
  site: {
    name: 'Serviços Ferreira Especializados',
    url: 'https://servicos-ferreira-curitiba-65qc.pages.dev',
    title: 'Serviços Ferreira Especializados - Sua página profissional',
    description: 'Página profissional de Serviços Ferreira Especializados em Curitiba, PR.',
    ogImage: '/servicos-ferreira-curitiba-65qc/images/og-image.jpg',
    locale: 'pt_BR',
  },
  nap: {
    businessName: 'Serviços Ferreira Especializados',
    phone: '+5551999990000',
    whatsapp: '551999990000',
    email: 'contato@seudominio.com.br',
    address: {
      street: 'Rua Principal',
      number: '100',
      neighborhood: 'Centro',
      city: 'Curitiba',
      state: 'PR',
      zip: '90000-000',
      country: 'BR',
    },
    geo: { lat: -30.0, lng: -51.0 },
    openingHours: ['Mo-Fr 08:00-18:00', 'Sa 08:00-12:00'],
  },
  brand: {
    primaryColor: '#0D9488',
    secondaryColor: '#14B8A6',
    logoLight: '/servicos-ferreira-curitiba-65qc/images/logo-light.svg',
    logoDark: '/servicos-ferreira-curitiba-65qc/images/logo-dark.svg',
    fontFamily: 'Inter',
  },
  social: {
    instagram: 'https://instagram.com/servicos-ferreira-curitiba-65qc',
    facebook: 'https://facebook.com/servicos-ferreira-curitiba-65qc',
    google: 'https://maps.google.com/?place=servicos-ferreira-curitiba-65qc',
    linkedin: 'https://linkedin.com/company/servicos-ferreira-curitiba-65qc',
  },
  integrations: {
    whatsappCta: true,
  },
  sections: ['hero', 'services', 'benefits', 'testimonials', 'faq', 'cta', 'about', 'contact', 'footer'],
  nav: {
    ctaLabel: 'Fale Conosco',
    ctaUrl: 'https://wa.me/551999990000',
    navLinks: [
      { label: 'Serviços', anchor: '#services' },
      { label: 'Sobre', anchor: '#about' },
      { label: 'Depoimentos', anchor: '#testimonials' },
      { label: 'FAQ', anchor: '#faq' },
      { label: 'Contato', anchor: '#contact' },
    ],
  },
});

export default config;
