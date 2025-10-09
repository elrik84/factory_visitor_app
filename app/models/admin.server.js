import bcrypt from "bcryptjs";

import { prisma } from "~/db.server";

export async function getAdminById(id) {
  return prisma.admin.findUnique({ where: { id } });
}

export async function getAdminByEmail(email) {
  return prisma.admin.findUnique({ where: { email } });
}

export async function createAdmin(email, password) {
  const hashedPassword = await bcrypt.hash(password, 10);

  return prisma.admin.create({
    data: {
      email,
      password: hashedPassword,
    },
  });
}

export async function deleteAdminByEmail(email) {
  return prisma.admin.delete({ where: { email } });
}

export async function verifyLogin(email, password) {
  const admin = await getAdminByEmail(email);

  if (!admin) {
    return null;
  }

  const isValid = await bcrypt.compare(password, admin.password);

  if (!isValid) {
    return null;
  }

  return admin;
}