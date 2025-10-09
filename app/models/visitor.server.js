import { prisma } from "~/db.server";

export async function getVisitorById(id) {
  return prisma.visitor.findUnique({ where: { id } });
}

export async function createVisitor(data) {
  return prisma.visitor.create({
    data,
  });
}

export async function updateVisitorPhoto(id, photo) {
  return prisma.visitor.update({
    where: { id },
    data: { photo },
  });
}

export async function getAllVisitors() {
  return prisma.visitor.findMany({
    orderBy: { createdAt: "desc" },
  });
}