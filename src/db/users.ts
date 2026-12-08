import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import { users } from './schema.ts';

const INITIAL_ADMIN_EMAIL = 'purukumar67893@gmail.com';

export async function getOrCreateUser(
  uid: string,
  email: string,
  displayName = ''
) {
  try {
    const normalizedEmail = email.trim().toLowerCase();
    const isInitialAdmin = normalizedEmail === INITIAL_ADMIN_EMAIL;

    const existing = await db
      .select()
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    if (existing.length > 0) {
      const current = existing[0];
      const nextRole = isInitialAdmin ? 'admin' : current.role;
      const result = await db
        .update(users)
        .set({
          email: normalizedEmail,
          displayName: displayName || current.displayName,
          role: nextRole,
        })
        .where(eq(users.uid, uid))
        .returning();
      return result[0];
    }

    const result = await db
      .insert(users)
      .values({
        uid,
        email: normalizedEmail,
        displayName,
        role: isInitialAdmin ? 'admin' : 'student',
        targetExam: 'UPSC',
        preferredMode: 'easy',
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: normalizedEmail,
          displayName,
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database query failed in getOrCreateUser:', error);
    throw new Error('Failed to synchronize user profile.', { cause: error });
  }
}

export async function getAllUsers() {
  try {
    return await db.select().from(users);
  } catch (error) {
    console.error('Database query failed in getAllUsers:', error);
    throw new Error('Failed to load users.', { cause: error });
  }
}
