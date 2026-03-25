#!/usr/bin/env node
import inquirer from 'inquirer';
import { execSync } from 'child_process';
import { existsSync, readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, readdirSync, statSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const REPOS_DIR = join(ROOT, 'repos');

// ─── DADOS FICTÍCIOS ──────────────────────────────────────────────────────────

const NICHES = [
  { slug: 'clinica', name: 'Clínica', businessSuffix: 'Odontológica' },
  { slug: 'advocacia', name: 'Advocacia', businessSuffix: 'e Consultoria Jurídica' },
  { slug: 'estetica', name: 'Studio', businessSuffix: 'de Estética' },
  { slug: 'restaurante', name: 'Restaurante', businessSuffix: '' },
  { slug: 'educacao', name: 'Instituto', businessSuffix: 'de Ensino' },
  { slug: 'servicos', name: 'Serviços', businessSuffix: 'Especializados' },
];

const FIRST_NAMES = ['Ana', 'Carlos', 'Fernanda', 'Ricardo', 'Mariana', 'Paulo', 'Juliana', 'Roberto', 'Camila', 'Diego'];
const LAST_NAMES = ['Silva', 'Santos', 'Oliveira', 'Souza', 'Lima', 'Costa', 'Pereira', 'Ferreira', 'Alves', 'Gomes'];
const CITIES = [
  { name: 'Porto Alegre', slug: 'porto-alegre', state: 'RS' },
  { name: 'Caxias do Sul', slug: 'caxias-do-sul', state: 'RS' },
  { name: 'Bento Gonçalves', slug: 'bento-goncalves', state: 'RS' },
  { name: 'Florianópolis', slug: 'florianopolis', state: 'SC' },
  { name: 'Curitiba', slug: 'curitiba', state: 'PR' },
  { name: 'São Paulo', slug: 'sao-paulo', state: 'SP' },
  { name: 'Belo Horizonte', slug: 'belo-horizonte', state: 'MG' },
];

function rand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function generateFakeClient() {
  const niche = rand(NICHES);
  const lname = rand(LAST_NAMES);
  const city = rand(CITIES);
  const id = Math.random().toString(36).slice(2, 6);
  const businessName = `${niche.name} ${lname} ${niche.businessSuffix}`.trim();
  const repoSlug = `${niche.slug}-${lname.toLowerCase()}-${city.slug}-${id}`;
  return {
    slug: repoSlug,
    clientName: businessName,
    domain: `${repoSlug}.pages.dev`,
    niche: niche.slug,
    city: city.name,
    state: city.state,
    isFake: true,
  };
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function run(cmd, opts = {}) {
  try {
    return execSync(cmd, {
      stdio: 'pipe',
      encoding: 'utf-8',
      cwd: opts.cwd || ROOT,
      ...opts,
    }).trim();
  } catch (e) {
    if (opts.throw !== false) throw e;
    return e.stdout?.trim() || e.stderr?.trim() || '';
  }
}

function loadEnv() {
  const envPath = join(ROOT, '.env');
  if (!existsSync(envPath)) return {};
  const content = readFileSync(envPath, 'utf-8');
  const env = {};
  content.split('\n').forEach(line => {
    const [key, ...vals] = line.split('=');
    if (key && vals.length) env[key.trim()] = vals.join('=').trim();
  });
  return env;
}

function log(msg) { console.log(`\n${msg}`); }

// ─── COPIAR BOILERPLATE PARA REPO ───────────────────────────────────────────

function copyBoilerplate(repoDir) {
  log('📋 Copiando boilerplate para o repo...');

  // Copiar tudo exceto .git, node_modules, repos
  const boilerplateDir = ROOT;
  const excludes = ['.git', 'node_modules', 'repos', 'dist', '.env'];

  function shouldExclude(item) {
    return excludes.includes(item) || item.startsWith('.astro') || item.startsWith('dist');
  }

  function copyRecursive(src, dest) {
    if (!existsSync(src)) return;
    const items = readdirSync(src);
    for (const item of items) {
      if (shouldExclude(item)) continue;
      const srcPath = join(src, item);
      const destPath = join(dest, item);
      const stat = statSync(srcPath);
      if (stat.isDirectory()) {
        mkdirSync(destPath, { recursive: true });
        copyRecursive(srcPath, destPath);
      } else {
        cpSync(srcPath, destPath);
      }
    }
  }

  copyRecursive(boilerplateDir, repoDir);
  log('✅ Boilerplate copiado');
}

// ─── GERAR ARQUIVOS DO CLIENTE ──────────────────────────────────────────────

function generateClientFiles(repoDir, data) {
  log('⚙️  Gerando arquivos do cliente...');

  const slug = data.slug;
  const niche = data.niche;
  const city = data.city;
  const state = data.state;
  const owner = process.env.GH_OWNER || 'owner';

  // Criar diretórios
  mkdirSync(join(repoDir, 'src', 'config'), { recursive: true });
  mkdirSync(join(repoDir, 'src', 'content', slug), { recursive: true });
  mkdirSync(join(repoDir, 'public', slug, 'images'), { recursive: true });

  // Gerar src/config/[slug].ts
  const configContent = `import { SiteConfigSchema } from '@/schemas/site.schema';

const config = SiteConfigSchema.parse({
  slug: '${slug}',
  niche: '${niche}',
  site: {
    name: '${data.clientName}',
    url: 'https://${data.domain}',
    title: '${data.clientName} - Sua página profissional',
    description: 'Página profissional de ${data.clientName} em ${city}, ${state}.',
    ogImage: '/${slug}/images/og-image.jpg',
    locale: 'pt_BR',
  },
  nap: {
    businessName: '${data.clientName}',
    phone: '+5551999990000',
    whatsapp: '551999990000',
    email: 'contato@seudominio.com.br',
    address: {
      street: 'Rua Principal',
      number: '100',
      neighborhood: 'Centro',
      city: '${city}',
      state: '${state}',
      zip: '90000-000',
      country: 'BR',
    },
    geo: { lat: -30.0, lng: -51.0 },
    openingHours: ['Mo-Fr 08:00-18:00', 'Sa 08:00-12:00'],
  },
  brand: {
    primaryColor: '#0D9488',
    secondaryColor: '#14B8A6',
    logoLight: '/${slug}/images/logo-light.svg',
    logoDark: '/${slug}/images/logo-dark.svg',
    fontFamily: 'Inter',
  },
  social: {
    instagram: 'https://instagram.com/${slug}',
    facebook: 'https://facebook.com/${slug}',
    google: 'https://maps.google.com/?place=${slug}',
    linkedin: 'https://linkedin.com/company/${slug}',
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
`;
  writeFileSync(join(repoDir, 'src', 'config', `${slug}.ts`), configContent);

  // Gerar pages/[slug]/index.astro
  const pageContent = `---
import BaseLanding from '@/layouts/BaseLanding.astro';
import Hero from '@/components/sections/Hero.astro';
import Services from '@/components/sections/Services.astro';
import Benefits from '@/components/sections/Benefits.astro';
import Testimonials from '@/components/sections/Testimonials.astro';
import FAQ from '@/components/sections/FAQ.astro';
import CTA from '@/components/sections/CTA.astro';
import About from '@/components/sections/About.astro';
import Contact from '@/components/sections/Contact.astro';
import Footer from '@/components/sections/Footer.astro';
import WhatsAppButton from '@/components/seo/WhatsAppButton.astro';
import config from '@/config/${slug}';
import hero from '@/content/${slug}/hero.json';
import services from '@/content/${slug}/services.json';
import benefits from '@/content/${slug}/benefits.json';
import testimonials from '@/content/${slug}/testimonials.json';
import faq from '@/content/${slug}/faq.json';
import cta from '@/content/${slug}/cta.json';
import about from '@/content/${slug}/about.json';
import contact from '@/content/${slug}/contact.json';
---

<BaseLanding {config}>
  <main class="min-h-screen">
    <Hero {...hero} />
    <Services {...services} />
    <Benefits {...benefits} />
    <About {...about} />
    <Testimonials {...testimonials} />
    <FAQ {...faq} />
    <Contact {...contact} config={config} />
    <CTA {...cta} />
  </main>
  <Footer config={config} showHours showMap />
  <WhatsAppButton whatsapp={config.nap.whatsapp} />
</BaseLanding>
`;
  mkdirSync(join(repoDir, 'src', 'pages', slug), { recursive: true });
  writeFileSync(join(repoDir, 'src', 'pages', slug, 'index.astro'), pageContent);

  // Gerar hero.json
  const heroContent = JSON.stringify({
    headline: `${data.clientName} - Excelência em ${niche}`,
    subheadline: `Soluções profissionais em ${niche} para você e sua família. Agende uma avaliação gratuita!`,
    ctaLabel: 'Agendar Avaliação Gratuita',
    ctaUrl: 'https://wa.me/551999990000',
    image: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=800&q=80',
    imageAlt: 'Imagem profissional',
    badge: 'Atendimento Humanizado',
    variant: 'split-left',
    background: 'white',
  }, null, 2);
  writeFileSync(join(repoDir, 'src', 'content', slug, 'hero.json'), heroContent);

  // Gerar services.json
  const servicesContent = JSON.stringify({
    sectionTitle: 'Nossos Serviços',
    sectionSubtitle: 'Oferecemos soluções completas para suas necessidades.',
    items: [
      { name: 'Consultoria', description: 'Atendimento personalizado para suas necessidades.', icon: 'star', price: 'Sob consulta', highlight: true },
      { name: 'Assessoria', description: 'Acompanhamento completo do seu caso.', icon: 'shield', highlight: false },
    ],
    variant: 'cards',
    background: 'gray',
  }, null, 2);
  writeFileSync(join(repoDir, 'src', 'content', slug, 'services.json'), servicesContent);

  // Gerar benefits.json
  const benefitsContent = JSON.stringify({
    sectionTitle: 'Por que nos escolher?',
    items: [
      { icon: 'star', title: 'Profissionais Qualificados', description: 'Equipe experiente e dedicada.' },
      { icon: 'shield', title: 'Atendimento Personalizado', description: 'Cada cliente é único para nós.' },
      { icon: 'heart', title: 'Resultados Comprovados', description: 'Milhares de clientes satisfeitos.' },
    ],
    variant: 'icons',
    background: 'white',
  }, null, 2);
  writeFileSync(join(repoDir, 'src', 'content', slug, 'benefits.json'), benefitsContent);

  // Gerar testimonials.json
  const testimonialsContent = JSON.stringify({
    sectionTitle: 'O que dizem nossos clientes',
    items: [
      { name: 'Cliente Satisfeito', role: 'Cliente', text: 'Excelente atendimento e resultados!', rating: 5 },
    ],
    variant: 'grid',
    background: 'gray',
  }, null, 2);
  writeFileSync(join(repoDir, 'src', 'content', slug, 'testimonials.json'), testimonialsContent);

  // Gerar faq.json
  const faqContent = JSON.stringify({
    sectionTitle: 'Perguntas Frequentes',
    items: [
      { question: 'Vocês atendemconvênio?', answer: 'Sim, trabalhamos com diversos convênios. Consulte-nos.' },
      { question: 'Como agendar?', answer: 'Entre em contato pelo WhatsApp ou email.' },
    ],
    variant: 'accordion',
    background: 'white',
  }, null, 2);
  writeFileSync(join(repoDir, 'src', 'content', slug, 'faq.json'), faqContent);

  // Gerar cta.json
  const ctaContent = JSON.stringify({
    title: 'Pronto para começar?',
    description: 'Entre em contato e agende sua avaliação gratuita.',
    primaryCta: { label: 'Agendar', href: 'https://wa.me/551999990000' },
    variant: 'gradient',
    background: 'brand',
  }, null, 2);
  writeFileSync(join(repoDir, 'src', 'content', slug, 'cta.json'), ctaContent);

  // Gerar about.json
  const aboutContent = JSON.stringify({
    variant: 'professional',
    title: 'Sobre ${data.clientName}',
    description: 'Somos uma empresa dedicada a oferecer soluções de qualidade.',
    image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=800&q=80',
    stats: [
      { label: 'Anos de experiência', value: '10+' },
      { label: 'Clientes atendidos', value: '1000+' },
    ],
    background: 'white',
  }, null, 2);
  writeFileSync(join(repoDir, 'src', 'content', slug, 'about.json'), aboutContent);

  // Gerar contact.json
  const contactContent = JSON.stringify({
    sectionTitle: 'Entre em Contato',
    sectionSubtitle: 'Estamos prontos para atender você.',
    whatsapp: '551999990000',
    email: 'contato@seudominio.com.br',
    background: 'gray',
  }, null, 2);
  writeFileSync(join(repoDir, 'src', 'content', slug, 'contact.json'), contactContent);

  // Atualizar public/admin/config.yml
  const configYmlPath = join(repoDir, 'public', 'admin', 'config.yml');
  if (existsSync(configYmlPath)) {
    let configYml = readFileSync(configYmlPath, 'utf-8');
    configYml = configYml
      .replace(/GITHUB_OWNER/g, owner)
      .replace(/GITHUB_REPO/g, slug)
      .replace(/SLUG_CLIENTE/g, slug)
      .replace(/OAUTH_WORKER_URL/g, `https://cms-oauth-${slug}}.${process.env.CF_WORKER_SUBDOMAIN || 'ofabianosm'}.workers.dev`);
    writeFileSync(configYmlPath, configYml);
  }

  log('✅ Arquivos do cliente gerados');
}

// ─── ETAPA 1 — Criar/Clonar Repo ─────────────────────────────────────────────

async function setupRepo(data) {
  const { slug } = data;
  const owner = process.env.GH_OWNER || run('gh api user --jq .login');
  const fullName = `${owner}/${slug}`;
  const repoDir = join(REPOS_DIR, slug);

  log('📦 ETAPA 1 — Configurando repositório...');

  // Verificar se repo existe no GitHub
  let exists = false;
  try {
    const result = run(`gh repo view ${fullName} --jq .name`, { throw: true, stdio: 'pipe' });
    exists = (result === slug);
  } catch {
    exists = false;
  }

  if (exists) {
    log(`⚠️  Repo ${fullName} já existe. Clonando...`);
    if (existsSync(repoDir)) rmSync(repoDir, { recursive: true });
    const cloneCmd = process.platform === 'win32'
      ? `git clone "https://github.com/${fullName}.git" "${repoDir}"`
      : `git clone https://github.com/${fullName}.git ${repoDir}`;
    run(cloneCmd);
  } else {
    log(`📋 Criando novo repo: ${fullName}`);
    // Criar repo vazio no GitHub
    run(`gh repo create ${slug} --public`);

    // Copiar boilerplate
    mkdirSync(repoDir, { recursive: true });
    copyBoilerplate(repoDir);
    generateClientFiles(repoDir, data);

    // Inicializar git e fazer push
    run('git init -b main', { cwd: repoDir });
    run('git add .', { cwd: repoDir });
    run('git commit -m "feat: setup inicial do cliente"', { cwd: repoDir });
    run(`git remote add origin https://github.com/${fullName}.git`, { cwd: repoDir });
    run('git push -u origin main', { cwd: repoDir });
  }

  return { repoDir, fullName };
}

// ─── ETAPA 2 — Deploy Cloudflare Pages ────────────────────────────────────────

async function deployPages(data, repoDir) {
  const { slug } = data;
  const cfAccountId = process.env.CLOUDFLARE_ACCOUNT_ID;

  log('🌤️  ETAPA 2 — Deployando para Cloudflare Pages...');

  if (!cfAccountId) {
    log('⚠️  CLOUDFLARE_ACCOUNT_ID não configurado. Pulando deploy de Pages.');
    log('   Faça o deploy manualmente via dashboard ou:');
    log(`   wrangler pages deploy ${join(repoDir, 'dist')}`);
    return;
  }

  // Build local primeiro
  log('   Buildando site...');
  run('npm install', { cwd: repoDir });
  run('npm run build', { cwd: repoDir });

  // Deploy para Cloudflare Pages
  try {
    run(`npx wrangler pages deploy dist --project-name=${slug}`, {
      cwd: repoDir,
      env: { CLOUDFLARE_ACCOUNT_ID: cfAccountId }
    });
    log(`✅ Site deployado: https://${slug}.pages.dev`);
  } catch (e) {
    log('⚠️  Deploy falhou. Faça manualmente via dashboard.');
  }
}

// ─── ETAPA 3 — Deploy Worker OAuth ───────────────────────────────────────────

async function deployWorker(data) {
  const { slug } = data;
  const cfAccountId = process.env.CLOUDFLARE_ACCOUNT_ID;

  log('🔐 ETAPA 3 — Deployando Cloudflare Worker OAuth...');

  if (!cfAccountId) {
    log('⚠️  CLOUDFLARE_ACCOUNT_ID não configurado. Pulando Worker.');
    return;
  }

  try {
    run(`npx wrangler deploy --name cms-oauth-${slug}`, {
      cwd: ROOT,
      env: { CLOUDFLARE_ACCOUNT_ID: cfAccountId }
    });
    const workerUrl = `https://cms-oauth-${slug}.${process.env.CF_WORKER_SUBDOMAIN || 'ofabianosm'}.workers.dev`;
    log(`✅ Worker deployado: ${workerUrl}`);
    return workerUrl;
  } catch (e) {
    log('⚠️  Worker deploy falhou. Deploye manualmente via:');
    log(`   wrangler deploy --name cms-oauth-${slug}`);
  }
}

// ─── RESUMO ──────────────────────────────────────────────────────────────────

function showSummary(data, workerUrl) {
  const { slug, clientName, domain } = data;

  console.log(`
╔══════════════════════════════════════════════════╗
║          ✅ Cliente ativado com sucesso!          ║
╠══════════════════════════════════════════════════╣
║ Nome:    ${clientName}
║ Repo:    github.com/${process.env.GH_OWNER || 'owner'}/${slug}
║ Site:    https://${domain}
║ Admin:   https://${domain}/admin
║ Worker:   ${workerUrl || 'não deployado'}
╠══════════════════════════════════════════════════╣
║  Para configurar OAuth do CMS:                   ║
║  1. Acesse https://dash.cloudflare.com           ║
║  2. Vá no Worker → Variables                    ║
║  3. Configure GITHUB_CLIENT_ID e SECRET         ║
║  4. Acesse /admin e faça login com GitHub       ║
╚══════════════════════════════════════════════════╝
`);
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('🚀 Ativação de cliente — Boilerplate Astro Landing\n');

  // Perguntar modo
  const { mode } = await inquirer.prompt([{
    type: 'list',
    name: 'mode',
    message: 'Qual modo de ativação?',
    choices: [
      { name: '🚀 Cliente real', value: 'real' },
      { name: '🎲 Cliente fictício (teste rápido)', value: 'fake' },
    ],
  }]);

  // Carregar .env
  const env = loadEnv();
  Object.assign(process.env, env);

  let data;

  if (mode === 'fake') {
    data = generateFakeClient();
    console.log(`\n🎲 Cliente fictício: ${data.clientName}`);
  } else {
    const { clientName, domain, niche, city, state } = await inquirer.prompt([
      { type: 'input', name: 'clientName', message: 'Nome do cliente:' },
      { type: 'input', name: 'domain', message: 'Domínio (ex: cliente.com.br):' },
      { type: 'list', name: 'niche', message: 'Nicho:', choices: NICHES.map(n => n.slug) },
      { type: 'input', name: 'city', message: 'Cidade:' },
      { type: 'input', name: 'state', message: 'Estado (sigla):' },
    ]);
    data = { slug: domain.split('.')[0], clientName, domain, niche, city, state, isFake: false };
  }

  // ETAPA 1: Setup repo
  const { repoDir } = await setupRepo(data);

  // ETAPA 2: Deploy Cloudflare Pages
  await deployPages(data, repoDir);

  // ETAPA 3: Deploy Worker
  const workerUrl = await deployWorker(data);

  // Resumo
  showSummary(data, workerUrl);
}

main().catch(err => {
  console.error('\n❌ Erro:', err.message);
  process.exit(1);
});
