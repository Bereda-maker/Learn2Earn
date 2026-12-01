import type { Grade, Role } from "./types";
import { getSupabase } from "./supabase";

type InviteInput = {
  email: string;
  name: string;
  role: Role;
  school?: string;
  grade?: Grade;
  teacherId?: string;
  linkedStudentId?: string;
  invitedBy: string;
};

function hex(bytes: ArrayBuffer) {
  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function createInvite(input: InviteInput) {
  const token = `${crypto.randomUUID()}${crypto.randomUUID().replaceAll("-", "")}`;
  const hash = hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token)));
  const { error } = await getSupabase().from("user_invites").insert({
    email: input.email.trim().toLowerCase(),
    display_name: input.name.trim(),
    role: input.role,
    school: input.school?.trim() || null,
    grade: input.grade ?? null,
    teacher_id: input.teacherId || null,
    linked_student_id: input.linkedStudentId || null,
    token_hash: hash,
    invited_by: input.invitedBy,
  });
  if (error) throw error;
  return `${window.location.origin}/login?mode=signup&invite=${encodeURIComponent(token)}`;
}
