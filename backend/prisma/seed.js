const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

// Returns a date N days from today, stored at UTC midnight (avoids timezone shift)
function daysFromNow(n) {
  const d = new Date();
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate() + n));
}

async function main() {
  // Empty both tables AND reset IDs back to 1
  await prisma.$executeRawUnsafe('TRUNCATE TABLE "tasks", "users" RESTART IDENTITY CASCADE');

  // Hash passwords - we NEVER store plain passwords
  const adminPassword = await bcrypt.hash('Admin@123', 10);
  const memberPassword = await bcrypt.hash('Member@123', 10);

  await prisma.user.create({
    data: { name: 'Krishna S', email: 'admin@taskapp.com', password: adminPassword, role: 'ADMIN' },
  });

  const arun = await prisma.user.create({
    data: { name: 'Arun Kumar', email: 'arun@taskapp.com', password: memberPassword, role: 'MEMBER' },
  });
  const priya = await prisma.user.create({
    data: { name: 'Priya Sharma', email: 'priya@taskapp.com', password: memberPassword, role: 'MEMBER' },
  });
  const rahul = await prisma.user.create({
    data: { name: 'Rahul Verma', email: 'rahul@taskapp.com', password: memberPassword, role: 'MEMBER' },
  });

  const tasks = [
    { title: 'Implement login API', description: 'Create secure login endpoint with JWT authentication.', assignedTo: arun.id, priority: 'HIGH', status: 'PENDING', dueDate: daysFromNow(3) },
    { title: 'Add task assignment', description: 'Allow admin to assign tasks to team members.', assignedTo: priya.id, priority: 'MEDIUM', status: 'PENDING', dueDate: daysFromNow(5) },
    { title: 'Create task filters', description: 'Add filter options for status and priority.', assignedTo: rahul.id, priority: 'LOW', status: 'PENDING', dueDate: daysFromNow(8) },
    { title: 'Write API documentation', description: 'Document all endpoints in the README.', assignedTo: arun.id, priority: 'MEDIUM', status: 'PENDING', dueDate: daysFromNow(6) },
    { title: 'Add pagination to task list', description: 'Support page and limit query parameters.', assignedTo: priya.id, priority: 'HIGH', status: 'PENDING', dueDate: daysFromNow(4) },
    { title: 'Build dashboard overview', description: 'Create KPI cards and task summary.', assignedTo: arun.id, priority: 'MEDIUM', status: 'IN_PROGRESS', dueDate: daysFromNow(2) },
    { title: 'Validate task permissions', description: 'Ensure members can only access their own tasks.', assignedTo: priya.id, priority: 'HIGH', status: 'IN_PROGRESS', dueDate: daysFromNow(3) },
    { title: 'Update profile settings', description: 'Allow users to update their profile details.', assignedTo: rahul.id, priority: 'LOW', status: 'IN_PROGRESS', dueDate: daysFromNow(7) },
    { title: 'Add loading indicators', description: 'Show spinners while data is being fetched.', assignedTo: rahul.id, priority: 'MEDIUM', status: 'IN_PROGRESS', dueDate: daysFromNow(4) },
    { title: 'Design task UI', description: 'Create clean and responsive UI components.', assignedTo: priya.id, priority: 'MEDIUM', status: 'COMPLETED', dueDate: daysFromNow(-2) },
    { title: 'Set up database schema', description: 'Create tables for tasks and users.', assignedTo: arun.id, priority: 'HIGH', status: 'COMPLETED', dueDate: daysFromNow(-3) },
    { title: 'Implement search', description: 'Add search functionality to the task list.', assignedTo: rahul.id, priority: 'LOW', status: 'COMPLETED', dueDate: daysFromNow(-4) },
    { title: 'Configure CORS', description: 'Allow the frontend to call the API.', assignedTo: arun.id, priority: 'LOW', status: 'COMPLETED', dueDate: daysFromNow(-1) },
    { title: 'Hash user passwords', description: 'Use bcrypt to hash passwords before saving.', assignedTo: priya.id, priority: 'HIGH', status: 'COMPLETED', dueDate: daysFromNow(-5) },
  ];

  await prisma.task.createMany({ data: tasks });

  console.log(`Seeded 4 users and ${tasks.length} tasks`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());