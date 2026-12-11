import { createClient } from "@supabase/supabase-js";
import {
  APPROVED_BOOKS,
  APPROVED_CONTENT_SECTIONS,
  APPROVED_PILLARS,
  APPROVED_PROGRAM_AREAS,
  APPROVED_SITE_SETTINGS,
} from "../src/lib/content/approved-seed.ts";
import {
  DRAFT_BOOKS_SEED,
  DRAFT_EVENTS_SEED,
  DRAFT_MENTORSHIPS_SEED,
  DRAFT_PROJECTS_SEED,
  DRAFT_ROADMAP_SEED,
  INITIAL_EDITORIAL_NOTES_SEED,
} from "../src/lib/content/admin-drafts-seed.ts";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY;

if (!supabaseUrl || !secretKey) {
  console.error(
    "Erro: defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SECRET_KEY em .env.local antes de executar npm run seed."
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, secretKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function run() {
  console.log("Iniciando seed idempotente de Conexão que Muda Vidas (Plataforma 2.0)...");

  const { error: settingsError } = await supabase
    .from("site_settings")
    .upsert(APPROVED_SITE_SETTINGS, { onConflict: "id" });
  if (settingsError) throw settingsError;

  const { error: pillarsError } = await supabase
    .from("pillars")
    .upsert(APPROVED_PILLARS, { onConflict: "slug" });
  if (pillarsError) throw pillarsError;

  const { error: areasError } = await supabase
    .from("program_areas")
    .upsert(APPROVED_PROGRAM_AREAS, { onConflict: "slug" });
  if (areasError) throw areasError;

  const { error: sectionsError } = await supabase
    .from("content_sections")
    .upsert(APPROVED_CONTENT_SECTIONS, { onConflict: "page_key,section_key" });
  if (sectionsError) throw sectionsError;

  const allBooks = [...APPROVED_BOOKS, ...DRAFT_BOOKS_SEED];
  const { error: booksError } = await supabase
    .from("books")
    .upsert(allBooks, { onConflict: "slug" });
  if (booksError) throw booksError;

  const { error: mentorshipsError } = await supabase
    .from("mentorships")
    .upsert(DRAFT_MENTORSHIPS_SEED, { onConflict: "slug" });
  if (mentorshipsError) throw mentorshipsError;

  const { error: eventsError } = await supabase
    .from("events")
    .upsert(DRAFT_EVENTS_SEED, { onConflict: "slug" });
  if (eventsError) throw eventsError;

  const { error: projectsError } = await supabase
    .from("projects")
    .upsert(DRAFT_PROJECTS_SEED, { onConflict: "slug" });
  if (projectsError) throw projectsError;

  const { error: roadmapError } = await supabase
    .from("roadmap_milestones")
    .upsert(DRAFT_ROADMAP_SEED, { onConflict: "id" });
  if (roadmapError) throw roadmapError;

  const { error: notesError } = await supabase
    .from("editorial_notes")
    .upsert(INITIAL_EDITORIAL_NOTES_SEED, { onConflict: "entity_type,entity_id" });
  if (notesError) throw notesError;

  const adminEmail = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
  if (adminEmail) {
    const { data: usersData, error: listErr } = await supabase.auth.admin.listUsers({
      page: 1,
      perPage: 200,
    });
    if (listErr) throw listErr;
    const found = usersData.users.find(
      (u) => u.email?.toLowerCase() === adminEmail
    );
    if (!found) {
      console.warn(
        `Aviso: usuário ${adminEmail} não encontrado no Supabase Auth. Crie o usuário no painel do Supabase Auth e execute o seed novamente.`
      );
    } else {
      const { error: adminErr } = await supabase.from("admin_users").upsert(
        {
          user_id: found.id,
          email: adminEmail,
          role: "owner",
        },
        { onConflict: "user_id" }
      );
      if (adminErr) throw adminErr;
      console.log(`Administrador inicial provisionado com papel owner: ${adminEmail}`);
    }
  }

  console.log(
    "Seed 2.0 concluído com sucesso (pilares, frentes, livros, seções aprovadas e rascunhos privados)."
  );
}

run().catch((err) => {
  console.error("Falha ao executar seed:", err);
  process.exit(1);
});
