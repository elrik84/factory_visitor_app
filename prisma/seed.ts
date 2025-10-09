import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function seed() {
  // Create admin user
  const adminEmail = "admin@factory.com";
  
  // cleanup the existing database
  await prisma.admin.delete({ where: { email: adminEmail } }).catch(() => {
    // no worries if it doesn't exist yet
  });

  const hashedPassword = await bcrypt.hash("admin123", 10);
  
  await prisma.admin.create({
    data: {
      email: adminEmail,
      password: hashedPassword,
    },
  });

  // Create sample personnel
  const personnel = [
    {
      name: "John Smith",
      department: "Production",
      designation: "Production Manager",
    },
    {
      name: "Sarah Johnson",
      department: "Quality Control",
      designation: "QC Supervisor",
    },
    {
      name: "Mike Davis",
      department: "Engineering",
      designation: "Senior Engineer",
    },
    {
      name: "Lisa Brown",
      department: "HR",
      designation: "HR Manager",
    },
    {
      name: "David Wilson",
      department: "Maintenance",
      designation: "Maintenance Head",
    },
  ];

  // Clear existing personnel
  await prisma.personnel.deleteMany({});

  for (const person of personnel) {
    await prisma.personnel.create({
      data: person,
    });
  }

  console.log("Database has been seeded. 🌱");
}

seed()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
