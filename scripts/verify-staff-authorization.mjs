import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const modulePath = process.argv[2]
if (!modulePath) throw new Error('Pass the path to an isolated @electric-sql/pglite dist/index.js.')
const { PGlite } = await import(pathToFileURL(resolve(modulePath)).href)
const db = new PGlite()
const migration = new URL('../supabase/migrations/20261209160000_staff_authorization.sql', import.meta.url)

const owner = '00000000-0000-4000-8000-000000000001'
const developer = '00000000-0000-4000-8000-000000000002'
const ordinary = '00000000-0000-4000-8000-000000000003'
const inactive = '00000000-0000-4000-8000-000000000004'
const session = (user) => '10000000' + user.slice(8)
const access = 'select * from public.current_studio_staff_access()'
const forbidden = { code: '42501' }

async function setCaller(user, { sessionId = session(user), metadata = {} } = {}) {
  await db.exec('reset role; set role authenticated')
  await db.query("select set_config('request.jwt.claims', $1, false)", [
    JSON.stringify({ sub: user, session_id: sessionId, user_metadata: metadata }),
  ])
}

try {
  // Minimal Supabase compatibility objects inside a disposable PostgreSQL engine.
  await db.exec(`
    create role anon;
    create role authenticated;
    create role service_role;
    create schema auth;
    create table auth.users (id uuid primary key);
    create table auth.sessions (
      id uuid primary key, user_id uuid not null references auth.users (id), not_after timestamptz
    );
    create function auth.jwt() returns jsonb language sql stable
    as $$ select nullif(current_setting('request.jwt.claims', true), '')::jsonb $$;
    create function auth.uid() returns uuid language sql stable
    as $$ select (auth.jwt() ->> 'sub')::uuid $$;
  `)
  await db.exec(await readFile(migration, 'utf8'))
  for (const user of [owner, developer, ordinary, inactive]) {
    await db.query('insert into auth.users (id) values ($1)', [user])
    await db.query('insert into auth.sessions (id, user_id) values ($1, $2)', [session(user), user])
  }
  for (const [user, role, active] of [[owner, 'owner', true], [developer, 'developer_admin', true], [inactive, 'owner', false]]) {
    await db.query('insert into studio_private.staff_members (user_id, role, active) values ($1, $2, $3)', [user, role, active])
  }

  await db.exec('set role anon')
  await assert.rejects(db.query(access), forbidden)
  await assert.rejects(db.query('select * from studio_private.staff_members'), forbidden)

  await setCaller(ordinary, { metadata: { role: 'owner', staff: true, permissions: ['admin.access'] } })
  assert.deepEqual((await db.query(access)).rows, [])
  await assert.rejects(db.query("insert into studio_private.staff_members values ($1, 'owner', true)", [ordinary]), forbidden)
  await assert.rejects(db.query('select * from studio_private.staff_members'), forbidden)
  await assert.rejects(db.query('select * from public.current_studio_staff_access($1::uuid)', [owner]), { code: '42883' })

  await setCaller(owner)
  const ownerAccess = (await db.query(access)).rows
  assert.deepEqual(ownerAccess, [{ staff_role: 'owner', permissions: [
    'admin.access', 'catalog.manage', 'content.publish', 'finance.read', 'media.manage',
    'orders.manage', 'staff.manage', 'tax.read', 'website.manage',
  ] }])
  await assert.rejects(db.query('delete from studio_private.staff_members where user_id = $1', [developer]), forbidden)

  await setCaller(developer)
  assert.deepEqual((await db.query(access)).rows, [
    { staff_role: 'developer_admin', permissions: ['admin.access', 'media.manage', 'website.manage'] },
  ])
  await assert.rejects(db.query("update studio_private.staff_members set role = 'owner' where user_id = $1", [developer]), forbidden)
  await assert.rejects(db.query("insert into studio_private.role_permissions values ('developer_admin', 'finance.read')"), forbidden)

  await setCaller(inactive)
  assert.deepEqual((await db.query(access)).rows, [])
  await setCaller(developer, { sessionId: session(owner) })
  assert.deepEqual((await db.query(access)).rows, [])
  await setCaller(developer, { sessionId: 'invalid' })
  assert.deepEqual((await db.query(access)).rows, [])

  await db.exec('reset role')
  await db.query("update auth.sessions set not_after = now() - interval '1 minute' where user_id = $1", [developer])
  await setCaller(developer)
  assert.deepEqual((await db.query(access)).rows, [])
  await db.exec('reset role')
  await db.query('delete from auth.sessions where user_id = $1', [developer])
  await setCaller(developer)
  assert.deepEqual((await db.query(access)).rows, [])
  await db.exec('reset role')
  await db.query('update studio_private.staff_members set active = false where user_id = $1', [owner])
  await setCaller(owner)
  assert.deepEqual((await db.query(access)).rows, [])

  // Even accidental table grants leave client access denied by RLS.
  await db.exec(`
    reset role;
    grant usage on schema studio_private to authenticated;
    grant select, insert, update on studio_private.staff_members, studio_private.role_permissions to authenticated;
  `)
  await setCaller(ordinary)
  assert.deepEqual((await db.query('select * from studio_private.staff_members')).rows, [])
  assert.deepEqual((await db.query('select * from studio_private.role_permissions')).rows, [])
  await assert.rejects(db.query("insert into studio_private.staff_members values ($1, 'owner', true)", [ordinary]), forbidden)
  assert.equal((await db.query("update studio_private.staff_members set active = true")).affectedRows, 0)

  console.log('PostgreSQL staff authorization assertions passed in the isolated database.')
} finally {
  await db.close()
}
