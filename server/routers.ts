import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import * as db from "./db";

// Helper to create admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

// Helper to create teacher-only procedure
const teacherProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "teacher" && ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Teacher access required" });
  }
  return next({ ctx });
});

// Helper to create student-only procedure
const studentProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "student" && ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Student access required" });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // ============ STUDENT MANAGEMENT (Admin) ============
  students: router({
    list: adminProcedure.query(async () => {
      return await db.getAllStudents();
    }),

    getById: adminProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      return await db.getStudentById(input.id);
    }),

    getByClass: adminProcedure
      .input(z.object({ classId: z.number() }))
      .query(async ({ input }) => {
        return await db.getStudentsByClass(input.classId);
      }),

    create: adminProcedure
      .input(
        z.object({
          rollNo: z.string(),
          firstName: z.string(),
          lastName: z.string(),
          email: z.string().email().optional(),
          phone: z.string().optional(),
          dateOfBirth: z.string().optional(),
          guardianName: z.string().optional(),
          guardianPhone: z.string().optional(),
          address: z.string().optional(),
          classId: z.number(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createStudent(input as any);
      }),

    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          rollNo: z.string().optional(),
          firstName: z.string().optional(),
          lastName: z.string().optional(),
          email: z.string().email().optional(),
          phone: z.string().optional(),
          dateOfBirth: z.string().optional(),
          guardianName: z.string().optional(),
          guardianPhone: z.string().optional(),
          address: z.string().optional(),
          classId: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return await db.updateStudent(id, data as any);
      }),

    delete: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      return await db.deleteStudent(input.id);
    }),
  }),

  // ============ TEACHER MANAGEMENT (Admin) ============
  teachers: router({
    list: adminProcedure.query(async () => {
      return await db.getAllTeachers();
    }),

    getById: adminProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      return await db.getTeacherById(input.id);
    }),

    create: adminProcedure
      .input(
        z.object({
          employeeId: z.string(),
          firstName: z.string(),
          lastName: z.string(),
          email: z.string().email().optional(),
          phone: z.string().optional(),
          department: z.string().optional(),
          qualification: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createTeacher(input as any);
      }),

    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          employeeId: z.string().optional(),
          firstName: z.string().optional(),
          lastName: z.string().optional(),
          email: z.string().email().optional(),
          phone: z.string().optional(),
          department: z.string().optional(),
          qualification: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return await db.updateTeacher(id, data as any);
      }),

    delete: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      return await db.deleteTeacher(input.id);
    }),
  }),

  // ============ CLASS MANAGEMENT (Admin) ============
  classes: router({
    list: protectedProcedure.query(async () => {
      return await db.getAllClasses();
    }),

    getById: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      return await db.getClassById(input.id);
    }),

    create: adminProcedure
      .input(
        z.object({
          className: z.string(),
          section: z.string().optional(),
          teacherId: z.number().optional(),
          capacity: z.number().optional(),
          description: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createClass(input as any);
      }),

    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          className: z.string().optional(),
          section: z.string().optional(),
          teacherId: z.number().optional(),
          capacity: z.number().optional(),
          description: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return await db.updateClass(id, data as any);
      }),

    delete: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      return await db.deleteClass(input.id);
    }),
  }),

  // ============ ATTENDANCE MANAGEMENT (Teacher) ============
  attendance: router({
    recordAttendance: teacherProcedure
      .input(
        z.object({
          studentId: z.number(),
          classId: z.number(),
          date: z.string(),
          status: z.enum(["present", "absent", "late"]),
          remarks: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return await db.recordAttendance({
          ...input,
          markedBy: ctx.user.id,
          date: input.date as any,
        } as any);
      }),

    updateAttendance: teacherProcedure
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["present", "absent", "late"]).optional(),
          remarks: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return await db.updateAttendance(id, data as any);
      }),

    getByDateAndClass: teacherProcedure
      .input(z.object({ date: z.string(), classId: z.number() }))
      .query(async ({ input }) => {
        return await db.getAttendanceByDateAndClass(input.date, input.classId);
      }),

    getClassAttendanceForDate: teacherProcedure
      .input(z.object({ classId: z.number(), date: z.string() }))
      .query(async ({ input }) => {
        return await db.getClassAttendanceForDate(input.classId, input.date);
      }),
  }),

  // ============ ATTENDANCE HISTORY (Student) ============
  attendanceHistory: router({
    getStudentHistory: protectedProcedure
      .input(
        z.object({
          studentId: z.number().optional(),
          startDate: z.string().optional(),
          endDate: z.string().optional(),
        })
      )
      .query(async ({ input, ctx }) => {
        const studentId = input.studentId || ctx.user.id;
        return await db.getStudentAttendanceHistory(studentId, input.startDate, input.endDate);
      }),

    getSummary: protectedProcedure
      .input(z.object({ studentId: z.number(), month: z.string() }))
      .query(async ({ input }) => {
        return await db.getAttendanceSummary(input.studentId, input.month);
      }),

    getClassSummary: teacherProcedure
      .input(z.object({ classId: z.number(), month: z.string() }))
      .query(async ({ input }) => {
        return await db.getClassAttendanceSummary(input.classId, input.month);
      }),
  }),

  // ============ LEAVE MANAGEMENT ============
  leaves: router({
    createRequest: studentProcedure
      .input(
        z.object({
          studentId: z.number(),
          startDate: z.string(),
          endDate: z.string(),
          reason: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createLeaveRequest(input as any);
      }),

    getStudentRequests: protectedProcedure
      .input(z.object({ studentId: z.number() }))
      .query(async ({ input }) => {
        return await db.getStudentLeaveRequests(input.studentId);
      }),

    getPendingRequests: adminProcedure.query(async () => {
      return await db.getPendingLeaveRequests();
    }),

    approveRequest: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        return await db.updateLeaveRequest(input.id, {
          status: "approved",
          approvedBy: ctx.user.id,
        } as any);
      }),

    rejectRequest: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return await db.updateLeaveRequest(input.id, {
          status: "rejected",
        } as any);
      }),
  }),

  // ============ REPORTS & ANALYTICS ============
  reports: router({
    getAttendanceReport: adminProcedure
      .input(
        z.object({
          classId: z.number().optional(),
          studentId: z.number().optional(),
          startDate: z.string(),
          endDate: z.string(),
        })
      )
      .query(async ({ input }) => {
        // This will be implemented with more complex queries
        return {
          data: [],
          summary: {
            totalDays: 0,
            presentDays: 0,
            absentDays: 0,
            lateDays: 0,
            percentage: 0,
          },
        };
      }),

    getClassStatistics: teacherProcedure
      .input(z.object({ classId: z.number(), month: z.string() }))
      .query(async ({ input }) => {
        return await db.getClassAttendanceSummary(input.classId, input.month);
      }),

    getStudentStatistics: protectedProcedure
      .input(z.object({ studentId: z.number(), month: z.string() }))
      .query(async ({ input }) => {
        return await db.getAttendanceSummary(input.studentId, input.month);
      }),
  }),
});

export type AppRouter = typeof appRouter;
