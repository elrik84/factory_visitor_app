import { prisma } from "~/db.server";

export async function getGatePassById(id) {
  return prisma.gatePass.findUnique({
    where: { id },
    include: {
      visitor: true,
      personnel: true,
    },
  });
}

export async function createGatePass(data) {
  return prisma.gatePass.create({
    data,
    include: {
      visitor: true,
      personnel: true,
    },
  });
}

export async function updateGatePassTimeOut(id, timeOut) {
  return prisma.gatePass.update({
    where: { id },
    data: { 
      timeOut,
      status: "completed"
    },
    include: {
      visitor: true,
      personnel: true,
    },
  });
}

export async function getAllGatePasses() {
  return prisma.gatePass.findMany({
    include: {
      visitor: true,
      personnel: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getActiveGatePasses() {
  return prisma.gatePass.findMany({
    where: { status: "active" },
    include: {
      visitor: true,
      personnel: true,
    },
    orderBy: { createdAt: "desc" },
  });
}