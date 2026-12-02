import { signedFileUrl } from "./storage";
import type { StudentRow } from "./types";

/** Attaches short-lived signed URLs to private student photographs. */
export async function presentStudents(students: StudentRow[]): Promise<(StudentRow & { photoUrl: string | null })[]> {
  return Promise.all(
    students.map(async (student) => ({
      ...student,
      photoUrl: await signedFileUrl(student.photo_key, 3600),
    })),
  );
}
