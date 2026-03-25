import { eq, and, gte, lte, desc, asc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  students,
  teachers,
  classes,
  attendance,
  leaves,
  attendanceSummary,
  type Student,
  type Teacher,
  type Class,
  type Attendance,
  type Leave,
  type AttendanceSummary,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============ STUDENT QUERIES ============

export async function createStudent(data: Omit<typeof students.$inferInsert, "createdAt" | "updatedAt">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(students).values(data as any);
  return result;
}

export async function updateStudent(id: number, data: Partial<typeof students.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.update(students).set(data).where(eq(students.id, id));
}

export async function deleteStudent(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.delete(students).where(eq(students.id, id));
}

export async function getStudentById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select().from(students).where(eq(students.id, id)).limit(1);
  return result[0];
}

export async function getStudentsByClass(classId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.select().from(students).where(eq(students.classId, classId)).orderBy(asc(students.rollNo));
}

export async function getAllStudents() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.select().from(students).orderBy(asc(students.rollNo));
}

// ============ TEACHER QUERIES ============

export async function createTeacher(data: Omit<typeof teachers.$inferInsert, "createdAt" | "updatedAt">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(teachers).values(data as any);
}

export async function updateTeacher(id: number, data: Partial<typeof teachers.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.update(teachers).set(data).where(eq(teachers.id, id));
}

export async function deleteTeacher(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.delete(teachers).where(eq(teachers.id, id));
}

export async function getTeacherById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select().from(teachers).where(eq(teachers.id, id)).limit(1);
  return result[0];
}

export async function getAllTeachers() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.select().from(teachers).orderBy(asc(teachers.firstName));
}

// ============ CLASS QUERIES ============

export async function createClass(data: Omit<typeof classes.$inferInsert, "createdAt" | "updatedAt">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(classes).values(data as any);
}

export async function updateClass(id: number, data: Partial<typeof classes.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.update(classes).set(data).where(eq(classes.id, id));
}

export async function deleteClass(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.delete(classes).where(eq(classes.id, id));
}

export async function getClassById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select().from(classes).where(eq(classes.id, id)).limit(1);
  return result[0];
}

export async function getAllClasses() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.select().from(classes).orderBy(asc(classes.className));
}

// ============ ATTENDANCE QUERIES ============

export async function recordAttendance(data: Omit<typeof attendance.$inferInsert, "createdAt" | "updatedAt">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(attendance).values(data as any);
}

export async function updateAttendance(id: number, data: Partial<typeof attendance.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.update(attendance).set(data).where(eq(attendance.id, id));
}

export async function getAttendanceByDateAndClass(date: string, classId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db
    .select()
    .from(attendance)
    .where(and(eq(attendance.date, date as any), eq(attendance.classId, classId)))
    .orderBy(asc(attendance.studentId));
}

export async function getStudentAttendanceHistory(studentId: number, startDate?: string, endDate?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  if (startDate && endDate) {
    return await db
      .select()
      .from(attendance)
      .where(
        and(
          eq(attendance.studentId, studentId),
          gte(attendance.date, startDate as any),
          lte(attendance.date, endDate as any)
        )
      )
      .orderBy(desc(attendance.date));
  }
  
  return await db
    .select()
    .from(attendance)
    .where(eq(attendance.studentId, studentId))
    .orderBy(desc(attendance.date));
}

export async function getClassAttendanceForDate(classId: number, date: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db
    .select()
    .from(attendance)
    .where(and(eq(attendance.classId, classId), eq(attendance.date, date as any)))
    .orderBy(asc(attendance.studentId));
}

// ============ LEAVE QUERIES ============

export async function createLeaveRequest(data: Omit<typeof leaves.$inferInsert, "createdAt" | "updatedAt">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(leaves).values(data as any);
}

export async function updateLeaveRequest(id: number, data: Partial<typeof leaves.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.update(leaves).set(data).where(eq(leaves.id, id));
}

export async function getStudentLeaveRequests(studentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.select().from(leaves).where(eq(leaves.studentId, studentId)).orderBy(desc(leaves.createdAt));
}

export async function getPendingLeaveRequests() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db
    .select()
    .from(leaves)
    .where(eq(leaves.status, "pending"))
    .orderBy(desc(leaves.createdAt));
}

// ============ ATTENDANCE SUMMARY QUERIES ============

export async function getAttendanceSummary(studentId: number, month: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db
    .select()
    .from(attendanceSummary)
    .where(and(eq(attendanceSummary.studentId, studentId), eq(attendanceSummary.month, month)))
    .limit(1);
  
  return result[0];
}

export async function updateAttendanceSummary(id: number, data: Partial<typeof attendanceSummary.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.update(attendanceSummary).set(data).where(eq(attendanceSummary.id, id));
}

export async function getClassAttendanceSummary(classId: number, month: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db
    .select()
    .from(attendanceSummary)
    .where(and(eq(attendanceSummary.classId, classId), eq(attendanceSummary.month, month)))
    .orderBy(asc(attendanceSummary.studentId));
}

export async function getStudentsByClassWithAttendance(classId: number, date: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db
    .select()
    .from(students)
    .where(eq(students.classId, classId))
    .orderBy(asc(students.rollNo));
}
