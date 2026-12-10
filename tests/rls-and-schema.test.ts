import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";

const MIGRATION_PATH = path.join(
  process.cwd(),
  "supabase",
  "migrations",
  "202612100001_initial_schema.sql"
);

const ADMIN_UID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const REGULAR_USER_UID = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const BOOK_PUB_ID = "11111111-1111-4111-8111-111111111101";
const BOOK_PUB_2_ID = "11111111-1111-4111-8111-111111111102";
const BOOK_DRAFT_ID = "11111111-1111-4111-8111-111111111104";
const MENTORSHIP_BOOK1_ID = "33333333-3333-4333-8333-333333333301";
const MENTORSHIP_BOOK2_ID = "33333333-3333-4333-8333-333333333302";

async function setupDatabase() {
  const db = new PGlite();
  const sql = fs.readFileSync(MIGRATION_PATH, "utf8");
  await db.exec(sql);

  // Provisiona admin, livros (publicado + rascunho), mentorias, mídia privada, nota interna e contato
  await db.exec(`
    INSERT INTO public.admin_users (user_id, email, role)
    VALUES ('${ADMIN_UID}', 'admin@exemplo.test', 'owner');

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

    INSERT INTO public.mentorships (id, book_id, slug, title, summary, is_published)
    VALUES
      ('${MENTORSHIP_BOOK1_ID}', '${BOOK_PUB_ID}', 'mentoria-da-dor', 'Mentoria Da Dor', 'Resumo rascunho 1', false),
      ('${MENTORSHIP_BOOK2_ID}', '${BOOK_PUB_2_ID}', 'mentoria-ela', 'Mentoria ELA', 'Resumo publicada 2', true);

    INSERT INTO public.media_assets (bucket, storage_path, public_url, alt_text, mime_type, is_public)
    VALUES
      ('public-media', '2026-12/pub.jpg', 'https://cdn.exemplo.test/pub.jpg', 'Imagem pública', 'image/jpeg', true),
      ('private-media', '2026-12/priv.jpg', null, 'Rascunho privado', 'image/jpeg', false);

    INSERT INTO public.editorial_notes (entity_type, entity_id, internal_notes)
    VALUES ('book', '${BOOK_DRAFT_ID}', 'Intenção de lançamento em Portugal: nota estritamente interna.');

    INSERT INTO public.inquiries (
      submission_token, category, name, email, book_id, source_path
    ) VALUES (
      '99999999-9999-4999-8999-999999999901', 'mentoria', 'Visitante Teste', 'visitante@exemplo.test',
      '${BOOK_PUB_ID}', '/livros/da-dor-a-sua-maior-forca'
    );
  `);

  return db;
}

test("RLS: visitante anon só lê conteúdo publicado e fica impedido de ler/gravar contatos, rascunhos e notas", async () => {
  const db = await setupDatabase();
  try {
    await db.transaction(async (tx) => {
      await tx.exec(`SET LOCAL ROLE anon;`);

      const books = await tx.query<{ slug: string }>(
        `SELECT slug FROM public.books ORDER BY sort_order;`
      );
      assert.deepEqual(
        books.rows.map((r) => r.slug),
        ["da-dor-a-sua-maior-forca", "ela-infinito-movimento-volume-2"],
        "Rascunho não pode aparecer para anon"
      );

      const mentorships = await tx.query<{ slug: string }>(
        `SELECT slug FROM public.mentorships;`
      );
      assert.deepEqual(
        mentorships.rows.map((r) => r.slug),
        ["mentoria-ela"],
        "Apenas mentorias publicadas são visíveis para anon"
      );

      const media = await tx.query<{ bucket: string }>(
        `SELECT bucket FROM public.media_assets;`
      );
      assert.deepEqual(
        media.rows.map((r) => r.bucket),
        ["public-media"],
        "Mídia privada não pode vazar para anon"
      );

      await tx.exec(`SAVEPOINT sp_inq_select;`);
      await assert.rejects(
        () => tx.query(`SELECT * FROM public.inquiries;`),
        /permission denied/i,
        "anon não pode ler contatos"
      );
      await tx.exec(`ROLLBACK TO SAVEPOINT sp_inq_select;`);

      await tx.exec(`SAVEPOINT sp_inq_insert;`);
      await assert.rejects(
        () =>
          tx.query(
            `INSERT INTO public.inquiries (submission_token, category, name, email) VALUES ('99999999-9999-4999-8999-999999999999', 'geral', 'Bypass', 'bypass@test.com');`
          ),
        /permission denied/i,
        "anon não pode inserir direto em inquiries contornando o endpoint"
      );
      await tx.exec(`ROLLBACK TO SAVEPOINT sp_inq_insert;`);

      await tx.exec(`SAVEPOINT sp_notes_select;`);
      await assert.rejects(
        () => tx.query(`SELECT * FROM public.editorial_notes;`),
        /permission denied/i,
        "anon não pode ler notas internas"
      );
      await tx.exec(`ROLLBACK TO SAVEPOINT sp_notes_select;`);
    });
  } finally {
    await db.close();
  }
});

test("RLS: usuário autenticado SEM papel administrativo não lê contatos, rascunhos nem notas e não altera livros", async () => {
  const db = await setupDatabase();
  try {
    await db.transaction(async (tx) => {
      await tx.exec(`
        SET LOCAL ROLE authenticated;
        SET LOCAL "request.jwt.claim.sub" = '${REGULAR_USER_UID}';
      `);

      const inquiries = await tx.query(`SELECT * FROM public.inquiries;`);
      assert.equal(inquiries.rows.length, 0, "Usuário comum autenticado não vê contatos");

      const notes = await tx.query(`SELECT * FROM public.editorial_notes;`);
      assert.equal(notes.rows.length, 0, "Usuário comum autenticado não vê notas internas");

      const books = await tx.query<{ slug: string }>(`SELECT slug FROM public.books;`);
      assert.equal(books.rows.length, 2, "Usuário comum não vê livros rascunho");

      const updateRes = await tx.query(
        `UPDATE public.books SET title = 'Hackeado' WHERE id = '${BOOK_PUB_ID}' RETURNING id;`
      );
      assert.equal(
        updateRes.rows.length,
        0,
        "Usuário comum autenticado não pode editar livros"
      );
    });
  } finally {
    await db.close();
  }
});

test("RLS: administrador autorizado edita, publica/despublica livros e acompanha contatos", async () => {
  const db = await setupDatabase();
  try {
    await db.transaction(async (tx) => {
      await tx.exec(`
        SET LOCAL ROLE authenticated;
        SET LOCAL "request.jwt.claim.sub" = '${ADMIN_UID}';
      `);

      const allBooks = await tx.query(`SELECT id FROM public.books;`);
      assert.equal(allBooks.rows.length, 3, "Admin enxerga publicados e rascunhos");

      const notes = await tx.query(`SELECT internal_notes FROM public.editorial_notes;`);
      assert.equal(notes.rows.length, 1, "Admin enxerga notas internas privadas");

      const published = await tx.query<{ is_published: boolean }>(
        `UPDATE public.books SET is_published = true WHERE id = '${BOOK_DRAFT_ID}' RETURNING is_published;`
      );
      assert.equal(published.rows[0]?.is_published, true);

      const unpublished = await tx.query<{ is_published: boolean }>(
        `UPDATE public.books SET is_published = false WHERE id = '${BOOK_DRAFT_ID}' RETURNING is_published;`
      );
      assert.equal(unpublished.rows[0]?.is_published, false);

      const inqUpdate = await tx.query<{ status: string }>(
        `UPDATE public.inquiries SET status = 'em_conversa', internal_notes = 'Retorno realizado' RETURNING status;`
      );
      assert.equal(inqUpdate.rows[0]?.status, "em_conversa");
    });
  } finally {
    await db.close();
  }
});

test("Integridade relacional: mentoria exige book_id e contato de mentoria valida correspondência livro/mentoria", async () => {
  const db = await setupDatabase();
  try {
    await assert.rejects(
      () =>
        db.query(
          `INSERT INTO public.mentorships (book_id, slug, title, summary) VALUES (NULL, 'sem-livro', 'Inválida', 'Sem livro');`
        ),
      /null value in column "book_id"/i,
      "Mentoria sem livro deve ser bloqueada"
    );

    await assert.rejects(
      () =>
        db.query(
          `INSERT INTO public.inquiries (submission_token, category, name, email, book_id)
           VALUES ('99999999-9999-4999-8999-999999999902', 'mentoria', 'Ana', 'ana@test.com', NULL);`
        ),
      /mentoria_requires_book_id|check constraint/i,
      "Contato de mentoria exige book_id"
    );

    await assert.rejects(
      () =>
        db.query(
          `INSERT INTO public.inquiries (submission_token, category, name, email, book_id, mentorship_id)
           VALUES ('99999999-9999-4999-8999-999999999903', 'mentoria', 'Ana', 'ana@test.com', '${BOOK_PUB_ID}', '${MENTORSHIP_BOOK2_ID}');`
        ),
      /mentorship_book_mismatch/i,
      "Mentoria vinculada a livro divergente deve ser rejeitada pelo trigger"
    );

    await assert.rejects(
      () =>
        db.query(
          `INSERT INTO public.inquiries (submission_token, category, name, email, whatsapp)
           VALUES ('99999999-9999-4999-8999-999999999904', 'geral', 'Sem Canal', NULL, NULL);`
        ),
      /check constraint/i,
      "Contato sem e-mail nem WhatsApp deve ser rejeitado"
    );
  } finally {
    await db.close();
  }
});
