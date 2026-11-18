import { prisma } from '../config/prisma.js';
import { asyncHandler } from '../utils/httpError.js';

export const listCourses = asyncHandler(async (_req, res) => {
  const courses = await prisma.course.findMany({
    orderBy: [{ dayOfWeek: { sort: 'asc', nulls: 'last' } }, { startTime: 'asc' }, { courseName: 'asc' }],
  });
  res.json({ courses });
});
