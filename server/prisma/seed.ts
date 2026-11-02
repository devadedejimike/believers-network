import { ChristianJourney, MemberRole, PrismaClient, Sex, UserStatus } from '@prisma/client';
import { hashPassword } from '../src/auth/auth.crypto';
import { DENOMINATIONS, PASSWORD_RULES } from '../src/auth/auth.constants';

const PASSWORD_PATTERN = /^(?=.*\p{L})(?=.*\d).+$/u;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Creates the initial platform administrator from environment variables.
 * Safe to run repeatedly: an existing account is never given a new password, and
 * running the seed again changes nothing once the account is already an active administrator.
 */

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`${name} is not set. Add it to server/.env before running the seed.`);
  }
  return value;
}

function parseAdminConfig() {
  const email = requireEnv('ADMIN_EMAIL').toLowerCase();
  const password = requireEnv('ADMIN_PASSWORD');
  const denomination = requireEnv('ADMIN_DENOMINATION');
  const sex = requireEnv('ADMIN_SEX');
  const christianJourney = requireEnv('ADMIN_CHRISTIAN_JOURNEY');

  if (!EMAIL_PATTERN.test(email)) throw new Error('ADMIN_EMAIL must be a valid email address.');
  if (password.length < PASSWORD_RULES.minLength || !PASSWORD_PATTERN.test(password)) {
    throw new Error(
      `ADMIN_PASSWORD must be at least ${PASSWORD_RULES.minLength} characters and include a letter and a number.`,
    );
  }
  if (!(DENOMINATIONS as readonly string[]).includes(denomination)) {
    throw new Error('ADMIN_DENOMINATION must be one of the values in the denomination list.');
  }
  if (!Object.values(Sex).includes(sex as Sex)) throw new Error('ADMIN_SEX must be MALE or FEMALE.');
  if (!Object.values(ChristianJourney).includes(christianJourney as ChristianJourney)) {
    throw new Error('ADMIN_CHRISTIAN_JOURNEY must be BORN_AGAIN or DESIRES_NEW_BIRTH.');
  }

  return {
    email,
    password,
    firstName: requireEnv('ADMIN_FIRST_NAME'),
    lastName: requireEnv('ADMIN_LAST_NAME'),
    whatsappNumber: requireEnv('ADMIN_WHATSAPP_NUMBER'),
    denomination,
    sex: sex as Sex,
    christianJourney: christianJourney as ChristianJourney,
  };
}

async function main() {
  const config = parseAdminConfig();
  const prisma = new PrismaClient();

  try {
    const now = new Date();
    const existing = await prisma.user.findUnique({ where: { email: config.email } });

    if (existing) {
      if (existing.role === MemberRole.ADMIN && existing.status === UserStatus.ACTIVE && existing.emailVerifiedAt) {
        console.log('Administrator account already exists. No changes made.');
        return;
      }
      await prisma.user.update({
        where: { id: existing.id },
        data: {
          role: MemberRole.ADMIN,
          status: UserStatus.ACTIVE,
          emailVerifiedAt: existing.emailVerifiedAt ?? now,
        },
      });
      await prisma.auditLog.create({
        data: { actorId: null, action: 'admin.seed.promote', entityType: 'User', entityId: existing.id },
      });
      console.log('Existing account promoted to platform administrator. Its password was not changed.');
      return;
    }

    const user = await prisma.user.create({
      data: {
        email: config.email,
        passwordHash: await hashPassword(config.password),
        firstName: config.firstName,
        lastName: config.lastName,
        whatsappNumber: config.whatsappNumber,
        denomination: config.denomination,
        sex: config.sex,
        christianJourney: config.christianJourney,
        role: MemberRole.ADMIN,
        status: UserStatus.ACTIVE,
        emailVerifiedAt: now,
      },
    });
    await prisma.auditLog.create({
      data: { actorId: null, action: 'admin.seed.create', entityType: 'User', entityId: user.id },
    });
    console.log('Platform administrator account created.');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'The administrator seed failed.');
  process.exitCode = 1;
});
