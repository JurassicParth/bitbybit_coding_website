
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const courseSchema = z.object({
  title: z.string().trim().min(3).max(120),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
      message: "Use lowercase letters, numbers, and hyphens for the slug.",
    }),
  description: z.string().trim().max(3000),
  level: z.enum(["beginner", "intermediate", "advanced"]),
  status: z.enum(["draft", "published"]),
});

export async function createCourse(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/sign-in");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") {
    redirect("/");
  }

  const parsed = courseSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    description: formData.get("description") ?? "",
    level: formData.get("level"),
    status: formData.get("status"),
  });

  if (!parsed.success) {
    redirect("/admin/courses?error=invalid");
  }

  const { error } = await supabase.from("courses").insert({
    title: parsed.data.title,
    slug: parsed.data.slug,
    description: parsed.data.description || null,
    level: parsed.data.level,
    status: parsed.data.status,
    created_by: user.id,
  });

  if (error) {
    if (error.code === "23505") {
      redirect("/admin/courses?error=duplicate-slug");
    }

    console.error("Course creation failed:", error.code);
    redirect("/admin/courses?error=create-failed");
  }

  revalidatePath("/admin/courses");
  revalidatePath("/student");

  redirect("/admin/courses?success=created");
}


export async function assignTutor(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/sign-in");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") {
    redirect("/");
  }

  const courseId = formData.get("course_id");
  const tutorId = formData.get("tutor_id");

  if (
    typeof courseId !== "string" ||
    courseId.length === 0 ||
    typeof tutorId !== "string" ||
    tutorId.length === 0
  ) {
    redirect("/admin/courses?error=invalid-assignment");
  }

  // Confirm the selected user is actually a tutor.
  const { data: tutor, error: tutorError } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", tutorId)
    .eq("role", "tutor")
    .maybeSingle();

  if (tutorError || !tutor) {
    redirect("/admin/courses?error=invalid-tutor");
  }

  const { error } = await supabase
    .from("courses")
    .update({ tutor_id: tutorId })
    .eq("id", courseId);

  if (error) {
    console.error("Tutor assignment failed:", error.code);
    redirect("/admin/courses?error=assignment-failed");
  }

  revalidatePath("/admin/courses");
  revalidatePath("/student");

  redirect("/admin/courses?success=tutor-assigned");
}
