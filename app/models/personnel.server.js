import { prisma } from "~/db.server";

export async function getPersonnelById(id) {
  return prisma.personnel.findUnique({ where: { id } });
}

export async function getPersonnelByName(name) {
  return prisma.personnel.findFirst({ where: { name } });
}

export async function getAllPersonnel() {
  return prisma.personnel.findMany({
    orderBy: { name: "asc" },
  });
}

export async function createPersonnel(data) {
  return prisma.personnel.create({
    data,
  });
}

export async function updatePersonnel(id, data) {
  return prisma.personnel.update({
    where: { id },
    data,
  });
}

export async function deletePersonnel(id) {
  return prisma.personnel.delete({ where: { id } });
}