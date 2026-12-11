import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";

const MIGRATIONS_DIR = path.join(process.cwd(), "supabase", "migrations");

const ADMIN_UID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const EDITOR_UID = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";
const REGULAR_USER_UID = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

const BOOK_PUB_ID = "11111111-1111-4111-8111-111111111101";
const BOOK_PUB_2_ID = "11111111-1111-4111-8111-111111111102";
const BOOK_DRAFT_ID = "11111111-1111-4111-8111-111111111105";
const MENTORSHIP_BOOK1_ID = "33333333-3333-4333-8333-333333333301";
const MENTORSHIP_BOOK2_ID = "33333333-3333-4333-8333-333333333302";
const MENTORSHIP_GERAL_ID = "33333333-3333-4333-8333-333333333399";
const PILLAR_PUB_ID = "77777777-7777-4777-8777-777777777701";
const PILLAR_DRAFT_ID = "77777777-7777-4777-8777-777777777799";

async function setupDatabase() {
  const db = new PGlite();
  const migrationFiles = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((file) => file.endsWith(".sql") && !file.includes("storage_policies"))
    .sort();

  for (const file of migrationFiles) {
    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), "utf8");
    await db.exec(sql);
  }

  // Provisiona owner, editor, pilares, livros, mentorias (livro + geral), oportunidades, parceiros, roadmap, auditoria e contato
  await db.exec(`
    INSERT INTO public.admin_users (user_id, email, role) VALUES
      ('${ADMIN_UID}', 'admin@exemplo.test', 'owner'),
      ('${EDITOR_UID}', 'editor@exemplo.test', 'editor');

    INSERT INTO public.pillars (id, slug, title, short_description, icon_key, sort_order, is_published)
    VALUES
      ('${PILLAR_PUB_ID}', 'direito-e-cidadania', 'Direito e cidadania', 'Educação sobre direitos.', 'balanca', 1, true),
      ('${PILLAR_DRAFT_ID}', 'pilar-rascunho', 'Pilar rascunho', 'Apenas interno.', 'maos', 2, false);

    INSERT INTO public.opportunities (slug, title, summary, kind, moderation_status, is_published)
    VALUES
      ('oportunidade-triagem', 'Em triagem', 'Aguardando aprovação.', 'negocio', 'em_triagem', true),
      ('oportunidade-aprovada', 'Aprovada', 'Publicada após moderação.', 'feira', 'aprovada', true);

    INSERT INTO public.partners (name, category, description, is_confirmed, is_published)
    VALUES
      ('Parceiro Não Confirmado', 'ensino', 'Ainda em conversa.', false, true),
      ('Parceiro Confirmado', 'editora', 'Parceria formalizada.', true, true);

    INSERT INTO public.roadmap_milestones (phase_order, title, description, period_label, status, is_public)
    VALUES
      (1, 'Fundação', 'Rascunho interno.', 'Mês 1', 'rascunho', true),
      (2, 'Marco Público', 'Aprovado para divulgação.', 'Mês 2', 'aprovado', true);

    INSERT INTO public.audit_logs (actor_id, actor_email, action, entity_type, entity_id)
    VALUES ('${ADMIN_UID}', 'admin@exemplo.test', 'seed', 'site', '1');

    INSERT INTO public.books (
      id, slug, title, author_credits, simone_role, short_description, full_description,
      cover_alt, editorial_status, is_published, is_archived, sort_order
    ) VALUES
      ('${BOOK_PUB_ID}', 'da-dor-a-sua-maior-forca', 'Da Dor a Sua Maior Força', 'Simone Rodrigues', 'autora',
       'Apresentação curta confirmada.', 'Descrição completa confirmada.', 'Capa Da Dor', 'disponivel', true, false, 1),
      ('${BOOK_PUB_2_ID}', 'ela-infinito-movimento-volume-2', 'ELA Vol. 2', 'Coautoria Simone Rodrigues', 'coautora',
       'Apresentação curta ELA.', 'Descrição completa ELA.', 'Capa ELA', 'disponivel', true, false, 2),
      ('${BOOK_DRAFT_ID}', 'novo-projeto-coautoria', 'Novo Projeto Rascunho', 'Simone Rodrigues', 'organizadora',
       'Rascunho interno.', 'Conteúdo ainda em definição.', 'Sem capa', 'em_preparacao', false, false, 3);

    INSERT INTO public.mentorships (id, book_id, mentorship_kind, focus_area, slug, title, summary, is_published)
    VALUES
      ('${MENTORSHIP_BOOK1_ID}', '${BOOK_PUB_ID}', 'livro', 'autoconhecimento', 'mentoria-da-dor', 'Mentoria Da Dor', 'Resumo rascunho 1', false),
      ('${MENTORSHIP_BOOK2_ID}', '${BOOK_PUB_2_ID}', 'livro', 'posicionamento', 'mentoria-ela', 'Mentoria ELA', 'Resumo publicada 2', true),
      ('${MENTORSHIP_GERAL_ID}', NULL, 'geral', 'empreendedorismo', 'mentoria-empreender', 'Mentoria Empreender', 'Mentoria geral de desenvolvimento.', true);

    INSERT INTO public.media_assets (bucket, storage_path, public_url, alt_text, mime_type, is_public)
    VALUES
      ('public-media', '2026-12/pub.jpg', 'https://cdn.exemplo.test/pub.jpg', 'Imagem pública', 'image/jpeg', true),
      ('private-media', '2026-12/priv.jpg', null, 'Rascunho privado', 'image/jpeg', false);

    INSERT INTO public.editorial_notes (entity_type, entity_id, internal_notes)
    VALUES ('book', '${BOOK_DRAFT_ID}', 'Nota estritamente interna.');

    INSERT INTO public.inquiries (
      submission_token, category, name, email, book_id, source_path
    ) VALUES (
      '99999999-9999-4999-8999-999999999901', 'mentoria', 'Visitante Teste', 'visitante@exemplo.test',
      '${BOOK_PUB_ID}', '/livros/da-dor-a-sua-maior-forca'
    );
  `);

  return db;
}

test("RLS: visitante anon lê apenas registros públicos aprovados e não acessa contatos, rascunhos, triagem, não confirmados ou auditoria", async () => {
  const db = await setupDatabase();
  try {
    await db.transaction(async (tx) => {
      await tx.exec(`SET LOCAL ROLE anon;`);

      const pillars = await tx.query<{ slug: string }>(
        `SELECT slug FROM public.pillars ORDER BY sort_order;`
      );
      assert.deepEqual(
        pillars.rows.map((r) => r.slug),
        ["direito-e-cidadania"],
        "Apenas pilares publicados aparecem para anon"
      );

      const opps = await tx.query<{ slug: string }>(`SELECT slug FROM public.opportunities;`);
      assert.deepEqual(
        opps.rows.map((r) => r.slug),
        ["oportunidade-aprovada"],
        "Oportunidades em triagem não vazam para anon"
      );

      const partners = await tx.query<{ name: string }>(`SELECT name FROM public.partners;`);
      assert.deepEqual(
        partners.rows.map((r) => r.name),
        ["Parceiro Confirmado"],
        "Parceiros não confirmados não vazam para anon"
      );

      const roadmap = await tx.query<{ title: string }>(`SELECT title FROM public.roadmap_milestones;`);
      assert.deepEqual(
        roadmap.rows.map((r) => r.title),
        ["Marco Público"],
        "Marcos em rascunho nunca aparecem para anon mesmo se is_public=true"
      );

      const books = await tx.query<{ slug: string }>(
        `SELECT slug FROM public.books ORDER BY sort_order;`
      );
      assert.deepEqual(
        books.rows.map((r) => r.slug),
        ["da-dor-a-sua-maior-forca", "ela-infinito-movimento-volume-2"]
      );

      const media = await tx.query<{ bucket: string }>(`SELECT bucket FROM public.media_assets;`);
      assert.deepEqual(media.rows.map((r) => r.bucket), ["public-media"]);

      await tx.exec(`SAVEPOINT sp_inq_select;`);
      await assert.rejects(() => tx.query(`SELECT * FROM public.inquiries;`), /permission denied/i);
      await tx.exec(`ROLLBACK TO SAVEPOINT sp_inq_select;`);

      await tx.exec(`SAVEPOINT sp_inq_insert;`);
      await assert.rejects(
        () =>
          tx.query(
            `INSERT INTO public.inquiries (submission_token, category, name, email) VALUES ('99999999-9999-4999-8999-999999999999', 'geral', 'Bypass', 'bypass@test.com');`
          ),
        /permission denied/i
      );
      await tx.exec(`ROLLBACK TO SAVEPOINT sp_inq_insert;`);

      await tx.exec(`SAVEPOINT sp_notes_select;`);
      await assert.rejects(() => tx.query(`SELECT * FROM public.editorial_notes;`), /permission denied/i);
      await tx.exec(`ROLLBACK TO SAVEPOINT sp_notes_select;`);

      await tx.exec(`SAVEPOINT sp_audit_select;`);
      await assert.rejects(() => tx.query(`SELECT * FROM public.audit_logs;`), /permission denied/i);
      await tx.exec(`ROLLBACK TO SAVEPOINT sp_audit_select;`);
    });
  } finally {
    await db.close();
  }
});

test("RLS: usuário autenticado comum não lê contatos, rascunhos, notas nem auditoria e não altera conteúdo", async () => {
  const db = await setupDatabase();
  try {
    await db.transaction(async (tx) => {
      await tx.exec(`
        SET LOCAL ROLE authenticated;
        SET LOCAL "request.jwt.claim.sub" = '${REGULAR_USER_UID}';
      `);

      assert.equal((await tx.query(`SELECT * FROM public.inquiries;`)).rows.length, 0);
      assert.equal((await tx.query(`SELECT * FROM public.editorial_notes;`)).rows.length, 0);
      assert.equal((await tx.query(`SELECT * FROM public.audit_logs;`)).rows.length, 0);
      assert.equal((await tx.query(`SELECT slug FROM public.books;`)).rows.length, 2);

      const updateRes = await tx.query(
        `UPDATE public.books SET title = 'Hackeado' WHERE id = '${BOOK_PUB_ID}' RETURNING id;`
      );
      assert.equal(updateRes.rows.length, 0);
    });
  } finally {
    await db.close();
  }
});

test("RLS: papel editor edita pilares e livros e grava auditoria própria, mas NÃO lê contatos nem audit_logs", async () => {
  const db = await setupDatabase();
  try {
    await db.transaction(async (tx) => {
      await tx.exec(`
        SET LOCAL ROLE authenticated;
        SET LOCAL "request.jwt.claim.sub" = '${EDITOR_UID}';
      `);

      // Editor lê o próprio registro em admin_users para autenticação
      const selfRole = await tx.query<{ role: string }>(
        `SELECT role FROM public.admin_users WHERE user_id = '${EDITOR_UID}';`
      );
      assert.equal(selfRole.rows[0]?.role, "editor");

      // Editor consegue editar pilares e livros
      const pillarEdit = await tx.query<{ title: string }>(
        `UPDATE public.pillars SET title = 'Direito e Cidadania Atualizado' WHERE id = '${PILLAR_PUB_ID}' RETURNING title;`
      );
      assert.equal(pillarEdit.rows[0]?.title, "Direito e Cidadania Atualizado");

      const bookEdit = await tx.query<{ is_published: boolean }>(
        `UPDATE public.books SET is_published = true WHERE id = '${BOOK_DRAFT_ID}' RETURNING is_published;`
      );
      assert.equal(bookEdit.rows[0]?.is_published, true);

      // Editor pode registrar log de auditoria com o próprio actor_id (sem RETURNING, pois não pode ler audit_logs)
      await tx.query(
        `INSERT INTO public.audit_logs (actor_id, actor_email, action, entity_type, entity_id)
         VALUES ('${EDITOR_UID}', 'editor@exemplo.test', 'update', 'pillar', '${PILLAR_PUB_ID}');`
      );

      // Editor NÃO vê contatos, notas internas nem audit_logs
      assert.equal(
        (await tx.query(`SELECT * FROM public.inquiries;`)).rows.length,
        0,
        "Editor não pode ler contatos"
      );
      assert.equal(
        (await tx.query(`SELECT * FROM public.audit_logs;`)).rows.length,
        0,
        "Editor não pode ler audit_logs"
      );
      assert.equal(
        (await tx.query(`SELECT * FROM public.editorial_notes;`)).rows.length,
        0,
        "Editor não pode ler editorial_notes"
      );
    });
  } finally {
    await db.close();
  }
});

test("RLS: administrador autorizado edita, publica/despublica livros, acompanha contatos e lê auditoria", async () => {
  const db = await setupDatabase();
  try {
    await db.transaction(async (tx) => {
      await tx.exec(`
        SET LOCAL ROLE authenticated;
        SET LOCAL "request.jwt.claim.sub" = '${ADMIN_UID}';
      `);

      assert.equal((await tx.query(`SELECT id FROM public.books;`)).rows.length, 3);
      assert.equal((await tx.query(`SELECT internal_notes FROM public.editorial_notes;`)).rows.length, 1);
      assert.equal((await tx.query(`SELECT id FROM public.audit_logs;`)).rows.length, 1);

      const published = await tx.query<{ is_published: boolean }>(
        `UPDATE public.books SET is_published = true WHERE id = '${BOOK_DRAFT_ID}' RETURNING is_published;`
      );
      assert.equal(published.rows[0]?.is_published, true);

      const inqUpdate = await tx.query<{ status: string }>(
        `UPDATE public.inquiries SET status = 'proposta_enviada', internal_notes = 'Proposta enviada' RETURNING status;`
      );
      assert.equal(inqUpdate.rows[0]?.status, "proposta_enviada");
    });
  } finally {
    await db.close();
  }
});

test("Integridade relacional 2.0: mentorias livro/geral, livro proposto sem link de compra e trigger de inquiries", async () => {
  const db = await setupDatabase();
  try {
    // Mentoria tipo livro sem book_id deve falhar
    await assert.rejects(
      () =>
        db.query(
          `INSERT INTO public.mentorships (book_id, mentorship_kind, slug, title, summary)
           VALUES (NULL, 'livro', 'sem-livro', 'Inválida', 'Sem livro');`
        ),
      /chk_mentorships_livro_requires_book|check constraint/i
    );

    // Livro com status 'proposto' e purchase_url preenchido deve falhar
    await assert.rejects(
      () =>
        db.query(
          `INSERT INTO public.books (
             slug, title, author_credits, simone_role, short_description, full_description,
             cover_alt, editorial_status, purchase_url
           ) VALUES (
             'coletivo-invalido', 'Inválido', 'Simone', 'organizadora',
             'Resumo teste.', 'Descrição completa.', 'Sem capa', 'proposto', 'https://loja.exemplo.test/livro'
           );`
        ),
      /chk_books_proposto_no_purchase|check constraint/i
    );

    // Contato mentoria exige book_id
    await assert.rejects(
      () =>
        db.query(
          `INSERT INTO public.inquiries (submission_token, category, name, email, book_id)
           VALUES ('99999999-9999-4999-8999-999999999902', 'mentoria', 'Ana', 'ana@test.com', NULL);`
        ),
      /mentoria_requires_book_id|check constraint/i
    );

    // Contato mentoria com mentoria de outro livro falha
    await assert.rejects(
      () =>
        db.query(
          `INSERT INTO public.inquiries (submission_token, category, name, email, book_id, mentorship_id)
           VALUES ('99999999-9999-4999-8999-999999999903', 'mentoria', 'Ana', 'ana@test.com', '${BOOK_PUB_ID}', '${MENTORSHIP_BOOK2_ID}');`
        ),
      /mentorship_book_mismatch/i
    );

    // Contato mentoria (de livro) com mentoria geral falha
    await assert.rejects(
      () =>
        db.query(
          `INSERT INTO public.inquiries (submission_token, category, name, email, book_id, mentorship_id)
           VALUES ('99999999-9999-4999-8999-999999999904', 'mentoria', 'Ana', 'ana@test.com', '${BOOK_PUB_ID}', '${MENTORSHIP_GERAL_ID}');`
        ),
      /mentorship_book_mismatch/i
    );

    // Contato mentoria_geral com mentoria tipo livro falha
    await assert.rejects(
      () =>
        db.query(
          `INSERT INTO public.inquiries (submission_token, category, name, email, book_id, mentorship_id)
           VALUES ('99999999-9999-4999-8999-999999999905', 'mentoria_geral', 'Ana', 'ana@test.com', NULL, '${MENTORSHIP_BOOK2_ID}');`
        ),
      /mentorship_book_mismatch/i
    );

    // Contato mentoria_geral com mentoria tipo geral funciona
    const validGeral = await db.query<{ id: string }>(
      `INSERT INTO public.inquiries (submission_token, category, name, email, book_id, mentorship_id)
       VALUES ('99999999-9999-4999-8999-999999999906', 'mentoria_geral', 'Ana', 'ana@test.com', NULL, '${MENTORSHIP_GERAL_ID}')
       RETURNING id;`
    );
    assert.equal(validGeral.rows.length, 1);

    // Contato sem canal de retorno falha
    await assert.rejects(
      () =>
        db.query(
          `INSERT INTO public.inquiries (submission_token, category, name, email, whatsapp)
           VALUES ('99999999-9999-4999-8999-999999999907', 'geral', 'Sem Canal', NULL, NULL);`
        ),
      /check constraint/i
    );
  } finally {
    await db.close();
  }
});
