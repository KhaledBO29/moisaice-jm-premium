export function indexingApproved() {
  return (
    process.env.STORE_MODE === "production" &&
    process.env.INDEXING_APPROVED === "true" &&
    !!process.env.SITE_URL?.startsWith("https://")
  );
}
