export async function enrollFreeCourse(slug: string, accessToken: string) {
  const response = await fetch(`/api/courses/${encodeURIComponent(slug)}/enroll`, {
    method: "POST",
    headers: { authorization: `Bearer ${accessToken}` },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || "No pudimos completar la inscripción.");
  return body as { enrolled: boolean; alreadyEnrolled: boolean; destination: string };
}
