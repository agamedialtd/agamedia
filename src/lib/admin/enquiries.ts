import "server-only";

import { and, desc, eq, gte, ilike, isNull, lt, or, sql, type SQL } from "drizzle-orm";
import { getDb } from "@/db";
import {
  adminNotifications,
  adminUsers,
  enquiries,
  enquiryAnswers,
  enquiryNotes,
  enquiryStatusEvents,
  projects,
  testimonials,
} from "@/db/schema";
import {
  clampPage,
  dateRange,
  enquiryPageSize,
  pageCount,
  type EnquiryFilters,
} from "./enquiry-filters";
import type { EnquiryStatus } from "./enquiry-pipeline";

/**
 * Every admin read. Nothing here is cached: an operator looking at an enquiry
 * must see the row as it is now, and a stale dashboard is a wrong dashboard.
 * These functions are only reachable from gated pages, Server Actions and route
 * handlers; `server-only` keeps them out of any client bundle.
 */

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&");
}

function filterClauses(filters: EnquiryFilters): SQL[] {
  const clauses: SQL[] = [];
  const { from, toExclusive } = dateRange(filters);

  if (filters.q) {
    const pattern = `%${escapeLike(filters.q)}%`;
    const search = or(
      ilike(enquiries.reference, pattern),
      ilike(enquiries.name, pattern),
      ilike(enquiries.email, pattern),
      ilike(enquiries.businessName, pattern),
    );
    if (search) clauses.push(search);
  }

  if (filters.status !== "all") clauses.push(eq(enquiries.status, filters.status));
  if (filters.service !== "all") clauses.push(eq(enquiries.enquiryType, filters.service));
  if (from) clauses.push(gte(enquiries.createdAt, from));
  if (toExclusive) clauses.push(lt(enquiries.createdAt, toExclusive));

  return clauses;
}

function where(filters: EnquiryFilters): SQL | undefined {
  const clauses = filterClauses(filters);
  return clauses.length > 0 ? and(...clauses) : undefined;
}

export type EnquiryListRow = {
  id: string;
  reference: string;
  name: string;
  businessName: string | null;
  email: string;
  enquiryType: string | null;
  status: EnquiryStatus;
  createdAt: Date;
};

export type EnquiryListResult = {
  rows: EnquiryListRow[];
  total: number;
  page: number;
  pages: number;
};

export async function listEnquiries(filters: EnquiryFilters): Promise<EnquiryListResult> {
  const db = getDb();
  const predicate = where(filters);

  const [countRow] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(enquiries)
    .where(predicate);

  const total = countRow?.total ?? 0;
  const pages = pageCount(total);
  const page = clampPage(filters.page, pages);

  const rows = await db
    .select({
      id: enquiries.id,
      reference: enquiries.reference,
      name: enquiries.name,
      businessName: enquiries.businessName,
      email: enquiries.email,
      enquiryType: enquiries.enquiryType,
      status: enquiries.status,
      createdAt: enquiries.createdAt,
    })
    .from(enquiries)
    .where(predicate)
    .orderBy(desc(enquiries.createdAt))
    .limit(enquiryPageSize)
    .offset((page - 1) * enquiryPageSize);

  return { rows, total, page, pages };
}

export type EnquiryDetail = {
  id: string;
  reference: string;
  name: string;
  email: string;
  whatsapp: string | null;
  businessName: string | null;
  businessLocation: string | null;
  industry: string | null;
  enquiryType: string | null;
  budget: string | null;
  timeline: string | null;
  mainChallenge: string | null;
  desiredOutcome: string | null;
  status: EnquiryStatus;
  source: string;
  createdAt: Date;
  updatedAt: Date;
};

export type EnquiryAnswerView = {
  questionKey: string;
  answer: string;
  answerType: string;
};

export type EnquiryNoteView = {
  id: string;
  note: string;
  createdAt: Date;
  adminName: string | null;
};

export type EnquiryStatusEventView = {
  id: string;
  fromStatus: EnquiryStatus | null;
  toStatus: EnquiryStatus;
  createdAt: Date;
  adminName: string | null;
};

export type EnquiryRecord = {
  enquiry: EnquiryDetail;
  answers: EnquiryAnswerView[];
  notes: EnquiryNoteView[];
  events: EnquiryStatusEventView[];
  unreadNotifications: number;
};

export async function getEnquiry(id: string): Promise<EnquiryRecord | null> {
  const db = getDb();

  const [rows, answers, notes, events, notificationRows] = await Promise.all([
    db
      .select({
        id: enquiries.id,
        reference: enquiries.reference,
        name: enquiries.name,
        email: enquiries.email,
        whatsapp: enquiries.whatsapp,
        businessName: enquiries.businessName,
        businessLocation: enquiries.businessLocation,
        industry: enquiries.industry,
        enquiryType: enquiries.enquiryType,
        budget: enquiries.budget,
        timeline: enquiries.timeline,
        mainChallenge: enquiries.mainChallenge,
        desiredOutcome: enquiries.desiredOutcome,
        status: enquiries.status,
        source: enquiries.source,
        createdAt: enquiries.createdAt,
        updatedAt: enquiries.updatedAt,
      })
      .from(enquiries)
      .where(eq(enquiries.id, id))
      .limit(1),
    db
      .select({
        questionKey: enquiryAnswers.questionKey,
        answer: enquiryAnswers.answer,
        answerType: enquiryAnswers.answerType,
      })
      .from(enquiryAnswers)
      .where(eq(enquiryAnswers.enquiryId, id))
      .orderBy(enquiryAnswers.createdAt, enquiryAnswers.questionKey),
    db
      .select({
        id: enquiryNotes.id,
        note: enquiryNotes.note,
        createdAt: enquiryNotes.createdAt,
        adminName: adminUsers.name,
      })
      .from(enquiryNotes)
      .leftJoin(adminUsers, eq(enquiryNotes.adminId, adminUsers.id))
      .where(eq(enquiryNotes.enquiryId, id))
      .orderBy(desc(enquiryNotes.createdAt)),
    db
      .select({
        id: enquiryStatusEvents.id,
        fromStatus: enquiryStatusEvents.fromStatus,
        toStatus: enquiryStatusEvents.toStatus,
        createdAt: enquiryStatusEvents.createdAt,
        adminName: adminUsers.name,
      })
      .from(enquiryStatusEvents)
      .leftJoin(adminUsers, eq(enquiryStatusEvents.adminId, adminUsers.id))
      .where(eq(enquiryStatusEvents.enquiryId, id))
      .orderBy(desc(enquiryStatusEvents.createdAt)),
    db
      .select({ total: sql<number>`count(*)::int` })
      .from(adminNotifications)
      .where(and(eq(adminNotifications.enquiryId, id), isNull(adminNotifications.readAt))),
  ]);

  const enquiry = rows[0];
  if (!enquiry) return null;

  return {
    enquiry,
    answers,
    notes,
    events,
    unreadNotifications: notificationRows[0]?.total ?? 0,
  };
}

export type DashboardSummary = {
  totalEnquiries: number;
  newEnquiries: number;
  reviewing: number;
  qualified: number;
  publishedProjects: number;
  publishedTestimonials: number;
  unreadNotifications: number;
};

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const db = getDb();

  const [enquiryRow] = await db
    .select({
      total: sql<number>`count(*)::int`,
      newCount: sql<number>`(count(*) filter (where ${enquiries.status} = 'new'))::int`,
      reviewing: sql<number>`(count(*) filter (where ${enquiries.status} = 'reviewing'))::int`,
      qualified: sql<number>`(count(*) filter (where ${enquiries.status} = 'qualified'))::int`,
    })
    .from(enquiries);

  const [[projectRow], [testimonialRow], [notificationRow]] = await Promise.all([
    db
      .select({ total: sql<number>`count(*)::int` })
      .from(projects)
      .where(eq(projects.status, "published")),
    /* Published and permitted, matching what the public site actually renders. */
    db
      .select({ total: sql<number>`count(*)::int` })
      .from(testimonials)
      .where(
        and(eq(testimonials.status, "published"), eq(testimonials.permissionStatus, "approved")),
      ),
    db
      .select({ total: sql<number>`count(*)::int` })
      .from(adminNotifications)
      .where(isNull(adminNotifications.readAt)),
  ]);

  return {
    totalEnquiries: enquiryRow?.total ?? 0,
    newEnquiries: enquiryRow?.newCount ?? 0,
    reviewing: enquiryRow?.reviewing ?? 0,
    qualified: enquiryRow?.qualified ?? 0,
    publishedProjects: projectRow?.total ?? 0,
    publishedTestimonials: testimonialRow?.total ?? 0,
    unreadNotifications: notificationRow?.total ?? 0,
  };
}

export type ActivityItem = {
  id: string;
  kind: "enquiry" | "status";
  title: string;
  detail: string;
  href: string;
  createdAt: Date;
};

/**
 * Recent activity (blueprint 7.1): the newest enquiries and the newest status
 * changes, merged and capped. Two small reads instead of a union query, because
 * each half needs a different join.
 */
export async function getRecentActivity(limit = 8): Promise<ActivityItem[]> {
  const db = getDb();

  const [enquiryRows, eventRows] = await Promise.all([
    db
      .select({
        id: enquiries.id,
        reference: enquiries.reference,
        name: enquiries.name,
        businessName: enquiries.businessName,
        createdAt: enquiries.createdAt,
      })
      .from(enquiries)
      .orderBy(desc(enquiries.createdAt))
      .limit(limit),
    db
      .select({
        id: enquiryStatusEvents.id,
        enquiryId: enquiryStatusEvents.enquiryId,
        reference: enquiries.reference,
        toStatus: enquiryStatusEvents.toStatus,
        createdAt: enquiryStatusEvents.createdAt,
        adminName: adminUsers.name,
      })
      .from(enquiryStatusEvents)
      .innerJoin(enquiries, eq(enquiryStatusEvents.enquiryId, enquiries.id))
      .leftJoin(adminUsers, eq(enquiryStatusEvents.adminId, adminUsers.id))
      .orderBy(desc(enquiryStatusEvents.createdAt))
      .limit(limit),
  ]);

  const items: ActivityItem[] = [
    ...enquiryRows.map((row) => ({
      id: `enquiry-${row.id}`,
      kind: "enquiry" as const,
      title: `Enquiry ${row.reference}`,
      detail: row.businessName ? `${row.name} · ${row.businessName}` : row.name,
      href: `/admin/enquiries/${row.id}`,
      createdAt: row.createdAt,
    })),
    ...eventRows.map((row) => ({
      id: `status-${row.id}`,
      kind: "status" as const,
      title: `Status → ${row.toStatus.replace(/_/g, " ")}`,
      detail: row.adminName ? `${row.reference} by ${row.adminName}` : row.reference,
      href: `/admin/enquiries/${row.enquiryId}`,
      createdAt: row.createdAt,
    })),
  ];

  return items
    .sort((left, right) => right.createdAt.getTime() - left.createdAt.getTime())
    .slice(0, limit);
}

