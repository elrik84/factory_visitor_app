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

export async function getAllGatePasses(page = 1, limit = 20, search = "", sortBy = "createdAt", sortOrder = "desc") {
  const skip = (page - 1) * limit;
  
  // Build search conditions
  const searchConditions = search ? {
    OR: [
      {
        visitor: {
          fullName: {
            contains: search
          }
        }
      },
      {
        visitor: {
          mobileNumber: {
            contains: search
          }
        }
      },
      {
        visitor: {
          identificationNumber: {
            contains: search
          }
        }
      },
      {
        personnel: {
          name: {
            contains: search
          }
        }
      },
      {
        purposeOfVisit: {
          contains: search
        }
      }
    ]
  } : {};

  // Build sort conditions
  let orderBy = {};
  switch (sortBy) {
    case "visitorName":
      orderBy = { visitor: { fullName: sortOrder } };
      break;
    case "personnelName":
      orderBy = { personnel: { name: sortOrder } };
      break;
    case "date":
      orderBy = { date: sortOrder };
      break;
    case "timeIn":
      orderBy = { timeIn: sortOrder };
      break;
    case "status":
      orderBy = { status: sortOrder };
      break;
    default:
      orderBy = { createdAt: sortOrder };
  }
  
  const [gatePasses, totalCount] = await Promise.all([
    prisma.gatePass.findMany({
      where: searchConditions,
      include: {
        visitor: true,
        personnel: true,
      },
      orderBy,
      skip,
      take: limit,
    }),
    prisma.gatePass.count({
      where: searchConditions,
    }),
  ]);

  return {
    gatePasses,
    totalCount,
    totalPages: Math.ceil(totalCount / limit),
    currentPage: page,
    hasNextPage: page < Math.ceil(totalCount / limit),
    hasPreviousPage: page > 1,
  };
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