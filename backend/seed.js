const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding mock data...');

  // Clean up existing data to prevent unique constraint errors
  await prisma.orderItem.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.customer.deleteMany({});
  await prisma.employee.deleteMany({});
  await prisma.user.deleteMany({
    where: { role: { in: ['CUSTOMER', 'EMPLOYEE'] } }
  });

  // 1. Create Admin
  const adminPass = await bcrypt.hash('admin123', 10);
  await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: adminPass,
      role: 'ADMIN'
    }
  });

  // 2. Create Employee
  const empPass = await bcrypt.hash('emp123', 10);
  await prisma.user.upsert({
    where: { username: 'EMP-001' },
    update: {},
    create: {
      username: 'EMP-001',
      password: empPass,
      role: 'EMPLOYEE',
      employee: {
        create: {
          name: 'Ramesh (Staff)',
          shopAssigned: 'Shop A'
        }
      }
    }
  });

  const hashedPassword = await bcrypt.hash('password123', 10);

  // Customers (Generate 50)
  const firstNames = ['Ramesh', 'Anita', 'Suresh', 'Priya', 'Amit', 'Sunita', 'Raj', 'Kavita', 'Vikram', 'Meena'];
  const lastNames = ['Kumar', 'Sharma', 'Menon', 'Singh', 'Patel', 'Reddy', 'Rao', 'Nair', 'Das', 'Iyer'];

  for (let i = 1; i <= 50; i++) {
    const username = `SC100${i.toString().padStart(2, '0')}`;
    const name = `${firstNames[i % 10]} ${lastNames[Math.floor(i / 5) % 10]}`;
    
    // Vary the quotas to simulate different statuses
    const monthlyQuota = 50;
    let remainingQuota;
    if (i % 3 === 0) remainingQuota = 0; // Quota Exhausted
    else if (i % 3 === 1) remainingQuota = 50; // Full Quota
    else remainingQuota = 25; // Partially Bought

    await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        role: 'CUSTOMER',
        customer: {
          create: {
            name,
            ward: 12,
            shopAssigned: 'Shop A',
            familySize: (i % 4) + 1,
            monthlyQuota,
            remainingQuota
          }
        }
      }
    });
  }

  console.log('✅ 50 Mock customers created with varied quota statuses.');
  
  // 3. Create Products
  const products = [
    { name: 'Rice', category: 'Grain', price: 20, stock: 500, maxStock: 1000 },
    { name: 'Wheat', category: 'Grain', price: 25, stock: 400, maxStock: 1000 },
    { name: 'Sugar', category: 'Grocery', price: 40, stock: 100, maxStock: 200 }
  ];

  for (const prod of products) {
    const existing = await prisma.product.findFirst({ where: { name: prod.name } });
    if (!existing) {
      await prisma.product.create({ data: prod });
    }
  }

  console.log('✅ Mock data seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
