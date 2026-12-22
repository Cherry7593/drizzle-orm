import { describe, expect, test } from 'vitest';
import { int as integer, mysqlTable } from '~/mysql-core/index.ts';
import { drizzle as mysql } from '~/mysql-proxy/index.ts';
import { boolean, integer as pgInt, pgTable, text } from '~/pg-core/index.ts';
import { drizzle as pg } from '~/pg-proxy/index.ts';

const noop = async () => ({ rows: [] });

describe('insert keeps falsy column defaults over $onUpdate', () => {
	test('pg', () => {
		const t = pgTable('t', {
			id: pgInt('id'),
			b: boolean('b').default(false).$onUpdate(() => true),
			n: pgInt('n').default(0).$onUpdate(() => 99),
			s: text('s').default('').$onUpdate(() => 'x'),
		});
		const q = pg(noop).insert(t).values({ id: 1 }).toSQL();
		expect(q.sql).toContain('values ($1, default, default, default)');
		expect(q.params).toEqual([1]);
	});

	test('mysql', () => {
		const t = mysqlTable('t', { id: integer('id'), n: integer('n').default(0).$onUpdate(() => 99) });
		const q = mysql(noop).insert(t).values({ id: 1 }).toSQL();
		expect(q.sql).toContain('values (?, default)');
		expect(q.params).toEqual([1]);
	});

});
