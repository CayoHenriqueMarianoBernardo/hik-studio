/**
 * Dados iniciais: pacotes, opções do orçamento, agenda e o primeiro admin (via ADMIN_*).
 * Só preenche o que estiver vazio, então pode rodar de novo sem apagar suas edições.
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { hash } from "@node-rs/argon2";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

async function main() {
  await db.settings.upsert({ where: { id: 1 }, create: { id: 1 }, update: {} });

  if ((await db.package.count()) === 0) {
    await db.package.createMany({
      data: [
        {
          name: "Essencial",
          tagline: "Uma página que apresenta e converte.",
          fromPriceCents: 120000,
          deliveryDays: 7,
          sortOrder: 1,
          features: ["Landing page de alta conversão", "Design sob medida, sem template", "Botão direto para o WhatsApp", "Otimizado para celular e Google", "Domínio e publicação configurados"],
        },
        {
          name: "Profissional",
          tagline: "O site completo do seu negócio.",
          fromPriceCents: 280000,
          deliveryDays: 15,
          sortOrder: 2,
          highlighted: true,
          features: ["Até 5 páginas", "Painel para editar textos e fotos", "Formulários e agendamento", "SEO técnico e Google Analytics", "Login protegido e dados validados", "30 dias de suporte após a entrega"],
        },
        {
          name: "Sob medida",
          tagline: "Sistema web com regras do seu jeito.",
          fromPriceCents: 600000,
          deliveryDays: 30,
          sortOrder: 3,
          features: ["Área de clientes e painel administrativo", "Vendas, reservas, ingressos ou convites", "Banco de dados e integrações", "Testes automatizados", "Segurança revisada ponta a ponta", "Acompanhamento semanal do projeto"],
        },
      ],
    });
  }

  if ((await db.quoteOption.count()) === 0) {
    let order = 0;
    await db.quoteOption.createMany({
      data: [
        { kind: "BASE", label: "Landing page", description: "Uma página longa para apresentar e vender.", icon: "rocket", priceCents: 120000, days: 5, sortOrder: order++ },
        { kind: "BASE", label: "Site institucional", description: "Várias páginas para o seu negócio.", icon: "building-2", priceCents: 220000, days: 10, sortOrder: order++ },
        { kind: "BASE", label: "Site para evento", description: "Casamento, festa ou formatura com convites e RSVP.", icon: "party-popper", priceCents: 250000, days: 12, sortOrder: order++ },
        { kind: "BASE", label: "Loja virtual", description: "Catálogo, carrinho e pagamento online.", icon: "shopping-bag", priceCents: 450000, days: 20, sortOrder: order++ },
        { kind: "BASE", label: "Sistema sob medida", description: "Plataforma com regras do seu negócio.", icon: "cpu", priceCents: 600000, days: 25, sortOrder: order++ },

        { kind: "ADDON", label: "Painel administrativo", description: "Edite conteúdo sem mexer em código.", icon: "sliders-horizontal", priceCents: 90000, days: 4, sortOrder: order++ },
        { kind: "ADDON", label: "Agendamento online", description: "Clientes marcam horário sozinhos.", icon: "calendar-check", priceCents: 70000, days: 3, sortOrder: order++ },
        { kind: "ADDON", label: "Pagamento online", description: "PIX e cartão com gateway seguro.", icon: "credit-card", priceCents: 80000, days: 3, sortOrder: order++ },
        { kind: "ADDON", label: "Área de clientes", description: "Cadastro, login e conteúdo exclusivo.", icon: "users", priceCents: 110000, days: 5, sortOrder: order++ },
        { kind: "ADDON", label: "Blog", description: "Artigos para atrair gente pelo Google.", icon: "newspaper", priceCents: 50000, days: 2, sortOrder: order++ },
        { kind: "ADDON", label: "Integração com WhatsApp", description: "Mensagens prontas e avisos automáticos.", icon: "message-circle", priceCents: 30000, days: 1, sortOrder: order++ },
        { kind: "ADDON", label: "Site em dois idiomas", description: "Português e inglês.", icon: "languages", priceCents: 60000, days: 3, sortOrder: order++ },
        { kind: "ADDON", label: "Animações premium", description: "Movimento e microinterações marcantes.", icon: "sparkles", priceCents: 50000, days: 2, sortOrder: order++ },

        { kind: "URGENCY", label: "Sem pressa", description: "Prazo folgado, preço menor.", icon: "leaf", pricePercent: -10, daysPercent: 140, sortOrder: order++ },
        { kind: "URGENCY", label: "Normal", description: "O ritmo ideal para qualidade.", icon: "gauge", pricePercent: 0, daysPercent: 100, sortOrder: order++ },
        { kind: "URGENCY", label: "Urgente", description: "Prioridade total na minha agenda.", icon: "zap", pricePercent: 35, daysPercent: 60, sortOrder: order++ },
      ],
    });
  }

  if ((await db.availabilityRule.count()) === 0) {
    const data = [];
    for (let weekday = 1; weekday <= 5; weekday++) {
      data.push({ weekday, startMinute: 9 * 60, endMinute: 12 * 60 }, { weekday, startMinute: 14 * 60, endMinute: 18 * 60 });
    }
    await db.availabilityRule.createMany({ data });
  }

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (email && password.length >= 12 && (await db.adminUser.count()) === 0) {
    const passwordHash = await hash(password, { memoryCost: 19456, timeCost: 2, parallelism: 1 });
    await db.adminUser.create({ data: { email, name: process.env.ADMIN_NAME || "Administrador", passwordHash } });
    console.log("Admin criado:", email);
  }
  console.log("Seed concluído.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
