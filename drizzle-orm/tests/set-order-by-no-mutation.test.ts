import { describe, expect, test } from 'vitest';
import { int, mysqlTable } from '~/mysql-core/index.ts';
import { drizzle as mysql } from '~/mysql-proxy/index.ts';
import { integer as pgInt, pgTable } from '~/pg-core/index.ts';
import { drizzle as pg } from '~/pg-proxy/index.ts';
import { desc } from '~/sql/index.ts';
import { integer, sqliteTable } from '~/sqlite-core/index.ts';
import { drizzle as sqlite } from '~/sqlite-proxy/index.ts';

const noop = async () => ({ rows: [] });

describe('set operator orderBy leaves the caller expression unchanged', () => {
	for (
		const [name, db, table] of [
			['pg', pg(noop), pgTable('users', { id: pgInt('id') })],
			['mysql', mysql(noop), mysqlTable('users', { id: int('id') })],
			['sqlite', sqlite(noop), sqliteTable('users', { id: integer('id') })],
		] as const
	) {
		test(name, () => {
			const d = db as any;
			const order = desc(table.id);
			const plain = () => d.select().from(table).orderBy(order).toSQL().sql;
			const before = plain();
			d.select().from(table).union(d.select().from(table)).orderBy(order).toSQL();
			expect(plain()).toBe(before);
		});
	}
});
