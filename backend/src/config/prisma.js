const { PrismaClient } = require('@prisma/client');

// One shared client for the whole app (avoids opening many DB connections)
const prisma = new PrismaClient();

module.exports = prisma;